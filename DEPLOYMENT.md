# Build 0.8 deployment

## GitHub Pages frontend
1. Back up the currently deployed repository.
2. Extract this ZIP locally.
3. Upload the contents of this folder (not the ZIP itself) to the repository root.
4. Commit the changes and wait for the Pages deployment to finish.
5. Open the site and hard-refresh it on Android.

GitHub Pages does not run `server.js`. The frontend editor works as a static site; `/api/health` will report offline unless the Node backend is deployed separately and the frontend is configured to use that backend.

## Node backend
Run `npm install` (no third-party runtime dependencies) and `npm start` on a Node.js host. Set environment variables in the hosting provider dashboard, never in frontend source. Build 0.8 still has no live AI endpoints.

## Build 0.8 verification
- Run `node --check app.js` and `node --check server.js`.
- Verify the static page loads and the browser console has no missing element errors.
- Generate a storyboard, add at least two keyframes to a layer, preview, scrub, switch scenes, and export JSON.

Build 0.8 adds an SVG Motion Graphics Studio panel and four additional scene transitions. Upload the contents of this folder to the repository root after backing up the current working build.
