MOTION GRAPHICS STUDIO AI — BUILD 0.17
PHASE 5: MIXED IMAGE + VIDEO SEQUENCE RENDERING

CONTINUES THE EXISTING PROJECT
Build 0.17 continues Build 0.16 and retains the existing dashboard, scene editor, GSAP/SVG motion tools, AI storyboard/image/video integrations, ElevenLabs/Whisper audio tools, audio timeline preview, backend asset upload, FFmpeg checks and basic still-image MP4 export.

NEW IN BUILD 0.17
- Render a sequence containing up to 8 uploaded JPG, JPEG, PNG, WebP, MP4, MOV or WebM assets.
- Images are held for the chosen clip duration.
- Video clips are looped or trimmed to the chosen duration.
- 0.5-second fade transitions are applied between adjacent clips.
- Vertical output: 1080x1920, 30 FPS, H.264 MP4.
- Preview and download the rendered MP4.
- New backend endpoint: POST /api/render/sequence.
- Existing still-image endpoint remains: POST /api/render/basic.

HOW TO USE
1. Upload source images or video clips in Render Infrastructure.
2. Check that each uploaded media filename is added to the Mixed sequence filenames box.
3. Put filenames in the required order, one per line (up to 8).
4. Set seconds per clip (1–30 seconds).
5. Press Render mixed image + video MP4.
6. Preview and download the result.

LIMITATIONS
- This sequence export is silent. Source video audio is not retained.
- BGM, SFX, voice-over, subtitle burn-in, animated text, GSAP/SVG overlays and scene-editor transitions are not rendered into this output yet.
- This is a clip-sequence renderer, not yet a full automatic renderer for the complete project JSON.
- Requires Node.js 18+, FFmpeg with libx264 and xfade support, and writable persistent storage on the backend.
- Upload limit remains 150 MB per asset; sequence limit is 8 clips and 120 seconds total source duration.
- GitHub Pages cannot run FFmpeg; deploy server.js to a Node backend host.
- Provider API keys must remain backend environment variables and must never be committed to GitHub.

DEPLOYMENT
1. Back up the working Build 0.16 files.
2. Extract this ZIP. Upload index.html, app.js and styles.css to the GitHub Pages repository root.
3. Deploy server.js, package.json and the generated/ storage folder to the existing Node backend host.
4. Keep ALLOWED_ORIGIN set to the exact GitHub Pages origin.
5. Keep OPENAI_API_KEY, ELEVENLABS_API_KEY and RUNWAYML_API_SECRET only in backend environment variables.
6. Restart/redeploy the backend, open the app, connect backend, upload media and test a mixed sequence.

RUN LOCALLY
npm start
Open http://localhost:8787
