# @zealakit/css-doctor-gui

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.de-DE.md)

CSS Doctor 向けのローカル **CSS クラス使用状況レポートビューア** です。

CLI の `check` JSON からクラスの使用頻度やファイルごとの出現回数を確認できるシングルページ UI です。`@zealakit/css-doctor-cli` と並べて任意でインストールし、`css-doctor gui` で開きます。[`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md) を参照してください。

> **Note**
> `css-doctor` という名前の npm パッケージは**存在しません**。実行ファイル `css-doctor` は `@zealakit/css-doctor-cli` から提供されます。

## Install

```bash
pnpm add -D @zealakit/css-doctor-gui
# with the CLI executable:
pnpm add -D @zealakit/css-doctor-cli @zealakit/css-doctor-gui
```

## Usage

```bash
css-doctor gui
css-doctor gui "src/**/*.css"
css-doctor gui --port 4173
css-doctor gui --no-open
css-doctor gui --strict-port
css-doctor gui --desktop
```

`css-doctor gui` は常に既存の CLI `check` を 1 回実行し（解析せずに JSON ファイルを読み込む `--report` を指定した場合を除く）、その実行結果のレポートでビューアを開きます。

### CSS pattern resolution

設定を読み込む他の CLI コマンドと同じプロジェクト認識コントラクトに従い、既存の `resolveCssFiles` ヘルパーでファイルを探索します:

1. `css-doctor gui …` に渡されたパターン
2. それ以外の場合は `.css-doctor/config.json` の `patterns`
3. それ以外の場合はプロジェクトベースラインに保存された `config.patterns`（存在する場合）
4. それ以外の場合はファイルに一致する最初の既定候補: `src/**/*.css`、`styles/**/*.css`、`*.css`、次に `**/*.css`（`check` と同じ除外対象: `node_modules`、`.git`）

それでも一致しない場合、起動時チェックは対処可能なエラーで失敗します。ダッシュボードはそのエラーを表示し、古いレポートを現在の実行結果として黙って表示することはありません。

パッケージのバイナリを直接実行することもできます（ビューアのみ、自動チェックなし）:

```bash
pnpm exec css-doctor-gui --help
```

## Architecture

```text
css-doctor gui (CLI)
  → runCheck once
  → write .css-doctor/reports/check-gui-startup.json (+ check-latest on success; gitignored)
  → startGuiServer({ reportPath })
       → React SPA reads GET /api/report
```

- フロントエンドは Node、NAPI、Tauri の各 API を一切インポートしません。
- GUI はレポートを生成またはアップロードしません。
- Web モードは Tauri を**必要としません**。
- Desktop モードは同じ本番用 Node サーバー + SPA を再利用します。解析は起動前に CLI で 1 回だけ実行されます。

### Public API (for CLI)

| Export | Role |
| --- | --- |
| `startGuiServer(options)` | Web ランタイムを起動し、`{ url, host, port, close }` を返す |
| `launchDesktopApp()` | ビルド済みの Desktop アプリ／バイナリを起動する |
| `resolveDesktopApp()` | 起動せずに Desktop パスを解決する |

## Web mode (default)

```bash
pnpm --filter @zealakit/css-doctor-gui build   # monorepo
css-doctor gui "src/**/*.css"
css-doctor gui --port 4200 --no-open --strict-port
```

- `127.0.0.1` にバインドします（デフォルトポート `4193`、strict やカスタム指定がなければフォールバックは `4194–4293`）。
- 本番用 `dist/` と `dist-server/` からの JSON API を配信します。
- Ctrl+C でグレースフルシャットダウンします。

## Desktop mode (optional)

```bash
pnpm --filter @zealakit/css-doctor-gui desktop:build
css-doctor gui "src/**/*.css" --desktop
```

- `--desktop` はビルド済みアプリ／バイナリを起動します。Web へのフォールバックは**行いません**。
- 解析は起動前に CLI で 1 回だけ実行されます（2 回目のチェックはありません）。

## Security model

- ループバックホストが必須です。
- CORS なし（`Access-Control-Allow-Origin` は一切設定されません）。
- レポート管理用の変更系 API は公開されません。
- 静的ファイルのパストラバーサルをブロックします。
- ログにレポート内容は一切含まれず、パスはベースネームのみにマスクされます。

## Report table

| Column | Source |
| --- | --- |
| Selector / Type | Core の `classes` / `ids` / `tags` / `attributes` のシンボル射影 |
| Created In | `analyzeCss` の定義ファイルパス（使用箇所から推測されることはありません） |
| Used In / Usages / Files | `css-doctor gui` マークアップスキャンによる `classUsage.byClass|byId|byTag|byAttribute` |

リテラルの class / id / tag / attribute の一致が確定として扱われます。擬似状態（`:hover`、`:focus`）、`cn`/`clsx`、CSS Modules のローカル名は使用実績として主張されません。

UI の更新操作はセッションレポートを再取得するだけで、CSS の再解析は行いません。

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `No CSS files or glob patterns were provided` | glob を渡すか `.css-doctor/config.json` に `patterns` を設定する |
| `CSS Doctor GUI is not installed` | `pnpm add -D @zealakit/css-doctor-gui` |
| Frontend build not found | パッケージ内の `dist/` が存在するよう再ビルド／再インストールする |
| Port in use | フォールバック用に `--port` を省略するか、`--strict-port` を使ってポートを解放する |
| `--desktop` fails | デスクトップアプリをビルドするか、`--desktop` を外して Web モードを使用する |

## Compatibility

- CLI レポート JSON `schemaVersion: 1` のみ対応（未対応バージョンは安全に失敗します）。
- 可能な限り同じマイナーバージョンの `@zealakit/css-doctor-cli` と組み合わせてください。
