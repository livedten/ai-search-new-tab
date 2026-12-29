# Release audit — v1.6.0

## Evidence

- Manifest V3; explicit permission: clipboardWrite; no declared host permissions.
- Original candidate: CI validation 52395986802 and unsigned build 52395987221 succeeded. The owner reported successful manual Firefox checks (26 functional checks and 10 packaged acceptance checks).
- Subsequent fixes: 2f59f94 (dynamic translations), f13bda6 (backup validation and header visibility), 8983e23 (rollback), 1e66b94 (CSS).
- Owner reported successful Firefox testing after these fixes. No independent automated runtime test or simulated storage-failure test is claimed.
- MIT license added for original code and documentation.
- Final unsigned build: GitHub Actions run 52400626609 on develop; release tag v1.6.0 targets merge commit b691f4bdaf3cd81a19e38d37bbf38d20fe671a81d768b79401ea2cba189c3837. Maintainer confirmed acceptance and matching SHA-256 for both unsigned archives: 77ccc34bcdf5b5469682fa5888afc4fef52f08d716e6c69e53cb3dd7d3e0b5f8.
- Mozilla AMO file 5488303 approved on 2026-12-28 after automatic validation (0 errors, 0 warnings). Maintainer reported successful installation and functional testing of the signed XPI in Firefox; no separate cryptographic signature verification or manual AMO review is claimed.
- On 2026-12-29 the maintainer supplied GitHub CLI output showing all four release assets: signed XPI, unsigned XPI, ZIP and SHA256SUMS.txt. The full signed digest is recorded in the release checksum file.

## Static review

Settings normalization restricts service URLs to HTTP(S), validates preferences and limits custom services. Backup import validates format, version, image types and collection sizes. Rollback attempts each storage restoration independently. IndexedDB aborts are handled. Reduced-motion and independent header visibility rules were strengthened.

## Residual risks

- Storage quota and rollback failures remain possible; localStorage and IndexedDB are not one atomic transaction.
- Wallpaper operations are serialized within one tab, not across tabs.
- Image byte limits do not bound decoded pixel dimensions.
- Localization is improved but exhaustive bilingual coverage has not been demonstrated.
- Third-party logo provenance, licenses and trademark conditions remain open; Mozilla permission status is unconfirmed.
- Release scripts have not been tested through actual draft creation; provenance is locally mutable.
- Compare the release tag with the exact source tree used for the candidate. A separate CI rerun on the merge commit is not asserted here.

## Release decision and remaining gate

Version 1.6.0 was published at the maintainer's explicit direction while third-party logo clearance remained unresolved. The original clearance gate was not satisfied; publication and AMO signing do not resolve it. Keep the issue open and assess or replace affected assets before future distribution if necessary. Preserve the existing release tag and verified source artifacts.

## Procedure for future releases

1. Confirm asset provenance and permission conditions, run validation, then build and document the exact source commit.
2. Verify the unsigned package, manifest version and SHA-256, and confirm functional acceptance before release.
3. Submit the accepted XPI to Mozilla AMO for signing via self-distribution; retain the approval record and download the resulting XPI without modifying its contents.
4. Install the signed file in standard Firefox and test it.
5. Publish the signed XPI alongside the original artifacts and a checksum file covering all packages. Keep the tag unchanged when adding signed assets to an existing release.
6. Update bilingual installation instructions, changelog, audit and release notes; distinguish technical signing from trademark clearance.

## v1.8.0 — accepted RC3 evidence (2026-12-30)
See [release preparation and acceptance record](docs/v1.8.0-release-preparation.md) for the frozen source, checksums, 38 automated tests and maintainer-reported 22/22 Firefox acceptance. The v1.7.0 baseline adds image dimension bounds and cross-tab synchronization with Web Locks when supported; risks of decoder allocation, quota/rollback failures and fallback operation remain. No independent manual runtime test, exhaustive security audit, signature or new trademark clearance is claimed. Stable v1.6.0 remains unchanged.

## v1.8.0 signed candidate
The AMO versions screenshot shows v1.8.0 approved on 2026-12-29, with 0 validation errors and 0 warnings. The maintainer reported downloading the signed XPI, successful installation and operation in normal Firefox, SHA-256 `32aeabe433c265efe9cc3521ff0a5c5a3ff3811639281f2272c1d26a7a6efd44`, 126269 bytes. Signed payload comparison was subsequently confirmed by the maintainer; independent hash/signature verification is not claimed. Trademark permission remains unconfirmed.

## Final signed payload comparison
The maintainer confirmed the final comparison in conversation: the 56 non-manifest payload files match byte-for-byte, and the two displayed manifest.json documents parse to the same fields and values (Russian description escaped as JSON Unicode in the signed file). The original signed archive is not modified. No independent cryptographic signature verification is claimed; regular Firefox installation and the AMO approval screenshot are maintainer-supplied evidence. The final confirmation was a brief affirmative response, not a pasted comparison log.
