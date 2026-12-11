# Build 0.16 deployment

1. Back up your working Build 0.13 files.
2. Extract this ZIP. Upload `index.html`, `app.js`, and `styles.css` to the GitHub Pages repository root.
3. Deploy `server.js`, `package.json`, `app.js`, `styles.css`, `index.html` and the `generated/` directory to your existing Node.js backend host.
4. Keep provider keys in backend environment variables only: `OPENAI_API_KEY`, `ELEVENLABS_API_KEY`, and `RUNWAYML_API_SECRET`. Do not commit `.env`.
5. Keep `ALLOWED_ORIGIN` set to the exact GitHub Pages origin.
6. Open the app, connect the backend, select a scene, and test the new Scene Audio Timeline controls.

## Build 0.16 audio sync test
- Generate or attach a scene voice track.
- Load BGM and SFX in the Audio Studio.
- Set offsets and levels for the selected scene.
- Press **Preview synced scene audio**; verify the tracks start at their configured offsets.
- Change scene and confirm its independent settings load.
- Export Project JSON and confirm each scene contains `audioSync`.

## Limitations
This is synchronized browser preview, not final audio rendering. Local BGM/SFX files must be selected again after a page reload. Final multi-track mix, precise fade automation, subtitle offset application and MP4 output are Phase 5 FFmpeg tasks.


BUILD 0.16 — PHASE 5 RENDER FOUNDATION
- Adds backend FFmpeg availability detection at /api/render/capabilities and /api/health.
- Adds authenticated-origin-checked (when ALLOWED_ORIGIN is set) raw media upload at /api/render/assets.
- Upload limit: 150 MB per file. Allowed: JPG, PNG, WebP, MP4, MOV, WebM, MP3, WAV, M4A, OGG.
- Files are saved under generated/render-assets/ and served from /generated/render-assets/.
- IMPORTANT: This is preparation only. No MP4 composition/export, transition rendering, subtitle burn-in or audio mixing is implemented in Build 0.16. Use persistent backend storage; ephemeral hosts may delete uploaded assets on restart.


Build 0.16: Basic silent MP4 export from 1–8 backend-uploaded JPG/PNG/WebP still images. Output is 1080x1920, 30 FPS, H.264. It does not yet mix audio, compose uploaded video clips, add transitions, or render animated overlays. Requires FFmpeg with libx264 on the backend and writable persistent storage.
