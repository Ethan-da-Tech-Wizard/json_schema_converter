# Universal JSON Schema & Data Converter Studio

[![Release v1.0.0](https://img.shields.io/badge/release-v1.0.0-2ea44f?style=flat-square)](https://github.com/Ethan-da-Tech-Wizard/json_schema_converter/releases)
[![Unit Tests](https://img.shields.io/badge/tests-6%20passing-brightgreen?style=flat-square)](tests/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)

> Convert any file, folder, or raw data into JSON Schemas, TypeScript interfaces, Pydantic V2 models, YAML, CSV, or XML in seconds — completely offline via Web Studio, Python CLI, or VS Code extension.

**Status:** Production Developer Tool & Web Studio  
**Built with:** Python, Vanilla ES6+ HTML5/CSS3, TypeScript, VS Code

[Project guide](docs/PROJECT_GUIDE.md) · [Every file explained](docs/FILE_GUIDE.md) · [Licenses and dependencies](docs/LICENSE_REVIEW.md)

---

## Verified Real Run

Verified locally with the full `unittest` suite (6/6 passing) and real CLI schema generation against the included sample CSV (`--strict`) and JSON fixtures:

![Verified Real CLI and Unit Test Run](docs/assets/verified-run.png)

---

## ⚡ Quick Start: Interactive Web Studio

No installation or external servers required. Run the one-click local launcher:

```bash
# One-click browser launch
./launch.sh

# Or start a local lightweight preview server
./launch.sh --serve 8088
```

### Features:
- **Drag & Drop / Folder Upload**: Drop single files or entire directory trees (`.json`, `.csv`, `.tsv`, `.yaml`, `.xml`, `.txt`).
- **Direct Code Paste Area**: Paste raw text with auto-format detection.
- **Multi-Target Conversion ("Convert whatever you want to whatever you want")**:
  - **JSON Schema** (Draft-07 / 2020-12)
  - **TypeScript Interfaces** (`export interface ...`)
  - **Python Pydantic V2 Models** (`class Model(BaseModel) ...`)
  - **Formatted YAML**
  - **Formatted JSON** & **Minified JSON**
  - **Tabular CSV**
  - **Structured XML**
- **100% Offline Safe**: 0 external API calls or telemetry. Runs directly in browser memory.

---

## 🛠️ Python CLI & API Engine

- [launch.sh](launch.sh) — One-click cross-platform web studio launcher.
- [index.html](index.html) — Interactive Web Studio document and layout.
- [app.js](app.js) — Client-side universal format auto-detection and multi-target code generator.
- [scripts/run.py](scripts/run.py) — Standalone command-line inference runner.
- [core/engine.py](core/engine.py) — Core inference engine with pure-Python fallback (`SchemaEngine`).

[Detailed setup, usage, and development notes](PROJECT_NOTES.md) preserve the previous project documentation.

## Repository layout

| Path | Role |
| --- | --- |
| [.github/](.github/) | GitHub workflow and contributor configuration (1 tracked entries). |
| [core/](core/) | Shared domain logic and processing (9 tracked entries). |
| [docs/](docs/) | Project documentation, decisions, and reference material (5 tracked entries). |
| [documents/](documents/) | Project-specific documents components (9 tracked entries). |
| [extension/](extension/) | Project-specific extension components (5 tracked entries). |
| [scripts/](scripts/) | Build, launch, maintenance, and verification commands (1 tracked entries). |
| [tests/](tests/) | Automated checks and test fixtures (10 tracked entries). |

## Scope and current limits

Python parsers and the editor extension share the schema-inference engine. Install the declared Python requirements before using the CLI.

## License

Original project code retains **MIT** terms in [LICENSE](LICENSE). Third-party libraries, media, data, models, and tools retain their own terms. See the [license review](docs/LICENSE_REVIEW.md) and [dependency inventory](docs/DEPENDENCIES.csv).
