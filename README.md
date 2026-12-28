# AI Search New Tab

Independent customizable Firefox new-tab extension. [Русский](README.ru.md)

## Features
- 20 built-in search and AI services, custom services, icons and ordering.
- Appearance presets, individual glow settings, themes and adjustable search fields.
- Local wallpaper gallery, gradients, rotation and timers.
- Optional autofocus and Alt+1–9 / Alt+S shortcuts.
- Russian and English interface; exhaustive translation coverage still requires final review.
- Settings JSON and full local backup including images.

## Development installation
Open about:debugging#/runtime/this-firefox, choose Load Temporary Add-on and select src/manifest.json. Temporary installation is not a signed release.

## Validation
Run node --check src/app.js and npx --yes web-ext@8 lint --source-dir src. See GitHub Actions for CI and unsigned candidate builds.

## Project and release status
Version 1.6.0 is under preparation on develop; main remains unchanged. The maintainer reported successful manual Firefox tests. The release candidate and recent fixes still require a final CI run and package acceptance against the exact release commit.

Third-party logo/trademark clearance is not complete. A Mozilla Firefox logo permission request was reported sent by the maintainer to trademark-permissions@mozilla.com; no written response is recorded. See [third-party notices](THIRD_PARTY_NOTICES.md), [permission records](docs/brand-permissions/README.md) and [audit](AUDIT.md).

This independent extension is not affiliated with or endorsed by Mozilla or any search/AI provider. Firefox is a trademark of Mozilla; other marks belong to their respective owners.
