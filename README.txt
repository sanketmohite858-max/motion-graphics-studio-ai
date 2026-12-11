MOTION GRAPHICS STUDIO AI — BUILD 0.18

Build 0.18 continues Build 0.17. It preserves the mobile studio, AI/storyboard and image/video sequence features, and adds final FFmpeg audio/video composition.

NEW IN 0.18
- Final MP4 endpoint: POST /api/render/final
- Combines up to 8 uploaded still-image/video clips with 0.5-second fade transitions.
- Mixes optional uploaded Voice-over, BGM and SFX tracks.
- Per-track start offset and volume; shared audio fade-in/fade-out; optional BGM looping.
- Output: H.264, 1080x1920, 30 FPS + AAC 192 kbps.
- Maximum 120 seconds total source duration.

SETUP
1. Use Node.js 18 or newer and FFmpeg with libx264, xfade and AAC support.
2. Run npm start.
3. Configure provider API keys only as backend environment variables. Never put secrets in GitHub frontend files.
4. In Render Infrastructure, upload image/video clips and audio files.
5. Copy UUID filenames shown after each upload into the relevant fields.
6. Put image/video UUID filenames one per line in Mixed sequence filenames. Set seconds per clip.
7. Set voice/BGM/SFX offsets and volumes, then press Render final MP4 with audio.

IMPORTANT LIMITATIONS
- Only audio files uploaded to generated/render-assets are accepted by final renderer.
- Voice and SFX play once; BGM can loop. Shared fade settings apply to all selected tracks.
- This build does not yet burn animated text/SVG overlays or subtitles into the final MP4.
- Scene-editor local preview audio is not automatically uploaded; upload its audio file separately.
- Browser preview and exported MP4 are different; final MP4 is rendered on the Node + FFmpeg backend.
- Hosting must allow persistent disk storage, uploads up to 150 MB, and long-running FFmpeg processes.
- GitHub Pages is frontend hosting only; it cannot run this renderer.
