<p align="center">
  <img src="app-icon.svg" width="128" height="128" alt="DjVu Reader icon">
</p>

<h1 align="center">DjVu Reader</h1>

<p align="center">
  A lightweight desktop reader for DjVu, e-books and office documents, built with Tauri.
</p>

<p align="center">
  <a href="https://github.com/yulyaaamih/djvu-reader/releases/latest">
    <img src="https://img.shields.io/badge/Download-pkg-2ea44f?style=for-the-badge&logo=apple&logoColor=white" alt="Download pkg">
  </a>
</p>

## Supported formats

| Type        | Extensions                               |
|-------------|------------------------------------------|
| DjVu        | `.djvu`, `.djv`                          |
| Books       | `.epub`, `.fb2`, `.mobi`, `.azw3`, `.cbz` |
| PDF         | `.pdf`                                   |
| Text        | `.txt`, `.md`, `.markdown`               |
| Word        | `.docx`                                  |
| Spreadsheet | `.xlsx`, `.xls`                          |

## Installation

1. Click **Download pkg** above and grab the latest release for macOS (Apple Silicon).
2. Open the downloaded file and follow the installer.
3. If macOS blocks the app on first launch, open **System Settings → Privacy & Security** and click **Open Anyway**.

## Development

Requirements:

- Node.js 24 (see `.nvmrc`)
- [Rust](https://www.rust-lang.org/tools/install) and the [Tauri prerequisites](https://tauri.app/start/prerequisites/)

```sh
npm install
npm run tauri dev
```

### Build

```sh
npm run tauri build
```

The installer is written to `src-tauri/target/release/bundle/`.

## Built with

- [Tauri 2](https://tauri.app/) + TypeScript + Vite
- [djvu.js](https://github.com/RussCoder/djvujs) — DjVu rendering
- [foliate-js](https://github.com/johnfactotum/foliate-js) — EPUB, FB2, MOBI, AZW3, CBZ
- [PDF.js](https://mozilla.github.io/pdf.js/) — PDF
- [mammoth](https://github.com/mwilliamson/mammoth.js) — DOCX
- [SheetJS](https://sheetjs.com/) — XLSX / XLS
- [marked](https://marked.js.org/) + [DOMPurify](https://github.com/cure53/DOMPurify) — Markdown

## License

Copyright (C) 2026 Yuliya Mikhailova

DjVu Reader is free software, licensed under the [GNU General Public License v3.0 or later](LICENSE).

Bundled third-party libraries keep their own licenses: djvu.js (GPL-2.0-or-later), djvu_viewer.js (Unlicense), foliate-js, marked and Tauri (MIT), PDF.js and SheetJS (Apache-2.0), mammoth (BSD-2-Clause), DOMPurify (Apache-2.0 / MPL-2.0).
