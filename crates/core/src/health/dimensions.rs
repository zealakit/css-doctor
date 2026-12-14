//! Dimension analyzers for CSS Health Score.

use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use std::convert::Infallible;

use lightningcss::properties::Property;
use lightningcss::properties::custom::CustomPropertyName;
use lightningcss::rules::CssRule;
use lightningcss::stylesheet::{ParserOptions, StyleSheet};
use lightningcss::visit_types;
use lightningcss::visitor::{Visit, VisitTypes, Visitor};

use crate::model::{CssAnalysisResult, SourceLocation};
use crate::property_key::property_identity_key;

use super::config::HealthThresholds;
use super::model::{DiagnosticCertainty, DimensionId, HealthDiagnostic, HealthSeverity};

/// Input context shared by dimension analyzers.
pub struct AnalysisContext<'a> {
    pub analysis: &'a CssAnalysisResult,
    pub css_content: &'a str,
    pub size_bytes: usize,
    pub file_path: Option<&'a str>,
    pub thresholds: &'a HealthThresholds,
    /// Optional page → used class names. When present, unused class selectors
    /// are reported under the dead-CSS dimension. When absent, unused-selector
    /// conclusions are not invented.
    pub page_usage: Option<&'a HashMap<String, HashSet<String>>>,
    /// Pre-collected AST diagnostics from an already-parsed stylesheet.
    pub precollected: Option<&'a PrecollectedAstDiagnostics>,
}

/// AST-derived diagnostics collected in a single traversal of a parsed stylesheet.
#[derive(Debug, Clone, Default)]
pub struct PrecollectedAstDiagnostics {
    pub duplicate_properties: Vec<HealthDiagnostic>,
    pub custom_property_definitions: Vec<(String, SourceLocation)>,
}

pub(crate) fn collect_ast_diagnostics(
    stylesheet: &mut StyleSheet<'_>,
    file_path: Option<&str>,
) -> PrecollectedAstDiagnostics {
    let mut visitor = AstDiagnosticVisitor {
        file_path: file_path.map(str::to_owned),
        duplicate_properties: Vec::new(),
        custom_property_definitions: Vec::new(),
    };
    let _ = stylesheet.visit(&mut visitor);
    PrecollectedAstDiagnostics {
        duplicate_properties: visitor.duplicate_properties,
        custom_property_definitions: visitor.custom_property_definitions,
    }
}

