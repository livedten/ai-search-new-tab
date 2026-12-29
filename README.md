# AI Search New Tab

Independent customizable Firefox new-tab extension. [Русский](README.ru.md)

## Features
- 20 built-in search and AI services, custom services, icons and ordering.
- Appearance presets, individual glow settings, themes and adjustable search fields.
- Local wallpaper gallery, gradients, rotation and timers.
- Optional autofocus and Alt+1–9 / Alt+S shortcuts.
- Russian and English interface; exhaustive translation coverage still requires final review.
- Settings JSON and full local backup including images.

## v1.8.0 candidate (not yet a stable release)
- Original bilingual 100-template prompt workspace with favorites, builder and explicit service dispatch.
- Optional text/GitHub pack imports, responsive searchable settings and optional Focus preset.
- Maintainer reported 22/22 Firefox acceptance checks passed. 38 automated tests passed; see [release preparation and acceptance record](docs/v1.8.0-release-preparation.md).
- AMO approved version 1.8.0 on 29 December 2026 with zero validation errors or warnings; the maintainer reported a successful signed installation. Stable GitHub installation remains v1.6.0 until package verification and publication are complete.

## Installation (signed Firefox XPI)
1. Open [release v1.6.0](https://github.com/livedten/ai-search-new-tab/releases/tag/v1.6.0) and download [the signed XPI](https://github.com/livedten/ai-search-new-tab/releases/download/v1.6.0/ai-search-new-tab-v1.6.0-signed.xpi).
2. Optionally compare its SHA-256 with [SHA256SUMS.txt](https://github.com/livedten/ai-search-new-tab/releases/download/v1.6.0/SHA256SUMS.txt).
3. In Firefox, open `about:addons`, select the gear menu, then Install Add-on From File, and select the signed XPI.

The unsigned XPI and ZIP are retained as development artifacts, not signed installation packages. Self-distribution via GitHub is used; this does not imply a public AMO listing.

## Development installation
Open about:debugging#/runtime/this-firefox, choose Load Temporary Add-on and select src/manifest.json. Temporary installation is not a signed release.

## Validation
Run node --check src/app.js and npx --yes web-ext@8 lint --source-dir src. See GitHub Actions for CI and unsigned candidate builds.

## Project and release status
Version 1.6.0 is published on GitHub. The maintainer reported successful package acceptance, SHA-256 verification of the unsigned artifacts, and installation and functional testing of the Mozilla-signed XPI in Firefox. Mozilla AMO file 5488303 was approved on 28 December 2026 after automatic validation (0 errors, 0 warnings). The signed XPI and updated checksums are available in the existing release. Manual review may still occur; signing does not grant trademark permission.

Third-party logo/trademark clearance is not complete. A Mozilla Firefox logo permission request was reported sent by the maintainer to trademark-permissions@mozilla.com; no written response is recorded. See [third-party notices](THIRD_PARTY_NOTICES.md), [permission records](docs/brand-permissions/README.md) and [audit](AUDIT.md).

This independent extension is not affiliated with or endorsed by Mozilla or any search/AI provider. Firefox is a trademark of Mozilla; other marks belong to their respective owners.
