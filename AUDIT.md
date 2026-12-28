# Release audit — v1.6.0

## Evidence

- Manifest V3; explicit permission: clipboardWrite; no declared host permissions.
- Original candidate: CI validation 52395986802 and unsigned build 52395987221 succeeded. The owner reported successful manual Firefox checks (26 functional checks and 10 packaged acceptance checks).
- Subsequent fixes: 2f59f94 (dynamic translations), f13bda6 (backup validation and header visibility), 8983e23 (rollback), 1e66b94 (CSS).
- Owner reported successful Firefox testing after these fixes. No independent automated runtime test or simulated storage-failure test is claimed.
- MIT license added for original code and documentation.

## Static review

Settings normalization restricts service URLs to HTTP(S), validates preferences and limits custom services. Backup import validates format, version, image types and collection sizes. Rollback attempts each storage restoration independently. IndexedDB aborts are handled. Reduced-motion and independent header visibility rules were strengthened.

## Residual risks

- Storage quota and rollback failures remain possible; localStorage and IndexedDB are not one atomic transaction.
- Wallpaper operations are serialized within one tab, not across tabs.
- Image byte limits do not bound decoded pixel dimensions.
- Localization is improved but exhaustive bilingual coverage has not been demonstrated.
- Third-party logo provenance, licenses and trademark conditions remain open; Mozilla permission status is unconfirmed.
- Release scripts have not been tested through actual draft creation; provenance is locally mutable.
- Final CI and package acceptance must be repeated for the exact release commit.

## Release gate

Do not publish until third-party distribution rights are resolved, final CI and package checks pass, and the release tag matches the candidate build commit. Unsigned XPI is not a signed Firefox distribution package. Preserve the previously verified candidate.
