MOTION GRAPHICS STUDIO AI — BUILD 0.21

Build 0.21 continues the existing project from Build 0.19. It preserves the mobile studio, AI/storyboard tools, image/video sequence renderer, audio mixing and optional SRT burn-in. New in this build: animated scene-title text is rendered directly into the final MP4.

NEW IN 0.21 — ANIMATED SCENE TITLES
- Enter up to 8 title lines, one for each clip in the same order as the sequence list.
- Four title animations: Fade reveal, Cinematic rise, Zoom reveal and Word-by-word reveal.
- Three positions: Upper area, Center and Lower area.
- Marathi Devanagari shaping is handled by FFmpeg drawtext with text_shaping enabled.
- Titles are burned into the final H.264 MP4, not just shown in browser preview.

PRESERVED FROM 0.19
- Up to 8 uploaded image/video clips with 0.5-second fade transitions.
- Optional Voice-over, BGM and SFX tracks, offsets, volumes, shared fades and optional BGM looping.
- Optional SRT subtitle burn-in with Classic, Yellow and Boxed styles.
- Output: 1080x1920, 30 FPS, H.264 video + AAC 192 kbps audio.
- Maximum 120 seconds total source duration.

SETUP
1. Use Node.js 18 or newer and FFmpeg with libx264, xfade, drawtext (FreeType) and AAC support.
2. For Marathi title overlays, install Noto Sans Devanagari. If it is installed at a custom path, set backend environment variable MGS_DEVANAGARI_FONT to the .ttf file path.
3. For SRT subtitles, FFmpeg must also include the subtitles/libass filter. Install Noto Sans Devanagari for good Marathi caption coverage.
4. Run npm start on the backend.
5. Configure provider API keys only as backend environment variables. Never put secrets in GitHub frontend files.
6. In Render Infrastructure, upload image/video clips, audio files and optional SRT file. Copy their UUID filenames into the relevant fields.
7. Put one title per line in Animated scene title overlays, matching the order of the clip filenames. Choose animation and position.
8. Press Render final MP4 with audio.

IMPORTANT LIMITATIONS
- Only assets uploaded to generated/render-assets are accepted by the final renderer.
- Scene title overlays are simple per-clip text overlays. They are not a full export of the browser GSAP timeline, SVG layers, keyframes or all scene-editor layers.
- Word-by-word mode progressively reveals the title phrase; it is not a synchronized per-word voice karaoke engine.
- Existing SRT captions use the timestamps supplied in the SRT file.
- Voice/SFX play once; BGM can loop. Shared audio fade settings apply to selected tracks.
- Browser preview and exported MP4 are different. Final MP4 is rendered on the Node + FFmpeg backend.
- Hosting must allow persistent disk storage, uploads up to 150 MB and long-running FFmpeg processes.
- GitHub Pages is frontend hosting only; it cannot run Node or FFmpeg.

API
- POST /api/render/final accepts assets, tracks, optional subtitles and optional titleOverlay { lines, animation, position }.
- GET /api/render/capabilities reports title overlay and render support.

SECURITY
- Uploads are UUID-named and stored under generated/render-assets. Do not expose provider API keys in frontend code or commit .env files.

Build 0.21 adds FFmpeg vector motion-graphics presets to final MP4 export: lower-third panel, double frame, cyan scanline and antique-gold corner brackets. These are composited per scene with drawbox filters. Requires an FFmpeg build with drawbox support.
