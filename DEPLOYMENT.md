# Build 0.6.1 deployment notes

## GitHub Pages frontend
Upload these three files to the repository root:
- `index.html`
- `styles.css`
- `app.js`

Commit to the branch/folder configured in GitHub Pages. The existing editor remains
usable as a static site. The backend health check will report offline until a backend
is separately hosted.

## Node.js backend
Deploy `server.js` on a Node.js host. Set:
- `HOST=0.0.0.0` (for typical managed hosting)
- `PORT` (usually supplied by the host)

The current backend exposes only `GET /api/health`. It deliberately does not perform
AI generation yet. Configure `OPENAI_API_KEY` only in the host's secret/environment
settings when a future build implements the provider call.

## Connecting frontend and backend
For a split-domain deployment, the frontend health-check URL will need to be configured
to the backend's HTTPS origin in a later build. Build 0.6.1 uses same-origin `/api/health`
to keep the static preview safe and simple.
