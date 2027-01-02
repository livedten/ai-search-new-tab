# Privacy

Preferences, logos and wallpapers are stored locally. Queries are sent to selected external services or copied to the clipboard on submission. External services have their own privacy policies. No telemetry is intentionally implemented.

## v1.8.0 candidate
Prompt templates, custom templates, favorites and installed packs are stored locally and may be included in exported settings and full backups. Typed query text is transient; no query history is intentionally persisted. Prompt construction runs locally. Query dispatch occurs only on explicit user action; the selected external service may receive the query via its URL or the user may paste it from the clipboard. Remote pack loading is optional and requires an explicit action and optional access to raw.githubusercontent.com; the selected pack URL is fetched from GitHub without sending typed prompt queries to the pack manager. Local file import does not require the host permission. Access may be revoked; installed collections remain local. Imported text is data, not executable code. Exported backups may contain private custom content and should be handled accordingly.

## v1.9.0 candidate
Optional workspace profiles and quick links are stored locally and included in settings/full-backup exports. Links are opened only on explicit action; no remote favicon fetching or automatic link probing. Link URLs and labels can contain private information. Diagnostics are generated locally on request, may be copied explicitly, and contain timing markers and feature-state counts, not query text, link URLs or wallpaper data. The manual release link opens GitHub only on click; no background update requests are added.

RC3 command search is local and transient; command text and use history are not saved. Individual profile exports can include custom service names/URLs in identity references; they exclude links, prompt collections, wallpaper and logo data. Imports are additive after confirmation.
