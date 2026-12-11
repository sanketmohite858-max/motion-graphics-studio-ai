MOTION GRAPHICS STUDIO AI — BUILD 0.6

ROADMAP POSITION
- Preserves the Build 0.5 Studio Interface and backend foundation.
- Extends Phase 2 with a scene-wise Motion Engine preview.

PHASE 2 FEATURES ADDED
- Eight scene motion treatments: cinematic rise, editorial wipe, slow zoom, kinetic reveal,
  digital glitch, minimal fade, staggered rise and focus reveal.
- Five typography animation treatments: word/clip reveal, soft fade, slide up, scale in,
  and letter-spacing reveal.
- Four transition styles: crossfade, wipe reveal, zoom transition and clean cut.
- Fast / Normal / Slow preview speed.
- Animated SVG line and glow-orb accents.
- GSAP-based sequence timeline with scene duration progression, pause and restart.
- Scene motion and transition settings are included in project JSON export.

PRESERVED FROM EARLIER BUILDS
- Project brief and local template storyboard draft.
- Scene list, scene editor, Marathi voice-over and visual direction fields.
- Local image/video preview (up to 80 MB per selected file).
- Add/remove scene, previous/next, scene preview and project JSON export.
- Optional backend health check and server-side environment configuration foundation.

IMPORTANT LIMITATIONS
- Storyboard generation is still template-based; no live AI script analysis is connected.
- No image/video generation provider is connected.
- ElevenLabs voice, Whisper subtitles and sound-effects studio are not connected.
- The motion engine currently previews animations in the browser. It does NOT render MP4.
- Uploaded media uses temporary browser object URLs and is not embedded in project JSON.
- GSAP is loaded from a CDN, so an internet connection is needed for GSAP animation playback.
- Build 0.6.1 has passed JavaScript syntax and HTML element-reference checks; full device/browser
  testing is still required before calling it production-ready.

RUN LOCALLY
1. Install Node.js 18 or newer.
2. Extract this ZIP.
3. Open a terminal in this folder and run: npm start
4. Open http://127.0.0.1:8787
5. Use the scene editor to set motion, typography, transition and speed; press Apply changes.
6. Press Preview scene or Play sequence to test the browser preview.

GITHUB PAGES
Upload index.html, styles.css and app.js to the repository root. The frontend editor and
browser motion previews work on GitHub Pages. The /api/health check will show OFFLINE unless
a separate Node.js backend is hosted and configured. GitHub Pages does not run server.js.

SECURITY
Never paste a real API key into frontend files or a public GitHub repository. Keep API keys
only in the backend hosting provider's environment-variable settings.


Build 0.6.1 motion-style fix:
- All eight motion treatments now have distinct entrance animations.
- Motion, typography and speed controls trigger a live preview immediately.
- Scene motion settings remain stored per scene and are included in JSON export.
- Browser-native animation fallback is provided if the GSAP CDN is unavailable.
