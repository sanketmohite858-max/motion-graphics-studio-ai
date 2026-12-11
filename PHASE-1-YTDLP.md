# Phase 1 — Authorized yt-dlp media import

This module adds a backend endpoint for importing videos that the user owns or is explicitly authorized to download. It is not a DRM bypass and must only be used in compliance with copyright law and each platform's terms.

## Files
- `lib/ytdlp-download.js` — download job handler and validation.
- `tests/ytdlp-download.test.js` — unit tests.

## Server integration
In `server.js`, add beside the other `require` declarations:

```js
const { createYtDlpHandler } = require('./lib/ytdlp-download');
```

Immediately after `RENDER_ASSET_DIR` is created:

```js
const handleYtDlp = createYtDlpHandler({ renderAssetDir: RENDER_ASSET_DIR, generatedDir: GENERATED_DIR });
```

In the request router, after `const url = new URL(...)` and before the 404 fallback, add:

```js
if (url.pathname.startsWith('/api/media/download')) {
  const handled = await handleYtDlp(req, res, url);
  if (handled) return;
}
```

The router function must be `async` for this `await` call. Do not replace the existing server file.

## Runtime requirements
- Node.js 18 or newer.
- `yt-dlp` installed on the backend and available on PATH, or set `YT_DLP_PATH` server-side.
- FFmpeg installed for merging separate video/audio streams.
- Persistent storage recommended for `generated/render-assets/` on hosts with ephemeral filesystems.

## API
- `GET /api/media/download/capabilities`
- `POST /api/media/download` with `{ "url": "https://...", "format": "best|1080p|720p|480p", "authorized": true }`
- `GET /api/media/download/:jobId`
- `DELETE /api/media/download/:jobId`

The module limits downloads to an explicit host allowlist, requires an authorization confirmation, caps files at 500 MB, limits concurrent jobs to two, and rate-limits starts per IP. Review the allowlist and hosting policy before production use.
