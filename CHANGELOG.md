# Changelog

## 1.9.0 — Development candidate / performance
- RC3: lazy bilingual command palette with search, keyboard navigation, service focus, profile activation, quick links and settings shortcuts. Ctrl+K / Alt+K or an explicit Commands button. Typing pauses while the palette is open; no network or new permissions.
- RC3: versioned individual profile JSON import/export; bounded additive import with fresh identity and confirmation. Profile files may contain custom-service URLs. Existing profiles, links, prompts and wallpapers are not overwritten.
- RC3: searchable service list, preserve identity/order while filtering, disable ambiguous reordering in filtered view, reject external drag payloads. Add optional Chromium browser smoke workflow and five automated regression tests.
- RC2: optional local workspace with up to 8 appearance/service profiles and 20 quick links, lazy bilingual manager, keyboard shortcuts Alt+W and Alt+P. Profiles preserve personal prompts, custom services and wallpapers.
- RC2: viewport-driven 320 px gallery thumbnails and a serialized decoder; release thumbnail URLs on close and avoid redundant gallery reconstruction. Read full-backup wallpapers sequentially while leaving original images intact.
- RC2: explicit local performance snapshot and manual link to GitHub releases in About. No automatic update feed, new permissions or telemetry. 60 automated tests; Firefox runtime benchmarking pending.
- Replace the permanent 100 ms typing poll with a cancellable phase-based scheduler; no typing timers when animation is disabled, reduced motion is requested, page is hidden, settings are open or no empty eligible fields remain.
- Construct service forms in a fragment, load only visible service icons, avoid rewriting unchanged image URLs, and remove redundant initial form markup. Keep a plain no-JavaScript Google search fallback.
- Only construct the compact service picker when needed, synchronize settings controls on opening, and skip unchanged localization work.
- Open wallpaper IndexedDB lazily; default startup without a selected image or rotation no longer opens the database. Avoid duplicate reads during rotation; batch gallery rendering and decode thumbnails asynchronously.
- Add deterministic timer and startup regression tests. No new permissions or runtime dependencies. Manual browser and timing acceptance remain pending.

## 1.8.0 — Focus Design (released, Mozilla-signed)
- Redesign settings as a responsive two-pane workspace with bilingual search, grouped controls, range readouts, a sample preview, an optional Focus preset and save feedback. Share light/dark/system surfaces with the prompt panel. Defer service and wallpaper rendering until needed.
- Add lazy Prompt Pack Manager: preview text files (JSON/CSV/MD/TXT), filter and select entries, install/update/remove independent local collections with source metadata and an optional GitHub-only host grant.
- Store packs in settings and full backup, preserve personal prompts and favorites during pack updates. Two original additional GitHub packs are distributed separately, outside the XPI.
- Add an optional lazy-loaded prompt panel with an original 100-template RU/EN library, search, categories, favorites, a prompt builder and an introductory guide.
- Add custom templates, collection import/export, quick actions and explicit dispatch to up to five selected services. Use clipboard fallback for services without supported query URLs or oversized URLs.
- Include prompt preferences and template collections in the existing settings/full-backup format. Keep typed prompt queries transient; do not persist query history.
- Add bounded validation and regression tests; no new mandatory permissions, runtime dependencies, server or API keys. Retain the accepted v1.7.0 development baseline separately.

- Maintainer reported all 22 Firefox acceptance checks passed on 2026-12-30. RC3: 38 automated tests; verified unsigned archives 111,773 bytes. Optional GitHub host grant; signing and asset clearance remain pending. See [release preparation and acceptance record](docs/v1.8.0-release-preparation.md).

- Maintainer reported no Mozilla trademark-response received and directed preparation for signing and release as with v1.6.0; rights remain unconfirmed. No stable GitHub publication at that point.

- AMO version 1.8.0 approved 2026-12-29 (0 errors, 0 warnings). Maintainer confirmed installation and operation of signed XPI, 126269 bytes, SHA-256 `32aeabe433c265efe9cc3521ff0a5c5a3ff3811639281f2272c1d26a7a6efd44`. Maintainer subsequently confirmed the 56 other files match byte-for-byte and the decoded manifest is equivalent; GitHub publication pending at this documentation commit.

## 1.7.0 — Unreleased
- Separate settings and backup validation from the interface; add automated regression tests.
- Preserve custom service order, visibility, selection, animation colors and opening modes when malformed imported services are discarded.
- Avoid building service settings while the dialog is closed; reduce redundant form and placeholder updates.
- Simplify bilingual text initialization; refresh gallery labels and timer units on language changes.
- Validate backup payloads before writes and include selected wallpaper identity in the storage rollback boundary.
- Run regression tests in both validation and unsigned candidate workflows.
- Second iteration: validate decoded image dimensions in full backups, enforce a 40-megapixel ceiling and release ImageBitmap resources after validation; add exact-boundary, decode-failure and sequential-decoding tests.

- Apply decoded dimension checks to direct wallpaper, custom logo and custom service icon uploads; preserve SVG uploads through the existing image-to-PNG path.
- Await full-backup image validation before confirmation or storage changes.

- Extract and test backup storage rollback, including failures at every write and incomplete rollback reporting. Validate imported custom service icon payloads and check literal translation keys automatically.

- Synchronize persisted preferences, selected wallpaper and gallery changes across open tabs; serialize collection operations with Web Locks when available. Pause scheduled rotation in hidden tabs.
- Localize background fit options, automatic language option and gallery accessible name.

## 1.6.0 — Released (2026-12-29)
- Expanded catalog to 20 services; custom services, icons, order and opening modes.
- Added appearance presets, animation controls and per-service glow settings.
- Added wallpaper gallery, gradients, positioning, brightness and timed rotation.
- Added optional autofocus, keyboard shortcuts and full backup.
- Added partial RU/EN localization and narrow-screen layout.
- Added import validation and resource limits.
- Added CI and unsigned candidate packaging workflows.
- User confirmed 26 initial manual Firefox checks and 10 acceptance checks of the packaged unsigned XPI.
- CI and candidate packaging passed for commit 10f3bda; web-ext lint reported no errors, warnings or notices in the verified CI run.
- User verified both package SHA-256 checksums against SHA256SUMS.txt.
- Added a brand-permission register and Mozilla request record. The maintainer reported the request sent to trademark-permissions@mozilla.com; the original sent email and any response are not archived, and permission is not confirmed.
- Published [GitHub release v1.6.0](https://github.com/livedten/ai-search-new-tab/releases/tag/v1.6.0) with the accepted unsigned archives.
- Mozilla AMO file 5488303 approved on 2026-12-28 (automatic validation: 0 errors, 0 warnings); maintainer confirmed successful installation and operation of the signed XPI in Firefox.
- Uploaded the signed XPI to the existing release and updated SHA256SUMS.txt for all three packages. No version or tag change.
- Third-party asset clearance, exhaustive localization and comprehensive security audit remain pending. Mozilla signing is not trademark permission.