pub fn analyze_selector_complexity(ctx: &AnalysisContext<'_>) -> Vec<HealthDiagnostic> {
    let mut diagnostics = Vec::new();
    let mut seen_codes = BTreeSet::new();

    for selector in &ctx.analysis.selectors {
        let specificity_classes = selector.specificity.classes;
        let specificity_ids = selector.specificity.ids;
        let combinators = selector.combinators.len();
        let token_estimate = selector.classes.len()
            + selector.ids.len()
            + selector.tags.len()
            + selector.attributes.len()
            + selector.pseudo_classes.len()
            + selector.pseudo_elements.len();

        if specificity_ids >= ctx.thresholds.high_specificity_ids
            || specificity_classes >= ctx.thresholds.high_specificity_classes
        {
            let key = format!("selector.high-specificity:{}", selector.raw);
            if seen_codes.insert(key) {
                diagnostics.push(diag(
                    "selector.high-specificity",
                    HealthSeverity::Warning,
                    DimensionId::SelectorComplexity,
                    format!(
                        "High selector specificity {} for `{}`.",
                        selector.specificity, selector.raw
                    ),
                    ctx.file_path,
                    rule_location(ctx, selector.rule_index),
                    Some(selector.raw.clone()),
                    "Reduce unnecessary IDs/classes or split into simpler selectors.",
                    DiagnosticCertainty::Confirmed,
                ));
            }
        }

        if combinators >= ctx.thresholds.deep_combinator_count {
            let key = format!("selector.deep-combinators:{}", selector.raw);
            if seen_codes.insert(key) {
                diagnostics.push(diag(
                    "selector.deep-combinators",
                    HealthSeverity::Warning,
                    DimensionId::SelectorComplexity,
                    format!(
                        "Deep descendant/combinator chain ({} combinators) in `{}`.",
                        combinators, selector.raw
                    ),
                    ctx.file_path,
                    rule_location(ctx, selector.rule_index),
                    Some(selector.raw.clone()),
                    "Flatten selector chains or use a single class where practical.",
                    DiagnosticCertainty::Confirmed,
                ));
            }
        }

        if selector.nesting_depth >= ctx.thresholds.deep_nesting_depth {
            let key = format!(
                "selector.deep-nesting:{}:{}",
                selector.nesting_depth, selector.raw
            );
            if seen_codes.insert(key) {
                diagnostics.push(diag(
                    "selector.deep-nesting",
                    HealthSeverity::Info,
                    DimensionId::SelectorComplexity,
                    format!(
                        "Deep style nesting (depth {}) around `{}`.",
                        selector.nesting_depth, selector.raw
                    ),
                    ctx.file_path,
                    rule_location(ctx, selector.rule_index),
                    Some(selector.raw.clone()),
                    "Limit nesting depth to keep cascade intent clear.",
                    DiagnosticCertainty::Confirmed,
                ));
            }
        }

        if token_estimate >= ctx.thresholds.long_selector_token_count {
            let key = format!("selector.long-chain:{}", selector.raw);
            if seen_codes.insert(key) {
                diagnostics.push(diag(
                    "selector.long-chain",
                    HealthSeverity::Info,
                    DimensionId::SelectorComplexity,
                    format!(
                        "Long selector compound (~{} simple selectors) in `{}`.",
                        token_estimate, selector.raw
                    ),
                    ctx.file_path,
                    rule_location(ctx, selector.rule_index),
                    Some(selector.raw.clone()),
                    "Prefer shorter, purpose-built class selectors.",
                    DiagnosticCertainty::Confirmed,
                ));
            }
        }
    }

    diagnostics
}

pub fn analyze_duplicate_rules(ctx: &AnalysisContext<'_>) -> Vec<HealthDiagnostic> {
    let mut diagnostics = Vec::new();
    let mut first_seen: HashMap<&str, (usize, Option<SourceLocation>)> = HashMap::new();

    for selector in &ctx.analysis.selectors {
        let location = rule_location(ctx, selector.rule_index);
        match first_seen.get(selector.raw.as_str()) {
            None => {
                first_seen.insert(selector.raw.as_str(), (selector.rule_index, location));
            }
            Some((first_rule, first_location)) if *first_rule != selector.rule_index => {
                let first_line = first_location
                    .map(|loc| loc.line.to_string())
                    .unwrap_or_else(|| "?".to_string());
                diagnostics.push(diag(
                    "duplicate.selector",
                    HealthSeverity::Warning,
                    DimensionId::DuplicateRules,
                    format!(
                        "Selector `{}` appears in multiple rules (first around line {}). Cascade order may be intentional.",
                        selector.raw, first_line
                    ),
                    ctx.file_path,
                    location,
                    Some(selector.raw.clone()),
                    "Review repeated selectors and merge only when cascade-safe.",
                    DiagnosticCertainty::Confirmed,
                ));
            }
            Some(_) => {}
        }
    }

    // Exact duplicate declaration names within a single rule (last wins).
    for rule in &ctx.analysis.rules {
        // declaration fingerprinting requires AST walk — collected elsewhere via
        // custom property pass which also returns intra-rule duplicates.
        let _ = rule;
    }

    diagnostics.extend(collect_intra_rule_duplicate_properties(ctx));
    diagnostics
}

