MOTION GRAPHICS STUDIO AI — BUILD 0.14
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
- Build 0.14 is a browser preview and timing-configuration step. It does NOT create a final mixed audio file or MP4.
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
