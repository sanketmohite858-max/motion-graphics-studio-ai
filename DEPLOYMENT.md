# Build 0.24 deployment

## Backend requirements
- Node.js 18+
- FFmpeg with `libx264`, `xfade`, `zoompan`, `drawtext`, `drawbox` and AAC encoder support
- Noto Sans Devanagari font for Marathi titles, labels and infographic headings; optionally set `MGS_DEVANAGARI_FONT` to the exact `.ttf` path
- FFmpeg `subtitles` / `libass` filter when SRT burn-in is used
- Persistent writable `generated/` directory
- Hosting must allow uploads up to 150 MB and long-running FFmpeg jobs

## Deploy
1. Back up the working Build 0.23 project.
2. Extract the ZIP and copy the contents of `mgs24/` into the existing repository root.
3. Deploy the Node backend with `npm start`.
4. Update the GitHub Pages frontend files.
5. Keep provider API keys only in backend environment variables. Never commit `.env`.
6. Set `ALLOWED_ORIGIN` to the exact GitHub Pages origin if CORS is restricted.
7. Check `/api/render/capabilities` and confirm build 0.24 and FFmpeg availability.

## Final MP4 workflow
1. Upload image/video clips, audio tracks and optional `.srt` captions in Render Infrastructure.
2. Put the clip UUID filenames into the mixed sequence list, one per line, and set seconds per clip.
3. Select camera motion, transition style and transition duration.
4. Add Voice, BGM and/or SFX UUID filenames and configure offsets and volumes.
5. Optionally add scene titles, subtitle style, vector graphics, infographic bars and schematic route labels.
6. Press **Render final MP4 with audio** and keep the page open until the backend completes.

## Build 0.24 features
- Camera motion: static, slow zoom-in, slow zoom-out, pan-left and pan-right.
- Transitions: fade, wipe-left/right, slide-left/right, circle-open, diagonal, smooth-left, pixelize and radial.
- Configurable transition duration: 0.2–1.5 seconds.
- All camera motion and transitions are FFmpeg-rendered in the exported MP4.

## Limitations
Camera movement applies to the entire clip sequence in this build, not individually per scene. The full browser GSAP timeline, arbitrary keyframes and every editor-created SVG layer are not yet exported. GitHub Pages alone cannot run Node.js or FFmpeg.
