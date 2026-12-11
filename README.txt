MOTION GRAPHICS STUDIO AI — BUILD 0.9
=====================================

Build 0.9 continues from the uploaded Build 0.8 source. Existing dashboard, storyboard draft, scene editor, media preview, motion styles, keyframes, SVG graphics, sequence preview, backend health check and JSON export are retained.

NEW IN BUILD 0.9 — PHASE 2 COMPLETION WORK
- Scene layer visibility controls for headline, supporting line, kicker, scene index, glow orb and SVG artwork.
- Per-scene opacity control for the selected layer.
- Layer visibility and opacity settings are included in Project JSON.
- Transition preview button for the selected scene.
- Adjustable transition duration and easing, saved per scene.
- Sequence playback uses each scene's transition duration and easing.

IMPORTANT LIMITATIONS
- This is still a browser-preview editor; no MP4 rendering is included.
- Uploaded media files remain local and are not embedded in Project JSON.
- GSAP is loaded from a CDN; advanced motion features need an internet connection.
- AI script analysis, image/video generation, ElevenLabs and Whisper are not implemented.
- GitHub Pages serves the frontend only; the Node.js backend must be hosted separately.
- Browser/device testing must be completed after deployment.

RUN LOCALLY
1. Install Node.js 18 or newer.
2. Run: npm start
3. Open the local URL printed by the server (default http://127.0.0.1:8787).

DEPLOYMENT
See DEPLOYMENT.md. Back up the current repository before replacing files. Do not put API keys in frontend files or commit .env.
