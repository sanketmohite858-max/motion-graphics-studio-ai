MOTION GRAPHICS STUDIO AI — BUILD 0.16
Phase 4: Audio Studio — Scene Audio Timeline & Sync Preview

WHAT'S INCLUDED
- Continues Build 0.13 with its existing Studio, AI storyboard, AI image/video, motion, ElevenLabs voice, Whisper transcription, SRT download and local BGM/SFX preview.
- Per-scene audio sync settings: voice, BGM, SFX and subtitle offsets.
- Per-scene voice/BGM/SFX volume levels.
- Per-scene voice/BGM fade-in preview setting.
- Visual audio track timeline showing track availability and start offsets.
- Synchronized browser preview that schedules available tracks relative to the selected scene start.
- Audio sync settings are included in Project JSON.

IMPORTANT LIMITATIONS
- Build 0.14 introduced the browser audio sync preview. Build 0.16 adds FFmpeg detection and backend asset uploads; it does NOT create a final mixed audio file or MP4.
- BGM and SFX files remain local browser object URLs; reload may require reselecting them. Their binary data is not embedded in Project JSON.
- Subtitle offset is stored as a scene-level timing adjustment; SRT segment timestamps are not rewritten automatically in this build.
- Fade-in preview applies to the voice and BGM tracks; final precise fades, ducking, subtitle burn-in and multi-track mixing are Phase 5 FFmpeg work.
- No actual provider API credentials are included.

DEPLOYMENT
1. Back up Build 0.13.
2. Extract this ZIP. Upload frontend files (index.html, app.js, styles.css) to the GitHub Pages repository root.
3. Deploy server.js and package.json to the existing Node backend host. This build does not change provider API endpoints.
4. Keep OPENAI_API_KEY, ELEVENLABS_API_KEY and RUNWAYML_API_SECRET only in backend environment variables.
5. Check backend connection, then test each scene's audio offsets and synced preview.

RUN LOCALLY
  npm start
Open http://localhost:8787
Node.js 18+ required.


BUILD 0.16 — PHASE 5 RENDER FOUNDATION
- Adds backend FFmpeg availability detection at /api/render/capabilities and /api/health.
- Adds authenticated-origin-checked (when ALLOWED_ORIGIN is set) raw media upload at /api/render/assets.
- Upload limit: 150 MB per file. Allowed: JPG, PNG, WebP, MP4, MOV, WebM, MP3, WAV, M4A, OGG.
- Files are saved under generated/render-assets/ and served from /generated/render-assets/.
- IMPORTANT: This is preparation only. No MP4 composition/export, transition rendering, subtitle burn-in or audio mixing is implemented in Build 0.16. Use persistent backend storage; ephemeral hosts may delete uploaded assets on restart.


Build 0.16: Basic silent MP4 export from 1–8 backend-uploaded JPG/PNG/WebP still images. Output is 1080x1920, 30 FPS, H.264. It does not yet mix audio, compose uploaded video clips, add transitions, or render animated overlays. Requires FFmpeg with libx264 on the backend and writable persistent storage.
