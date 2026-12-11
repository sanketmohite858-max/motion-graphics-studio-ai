MOTION GRAPHICS STUDIO AI — BUILD 0.19

Build 0.19 continues Build 0.17. It preserves the mobile studio, AI/storyboard and image/video sequence features, and adds final FFmpeg audio/video composition.

NEW IN 0.19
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

BUILD 0.19 SUBTITLE BURN-IN
1. Upload an SRT subtitle file using the Render Infrastructure uploader. The uploaded UUID filename is copied into the SRT field.
2. Select Classic, Yellow or Boxed caption appearance.
3. Enter your sequence clip filenames and audio track filenames, then render the final MP4.
4. SRT timing is used as supplied; edit subtitle timing before upload if needed.
Backend requirements: FFmpeg with the subtitles/libass filter and Noto Sans Devanagari fonts for best Marathi glyph coverage. If these are missing, audio/video rendering without subtitles still works; subtitle render will return an FFmpeg error.
Limitations: SRT captions are timed caption blocks, not per-word karaoke highlighting. Animated title/SVG layers and automatic scene-editor project rendering are not included.
