MOTION GRAPHICS STUDIO AI — BUILD 0.24

Build 0.24 continues the Build 0.23 project and preserves the existing studio interface, AI/storyboard foundation, media upload, mixed image/video rendering, final audio mixing, SRT subtitle burn-in, animated titles, vector overlays, infographic bars and schematic route graphics.

NEW IN 0.24 — CINEMATIC SCENE ENGINE
- Camera motion applied during final MP4 rendering: static, slow zoom-in, slow zoom-out, pan-left and pan-right.
- Selectable transitions between clips: crossfade, wipe-left/right, slide-left/right, circle reveal, diagonal reveal, smooth-left, pixel dissolve and radial reveal.
- Adjustable transition duration from 0.2 to 1.5 seconds.
- Motion and transitions are rendered by FFmpeg into the actual exported MP4.
- Camera move is global for the whole sequence in this build; per-scene camera selection and keyframe curves are future work.

FINAL EXPORT
- Up to 8 uploaded image/video clips, up to 120 seconds total source duration.
- Configurable cinematic transition and camera move.
- Voice-over, BGM and SFX mix with independent offsets and volume controls.
- Optional SRT subtitles, animated per-scene titles, vector motion-graphics presets, infographic bars and schematic route/location panel.
- Output: 1080x1920, 30 FPS, H.264 video + AAC audio.

BACKEND REQUIREMENTS
- Node.js 18+
- FFmpeg with libx264, xfade, zoompan, drawtext, drawbox and AAC encoder. Subtitles/libass is required only when SRT burn-in is used.
- Noto Sans Devanagari font for Marathi text. Set MGS_DEVANAGARI_FONT to the exact .ttf path if needed.
- Persistent writable generated/ directory.
- Hosting must allow uploads up to 150 MB and long-running FFmpeg jobs.

DEPLOYMENT
1. Back up the currently working Build 0.23 project.
2. Extract this ZIP and copy the contents of mgs24/ into the existing repository root.
3. Deploy the Node backend with npm start.
4. Update the GitHub Pages frontend files.
5. Keep provider API keys only in backend environment variables. Never commit .env.
6. Check /api/render/capabilities and confirm build 0.24 and FFmpeg availability.

LIMITATIONS
- This is not yet a complete export of arbitrary GSAP timeline/keyframes or all editor-created SVG layers.
- Camera motion is selected once for the full sequence, not independently per scene.
- GitHub Pages alone cannot run Node.js or FFmpeg; a separate backend is required.
- Actual provider API availability depends on backend credentials and hosting configuration.
