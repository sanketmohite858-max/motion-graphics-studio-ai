# Build 0.9 deployment

1. Back up the currently working Build 0.8 repository.
2. Extract this ZIP. The project files are in the `mgs09` folder.
3. Upload the contents of `mgs09` (not the folder itself) to the repository root.
4. Replace the matching files: `index.html`, `app.js`, `styles.css`, `package.json`, `README.txt`, `DEPLOYMENT.md`, `server.js`, `.env.example`, `.gitignore`.
5. Commit the changes and wait for GitHub Pages to deploy.
6. Open the site in Android Chrome and refresh. If old assets remain cached, use a hard refresh or clear site cache.

## Notes
- GitHub Pages hosts the static frontend only. The Node server is not deployed by GitHub Pages.
- GSAP is loaded from a CDN, so internet access is needed for GSAP timeline playback.
- Do not commit `.env` or any API key.
- Validate the dashboard, scene editor, motion preview, keyframes, SVG, transition preview, layer controls and JSON export after deployment.
