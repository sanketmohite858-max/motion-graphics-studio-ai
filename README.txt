MOTION GRAPHICS STUDIO AI — BUILD 0.10
======================================

Build 0.10 continues from the uploaded Build 0.9 source. It retains the existing Studio interface, local template storyboard, scene editor, media preview, GSAP motion styles, keyframes, SVG graphics, transitions, layer controls, backend health check and Project JSON export.

NEW — PHASE 3 FOUNDATION: LIVE AI STORYBOARD
- Adds a real server-side OpenAI Responses API integration at POST /api/storyboard.
- Uses the project title, creative brief, selected language, scene count and target duration.
- Generates structured scene content: headline, kicker, supporting line, narration, visual direction, motion, typography style and transition.
- AI results are validated and converted into editable Studio scenes.
- The local template storyboard remains available without an API key.
- API key remains on the backend; it is never sent to the browser.
- Adds a backend URL setting for GitHub Pages frontend + separately hosted Node backend.
- Adds request-size limits, per-IP rate limiting, request timeout and optional exact-origin CORS allowlist.

IMPORTANT LIMITATIONS
- Live AI requires a separately hosted Node.js backend and a valid OpenAI API key configured as a server environment variable.
- GitHub Pages cannot run server.js. Deploy the frontend to GitHub Pages and server.js to a Node hosting service.
- If frontend and backend use different domains, set ALLOWED_ORIGIN on the backend to the exact GitHub Pages origin (scheme + hostname, no path), then enter the backend base URL in the app's AI Service Connection panel.
- Default model is gpt-6.2-astra; change OPENAI_MODEL if your API project uses a different available model.
- AI generated content must be reviewed. This build does not research or verify factual/scientific claims and instructs the model not to invent statistics or claims.
- Image/video generation, ElevenLabs, Whisper, SFX/BGM generation and FFmpeg MP4 export are not implemented yet.
- Uploaded media stays local in the browser and is not embedded in Project JSON.
- Browser/device testing on the deployed backend is still required.

RUN LOCALLY
1. Install Node.js 18 or newer.
2. Set OPENAI_API_KEY in your shell/server environment (never in frontend code).
3. Run: npm start
4. Open the local URL printed by the server (default http://localhost:8787).

For local development, copy .env.example only as a reference. This project does not load .env files automatically; configure environment variables in your terminal or hosting dashboard.