/// Size diagnostics driven by aggregated stylesheet bytes (single file or merge).
#[must_use]
pub fn size_diagnostics_for_bytes(
    size_bytes: usize,
    thresholds: &HealthThresholds,
    file_path: Option<&str>,
) -> Vec<HealthDiagnostic> {
    let mut diagnostics = Vec::new();

    if size_bytes >= thresholds.critical_stylesheet_bytes {
        diagnostics.push(diag(
            "size.critical-stylesheet",
            HealthSeverity::Error,
            DimensionId::CssSizeEfficiency,
            format!("Stylesheet is very large ({size_bytes} bytes)."),
            file_path,
            None,
            None,
            "Split by route/page coverage or size budget, and remove unused rules.",
            DiagnosticCertainty::Confirmed,
        ));
    } else if size_bytes >= thresholds.large_stylesheet_bytes {
        diagnostics.push(diag(
            "size.large-stylesheet",
            HealthSeverity::Warning,
            DimensionId::CssSizeEfficiency,
            format!("Stylesheet is large ({size_bytes} bytes)."),
            file_path,
            None,
            None,
            "Consider page-coverage splitting or raising size-budget checks in CI.",
            DiagnosticCertainty::Confirmed,
        ));
    }

    diagnostics
}

pub fn analyze_size_efficiency(ctx: &AnalysisContext<'_>) -> Vec<HealthDiagnostic> {
    let mut diagnostics = size_diagnostics_for_bytes(ctx.size_bytes, ctx.thresholds, ctx.file_path);
    let stats = &ctx.analysis.stats;
    let declarations = stats.declaration_count + stats.important_declaration_count;

    if stats.selector_count >= ctx.thresholds.many_selectors {
        diagnostics.push(diag(
            "size.many-selectors",
            HealthSeverity::Warning,
            DimensionId::CssSizeEfficiency,
            format!("High selector count ({} selectors).", stats.selector_count),
            ctx.file_path,
            None,
            None,
            "Audit for duplicates and unused selectors; split large sheets by route.",
            DiagnosticCertainty::Confirmed,
        ));
    }

    for rule in &ctx.analysis.rules {
        let total = rule.declaration_count + rule.important_declaration_count;
        if total >= ctx.thresholds.heavy_rule_declarations {
            let selector = ctx
                .analysis
                .selectors_of(rule)
                .next()
                .map(|selector| selector.raw.clone());
            diagnostics.push(diag(
                "size.heavy-rule",
                HealthSeverity::Info,
                DimensionId::CssSizeEfficiency,
                format!("Rule has {total} declarations."),
                ctx.file_path,
                Some(rule.location),
                selector,
                "Split large rules or extract shared declarations into utilities.",
                DiagnosticCertainty::Confirmed,
            ));
        }
    }

    if ctx.size_bytes > 0 && declarations > 0 {
        let bytes_per_declaration = ctx.size_bytes as f64 / declarations as f64;
        if bytes_per_declaration > 120.0 && ctx.size_bytes >= 8 * 1024 {
            diagnostics.push(diag(
                "size.low-density",
                HealthSeverity::Info,
                DimensionId::CssSizeEfficiency,
                format!(
                    "Low declaration density (~{bytes_per_declaration:.0} bytes/declaration).",
                ),
                ctx.file_path,
                None,
                None,
                "Check for verbose values, duplicated blocks, or comments/bloat in source CSS.",
                DiagnosticCertainty::Heuristic,
            ));
        }
    }

    diagnostics
}

