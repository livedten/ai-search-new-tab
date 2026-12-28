# AI Search New Tab

Independent customizable Firefox new-tab extension. [Русский](README.ru.md)

## Features
- 20 built-in search and AI services, custom services, icons and ordering.
- Appearance presets, individual glow settings, themes and adjustable search fields.
- Local wallpaper gallery, gradients, rotation and timers.
- Optional autofocus and Alt+1–9 / Alt+S shortcuts.
- Russian and English interface (translation coverage is not yet complete).
- Settings JSON and full local backup including images.

## Development installation
Open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on and select `src/manifest.json`. Temporary installation is not a signed release.

## Validation
Run `node --check src/app.js` and `npx --yes web-ext@8 lint --source-dir src`. See GitHub Actions for CI and unsigned candidate builds.

## Status
v1.6.0 is under preparation on develop; main remains the stable branch. Manual Firefox operation was confirmed by the maintainer; CI and release clearance remain pending. See [changelog](CHANGELOG.md), [privacy](PRIVACY.md), [security](SECURITY.md) and [third-party notices](THIRD_PARTY_NOTICES.md). No affiliation with service providers or Mozilla is implied.
