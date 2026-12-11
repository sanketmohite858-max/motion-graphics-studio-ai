MOTION GRAPHICS STUDIO AI — BUILD 0.6

WHAT CHANGED
- Preserved the Build 0.4 dashboard, project brief, template storyboard, scene editor,
  Marathi voice-over fields, local media previews, GSAP preview controls and JSON export.
- Moved inline CSS into styles.css and inline JavaScript into app.js.
- Added an optional Node.js backend foundation in server.js.
- Added GET /api/health for backend status.
- Added a frontend backend-connection check.
- Added package.json, .env.example and .gitignore.

IMPORTANT LIMITATIONS
- Storyboard generation remains template-based, not AI-powered.
- No OpenAI request is made in this build.
- No ElevenLabs, Whisper, image/video generation or MP4 rendering is connected.
- OPENAI_API_KEY is only a future server-side configuration placeholder.
- GitHub Pages hosts the frontend only; it does not run server.js.

RUN LOCALLY
1. Install Node.js 18 or newer on a computer.
2. Extract this ZIP.
3. Open a terminal in this folder.
4. Run: npm start
5. Open: http://127.0.0.1:8787
6. Press "Check backend connection" in the app.

GITHUB PAGES
Upload index.html, styles.css and app.js to the repository root.
The frontend features continue to work on GitHub Pages. The backend status will show
OFFLINE until a separate Node.js backend is deployed and connected.

ANDROID NOTE
You can edit and upload the frontend files using GitHub in a mobile browser.
Running the Node.js backend is easiest on a laptop or a Node.js hosting provider.

SECURITY
Never paste a real API key into index.html, app.js, styles.css, GitHub Pages,
screenshots or public commits. Keep secrets in the backend hosting provider's
environment-variable settings.


BUILD 0.6 — MOTION GRAPHICS ENGINE PREVIEW
- Adds eight working scene-level motion treatments: cinematic title, editorial wipe,
  kinetic typography, minimal fade, dynamic scale, digital glitch, focus reveal and
  staggered rise.
- Adds slow / normal / fast timing and four graphic accent choices.
- Motion settings are stored on each scene and included in the project JSON export.
- Existing Build 0.5 dashboard, scene editing, media preview, sequence controls,
  backend health check and export flow are retained.

LIMITATIONS
- Motion is previewed in the browser using GSAP. It is not rendered into an MP4.
- The CDN-based GSAP library requires an internet connection unless hosted locally.
- No AI script analysis, automatic AI storyboard, ElevenLabs, Whisper or video generation
  has been connected. The backend remains a health-check foundation only.
- Device mockup builder, full keyframe timeline, shape/diagram editor, audio sync and
  FFmpeg export remain future development tasks.