pub fn analyze_dead_css(ctx: &AnalysisContext<'_>) -> Vec<HealthDiagnostic> {
    let mut diagnostics = Vec::new();
    let parent_rule_indices: BTreeSet<usize> = ctx
        .analysis
        .rules
        .iter()
        .filter_map(|rule| rule.parent_rule_index)
        .collect();

    for rule in &ctx.analysis.rules {
        let has_no_declarations =
            rule.declaration_count == 0 && rule.important_declaration_count == 0;
        let has_no_nested_rules = !parent_rule_indices.contains(&rule.index);

        if has_no_declarations && has_no_nested_rules {
            let selector_text = ctx
                .analysis
                .selectors_of(rule)
                .map(|selector| selector.raw.as_str())
                .collect::<Vec<_>>()
                .join(", ");
            diagnostics.push(diag(
                "dead.empty-rule",
                HealthSeverity::Warning,
                DimensionId::DeadCss,
                if selector_text.is_empty() {
                    "Rule has no declarations and no nested rules.".to_string()
                } else {
                    format!("Rule `{selector_text}` has no declarations and no nested rules.")
                },
                ctx.file_path,
                Some(rule.location),
                if selector_text.is_empty() {
                    None
                } else {
                    Some(selector_text)
                },
                "Remove the empty rule or restore its declarations.",
                DiagnosticCertainty::Confirmed,
            ));
        }
    }

    // Parser recovery warnings are not unused CSS; keep them separate so they
    // do not look like dead-code conclusions.
    for warning in &ctx.analysis.warnings {
        diagnostics.push(diag(
            "parser.syntax-warning",
            HealthSeverity::Info,
            DimensionId::DeadCss,
            format!("Parser skipped malformed CSS: {}", warning.message),
            ctx.file_path,
            warning.location,
            None,
            "Fix the syntax so the intended rule is not dropped during recovery.",
            DiagnosticCertainty::Confirmed,
        ));
    }

    if let Some(page_usage) = ctx.page_usage {
        if !page_usage.is_empty() {
            let used_classes: BTreeSet<String> = page_usage
                .values()
                .flat_map(|classes| classes.iter())
                .map(|class_name| class_name.to_ascii_lowercase())
                .collect();

            let mut seen = BTreeSet::new();
            for selector in &ctx.analysis.selectors {
                if selector.classes.is_empty() {
                    continue;
                }

                let required: Vec<String> = selector
                    .classes
                    .iter()
                    .map(|class_name| class_name.to_ascii_lowercase())
                    .collect();
                // Conservative: used when at least one required class appears.
                if required
                    .iter()
                    .any(|class_name| used_classes.contains(class_name))
                {
                    continue;
                }

                if !seen.insert(selector.raw.clone()) {
                    continue;
                }

                diagnostics.push(diag(
                    "dead.unused-selector",
                    HealthSeverity::Warning,
                    DimensionId::DeadCss,
                    format!(
                        "Selector `{}` is unused across provided page usage.",
                        selector.raw
                    ),
                    ctx.file_path,
                    None,
                    Some(selector.raw.clone()),
                    "Remove the unused selector or expand pageUsage / forceCommon if it is loaded dynamically.",
                    DiagnosticCertainty::Confirmed,
                ));
            }
        }
    }

    diagnostics
}

pub fn analyze_variable_consistency(ctx: &AnalysisContext<'_>) -> Vec<HealthDiagnostic> {
    let mut diagnostics = Vec::new();
    let owned_definitions;
    let definitions = match ctx.precollected {
        Some(pre) => &pre.custom_property_definitions,
        None => {
            owned_definitions = collect_custom_property_definitions(ctx.css_content);
            &owned_definitions
        }
    };
    let usages = collect_custom_property_usages(ctx.css_content);

    let mut defined_counts: BTreeMap<String, Vec<SourceLocation>> = BTreeMap::new();
    for (name, location) in definitions {
        defined_counts
            .entry(name.clone())
            .or_default()
            .push(*location);
    }

    for (name, locations) in &defined_counts {
        if locations.len() > 1 {
            diagnostics.push(diag(
                "variable.duplicate-definition",
                HealthSeverity::Warning,
                DimensionId::VariableConsistency,
                format!(
                    "Custom property `--{name}` is defined {} times in this stylesheet.",
                    locations.len()
                ),
                ctx.file_path,
                locations.last().copied(),
                None,
                "Keep a single source of truth for each custom property when cascade allows.",
                DiagnosticCertainty::Confirmed,
            ));
        }

        if !usages.contains(name) {
            diagnostics.push(diag(
                "variable.unused-definition",
                HealthSeverity::Info,
                DimensionId::VariableConsistency,
                format!(
                    "Custom property `--{name}` is defined but never referenced via var() in this stylesheet."
                ),
                ctx.file_path,
                locations.first().copied(),
                None,
                "Remove unused variables or verify they are consumed by other stylesheets/runtime CSS.",
                DiagnosticCertainty::Heuristic,
            ));
        }
    }

    // Naming consistency: mixed --camelCase and --kebab-case among defined vars.
    let has_kebab = defined_counts
        .keys()
        .any(|name| name.contains('-') && name.chars().any(|ch| ch.is_ascii_lowercase()));
    let has_camel = defined_counts
        .keys()
        .any(|name| name.chars().any(|ch| ch.is_ascii_uppercase()) && !name.contains('-'));

    if has_kebab && has_camel && defined_counts.len() >= 3 {
        diagnostics.push(diag(
            "variable.naming-inconsistency",
            HealthSeverity::Info,
            DimensionId::VariableConsistency,
            "Custom property names mix kebab-case and camelCase in the same stylesheet."
                .to_string(),
            ctx.file_path,
            None,
            None,
            "Standardize on one naming convention (prefer kebab-case for CSS variables).",
            DiagnosticCertainty::Heuristic,
        ));
    }

    for usage in &usages {
        if !defined_counts.contains_key(usage) {
            diagnostics.push(diag(
                "variable.undefined-reference",
                HealthSeverity::Info,
                DimensionId::VariableConsistency,
                format!("`var(--{usage})` is referenced but not defined in this stylesheet."),
                ctx.file_path,
                None,
                None,
                "Define the variable locally or confirm it is provided by a shared theme sheet.",
                DiagnosticCertainty::Heuristic,
            ));
        }
    }

    diagnostics
}

