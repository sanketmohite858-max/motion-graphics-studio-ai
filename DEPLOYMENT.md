# Build 0.21 deployment

## Backend requirements
- Node.js 18+
- FFmpeg with `libx264`, `xfade`, `drawtext` (FreeType) and AAC encoder support
- Noto Sans Devanagari font installed for Marathi scene titles; optionally set `MGS_DEVANAGARI_FONT` to the exact `.ttf` path
- FFmpeg `subtitles` / `libass` filter for SRT caption burn-in
- Persistent writable `generated/` directory
- Hosting must allow uploads up to 150 MB and long-running FFmpeg jobs

## Deploy
1. Back up the working Build 0.19 project.
2. Replace the existing project files with the contents of `mgs20/` in the repository root.
3. Deploy the Node backend with `npm start`.
4. Keep provider API keys only in backend environment variables. Never commit `.env`.
5. Upload the frontend files to the existing GitHub repository and keep GitHub Pages enabled.
6. If CORS is restricted, set `ALLOWED_ORIGIN` to the exact deployed GitHub Pages origin.

## Final MP4 workflow
1. Open Render Infrastructure and upload image/video clips, audio tracks and optional `.srt` captions.
2. Put the clip UUID filenames into Mixed sequence filenames, one per line, and set seconds per clip.
3. Add Voice, BGM and/or SFX UUID filenames and configure offsets and volumes.
4. Optionally add one scene title per clip in the same order. Select Fade, Rise, Zoom or Word-by-word and a title position.
5. Optionally select SRT caption appearance.
6. Press Render final MP4 with audio and wait for the backend to finish.

## Limitations
The exported MP4 includes the selected clip sequence, audio tracks, optional SRT captions and optional per-clip text titles. It does not yet export the full GSAP browser timeline, SVG motion layers, arbitrary keyframes, or all scene-editor overlays. GitHub Pages alone cannot run Node or FFmpeg.

Build 0.21 adds FFmpeg vector motion-graphics presets to final MP4 export: lower-third panel, double frame, cyan scanline and antique-gold corner brackets. These are composited per scene with drawbox filters. Requires an FFmpeg build with drawbox support.


BUILD 0.23 — ANIMATED LOCATION / ROUTE GRAPHICS
- Adds an optional schematic route/location panel to the final MP4 renderer.
- Enter a Marathi/English heading and 2–4 place labels in the Render Infrastructure panel.
- Route connector, markers and labels reveal progressively during the video.
- This is a stylized route/location graphic, NOT an official Maharashtra district-boundary map or surveyed geographic route.
- Requires FFmpeg drawtext/drawbox and Noto Sans Devanagari font (MGS_DEVANAGARI_FONT can point to a .ttf file).
- The map overlay is optional; omit its heading/locations to render without it.
