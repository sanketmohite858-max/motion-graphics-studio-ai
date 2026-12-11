# Phase 1 — Authorized yt-dlp Video Import

This module adds a downloader panel to the existing Studio and imports completed files into the existing `generated/render-assets/` storage. The frontend appends the imported filename to the existing `renderSequenceNames` field.

## Backend prerequisites

Install `yt-dlp` in the Render service environment. Example Render Build Command, if Python and pip are available:

```sh
pip install yt-dlp && npm install
```

If the executable is not on PATH, set the server-side environment variable `YT_DLP_PATH` to its absolute path. Keep this variable out of frontend files and Git.

FFmpeg is recommended for merging separate video/audio streams. The module does not add a paid API.

## Render storage warning

Render's filesystem may be ephemeral unless a persistent disk is configured. Configure persistent storage for `generated/` if downloaded media must survive restarts and deployments.

## API routes

- `GET /api/media/download/capabilities`
- `POST /api/media/download` with `{ "url": "...", "format": "best|1080p|720p|480p", "authorized": true }`
- `GET /api/media/download/:jobId`
- `DELETE /api/media/download/:jobId`

## Safeguards

- HTTPS-only supported-host allowlist.
- User confirmation of ownership or permission.
- 500 MB maximum output.
- Two concurrent jobs.
- Three starts per IP per 10 minutes.
- Job polling/cancellation restricted to the originating IP.

The authorization checkbox is only a user attestation. It does not verify legal rights or override platform terms, copyright, privacy, or licensing restrictions. Only download content you own or are explicitly authorized to use.