fn collect_intra_rule_duplicate_properties(ctx: &AnalysisContext<'_>) -> Vec<HealthDiagnostic> {
    if let Some(pre) = ctx.precollected {
        return pre.duplicate_properties.clone();
    }

    let Ok(mut stylesheet) = StyleSheet::parse(
        ctx.css_content,
        ParserOptions {
            filename: ctx.file_path.unwrap_or("<css>").to_owned(),
            error_recovery: true,
            ..ParserOptions::default()
        },
    ) else {
        return Vec::new();
    };

    collect_ast_diagnostics(&mut stylesheet, ctx.file_path).duplicate_properties
}

struct AstDiagnosticVisitor {
    file_path: Option<String>,
    duplicate_properties: Vec<HealthDiagnostic>,
    custom_property_definitions: Vec<(String, SourceLocation)>,
}

impl<'i> Visitor<'i> for AstDiagnosticVisitor {
    type Error = Infallible;

    fn visit_types(&self) -> VisitTypes {
        visit_types!(RULES)
    }

    fn visit_rule(&mut self, rule: &mut CssRule<'i>) -> Result<(), Self::Error> {
        match rule {
            CssRule::Style(style) => {
                let location =
                    SourceLocation::new(style.loc.line.saturating_add(1), style.loc.column);

                // Normal and !important declarations occupy separate cascade
                // buckets — `color: red; color: blue !important` is valid CSS,
                // not a duplicate within one list.
                let mut duplicates =
                    find_duplicate_property_names(&style.declarations.declarations);
                duplicates.extend(find_duplicate_property_names(
                    &style.declarations.important_declarations,
                ));

                for name in duplicates {
                    self.duplicate_properties.push(diag(
                        "duplicate.declaration",
                        HealthSeverity::Info,
                        DimensionId::DuplicateRules,
                        format!("Property `{name}` is declared more than once in the same rule."),
                        self.file_path.as_deref(),
                        Some(location),
                        None,
                        "Keep a single declaration per property unless cascade override is intentional.",
                        DiagnosticCertainty::Confirmed,
                    ));
                }

                for property in style
                    .declarations
                    .declarations
                    .iter()
                    .chain(style.declarations.important_declarations.iter())
                {
                    if let Property::Custom(custom) = property
                        && let CustomPropertyName::Custom(name) = &custom.name
                    {
                        self.custom_property_definitions
                            .push((normalize_custom_property_name(name.as_ref()), location));
                    }
                }

                style.rules.visit_children(self)
            }
            other => other.visit_children(self),
        }
    }
}

