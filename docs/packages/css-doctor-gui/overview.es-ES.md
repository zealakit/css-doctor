# @zealakit/css-doctor-gui

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.de-DE.md)

Visor local de **informes de uso de clases CSS** para CSS Doctor.

Interfaz de una sola página centrada en la frecuencia de clases y los conteos de ocurrencias por archivo a partir del JSON de `check` del CLI. Instálalo opcionalmente junto a `@zealakit/css-doctor-cli` y ábrelo con `css-doctor gui`. Consulta [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md).

> **Note**
> **No** existe ningún paquete npm llamado `css-doctor`. El ejecutable se llama `css-doctor` y proviene de `@zealakit/css-doctor-cli`.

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

`css-doctor gui` siempre ejecuta el `check` existente del CLI una vez (salvo que pases `--report` para precargar un archivo JSON sin analizar) y luego abre el visor con el informe de esa ejecución.

### CSS pattern resolution

Sigue el mismo contrato consciente del proyecto que los demás comandos del CLI que leen configuración, y luego descubre archivos mediante el helper `resolveCssFiles`:

1. Patrones pasados a `css-doctor gui …`
2. Si no, `patterns` en `.css-doctor/config.json`
3. Si no, `config.patterns` guardado en el baseline del proyecto (cuando exista)
4. Si no, el primer candidato documentado que coincida con archivos: `src/**/*.css`, `styles/**/*.css`, `*.css`, y después `**/*.css` (mismas exclusiones que `check`: `node_modules`, `.git`)

Si aun así no hay coincidencias, la comprobación inicial falla con un error accionable. El panel muestra ese error; no muestra en silencio un informe anterior como si fuera la ejecución actual.

También puedes ejecutar el binario del paquete directamente (solo visor; sin autocomprobación):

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

- El frontend nunca importa APIs de Node, NAPI ni Tauri.
- La GUI no genera ni sube informes.
- El modo Web **no** requiere Tauri.
- El modo Desktop reutiliza el mismo servidor Node de producción + SPA; el análisis sigue ejecutándose una sola vez en el CLI antes de iniciar.

### Public API (for CLI)

| Export | Role |
| --- | --- |
| `startGuiServer(options)` | Inicia el runtime Web; devuelve `{ url, host, port, close }` |
| `launchDesktopApp()` | Inicia la aplicación/binario Desktop cuando está compilada |
| `resolveDesktopApp()` | Resuelve la ruta Desktop sin iniciar |

## Web mode (default)

```bash
pnpm --filter @zealakit/css-doctor-gui build   # monorepo
css-doctor gui "src/**/*.css"
css-doctor gui --port 4200 --no-open --strict-port
```

- Se enlaza a `127.0.0.1` (puerto por defecto `4193`, respaldo `4194–4293` salvo modo strict o puerto personalizado).
- Sirve `dist/` de producción y las APIs JSON desde `dist-server/`.
- Cierre ordenado con Ctrl+C.

## Desktop mode (optional)

```bash
pnpm --filter @zealakit/css-doctor-gui desktop:build
css-doctor gui "src/**/*.css" --desktop
```

- `--desktop` inicia una aplicación/binario compilado; **no** hace fallback a Web.
- El análisis sigue ejecutándose una vez en el CLI antes de iniciar (sin segunda comprobación).

## Security model

- Requiere host loopback.
- Sin CORS (nunca se establece `Access-Control-Allow-Origin`).
- No se exponen APIs mutables para gestionar informes.
- Bloqueo de path traversal en archivos estáticos.
- Los registros nunca incluyen el contenido del informe; las rutas se redactan mostrando solo el basename.

## Report table

| Column | Source |
| --- | --- |
| Selector / Type | Proyección de símbolos del Core `classes` / `ids` / `tags` / `attributes` |
| Created In | Rutas de archivo de definición de `analyzeCss` (nunca inferidas desde el uso) |
| Used In / Usages / Files | `classUsage.byClass|byId|byTag|byAttribute` del escaneo de marcado de `css-doctor gui` |

Las coincidencias literales de class / id / tag / attribute quedan confirmadas. Los pseudo-estados (`:hover`, `:focus`), `cn`/`clsx` y los nombres locales de CSS Modules no se reclaman como uso.

Actualizar en la interfaz solo vuelve a obtener el informe de la sesión; no vuelve a analizar el CSS.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `No CSS files or glob patterns were provided` | Pasa globs o configura `patterns` en `.css-doctor/config.json` |
| `CSS Doctor GUI is not installed` | `pnpm add -D @zealakit/css-doctor-gui` |
| Frontend build not found | Recompila o reinstala para que exista el directorio `dist/` empaquetado |
| Port in use | Omite `--port` para usar el puerto de respaldo, o usa `--strict-port` y libera el puerto |
| `--desktop` fails | Compila la aplicación desktop u omite `--desktop` para usar Web |

## Compatibility

- Solo CLI report JSON `schemaVersion: 1` (las versiones no compatibles fallan de forma segura).
- Empareja con `@zealakit/css-doctor-cli` en la misma versión minor siempre que sea posible.