fn find_duplicate_property_names(properties: &[Property<'_>]) -> BTreeSet<String> {
    let mut seen = BTreeSet::new();
    let mut duplicates = BTreeSet::new();
    for property in properties {
        let name = property_identity_key(property);
        if !seen.insert(name.clone()) {
            duplicates.insert(name);
        }
    }
    duplicates
}

fn collect_custom_property_definitions(css: &str) -> Vec<(String, SourceLocation)> {
    let Ok(mut stylesheet) = StyleSheet::parse(
        css,
        ParserOptions {
            filename: "<css>".to_owned(),
            error_recovery: true,
            ..ParserOptions::default()
        },
    ) else {
        return Vec::new();
    };

    collect_ast_diagnostics(&mut stylesheet, None).custom_property_definitions
}

fn collect_custom_property_usages(css: &str) -> BTreeSet<String> {
    // Deterministic extraction of var(--token) references from stylesheet text,
    // ignoring CSS comments and quoted string literals.
    let stripped = strip_css_comments_and_strings(css);
    let mut usages = BTreeSet::new();
    let lower = stripped.to_ascii_lowercase();
    let mut search_from = 0;

    while let Some(relative) = lower[search_from..].find("var(") {
        let start = search_from + relative + 4;
        let rest = stripped.get(start..).unwrap_or("");
        let trimmed = rest.trim_start();
        if let Some(stripped_name) = trimmed.strip_prefix("--") {
            let name: String = stripped_name
                .chars()
                .take_while(|ch| ch.is_ascii_alphanumeric() || *ch == '_' || *ch == '-')
                .collect();
            if !name.is_empty() {
                usages.insert(name);
            }
        }
        search_from = start;
        if search_from >= stripped.len() {
            break;
        }
    }

    usages
}

fn strip_css_comments_and_strings(css: &str) -> String {
    let bytes = css.as_bytes();
    let mut out = String::with_capacity(css.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'/' && i + 1 < bytes.len() && bytes[i + 1] == b'*' {
            i += 2;
            while i + 1 < bytes.len() && !(bytes[i] == b'*' && bytes[i + 1] == b'/') {
                i += 1;
            }
            i = (i + 2).min(bytes.len());
            out.push(' ');
            continue;
        }
        if bytes[i] == b'"' || bytes[i] == b'\'' {
            let quote = bytes[i];
            i += 1;
            while i < bytes.len() {
                if bytes[i] == b'\\' && i + 1 < bytes.len() {
                    i += 2;
                    continue;
                }
                if bytes[i] == quote {
                    i += 1;
                    break;
                }
                i += 1;
            }
            out.push(' ');
            continue;
        }
        // Preserve UTF-8 characters when outside comments/strings.
        let rest = &css[i..];
        if let Some(ch) = rest.chars().next() {
            out.push(ch);
            i += ch.len_utf8();
        } else {
            break;
        }
    }
    out
}

fn rule_location(ctx: &AnalysisContext<'_>, rule_index: usize) -> Option<SourceLocation> {
    ctx.analysis.rules.get(rule_index).map(|rule| rule.location)
}

#[allow(clippy::too_many_arguments)]
fn diag(
    code: &str,
    severity: HealthSeverity,
    category: DimensionId,
    message: String,
    file_path: Option<&str>,
    location: Option<SourceLocation>,
    selector: Option<String>,
    remediation: &str,
    certainty: DiagnosticCertainty,
) -> HealthDiagnostic {
    HealthDiagnostic {
        code: code.to_string(),
        severity,
        category,
        message,
        file_path: file_path.map(str::to_owned),
        location,
        selector,
        remediation: remediation.to_string(),
        certainty,
    }
}

/// Normalize custom property names collected from LightningCSS (strip leading dashes).
pub fn normalize_custom_property_name(name: &str) -> String {
    name.trim().trim_start_matches('-').to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn var_scan_ignores_comments_and_quoted_strings() {
        let css = r#"
            /* var(--in-comment) */
            .a::before { content: "var(--in-double-quote)"; }
            .b::before { content: 'var(--in-single-quote)'; }
            .c { color: var(--real-token); }
        "#;
        let usages = collect_custom_property_usages(css);
        assert!(usages.contains("real-token"));
        assert!(!usages.contains("in-comment"));
        assert!(!usages.contains("in-double-quote"));
        assert!(!usages.contains("in-single-quote"));
    }
}
