# Build 0.22 deployment

## Backend requirements
- Node.js 18+
- FFmpeg with `libx264`, `xfade`, `drawtext`, `drawbox`, AAC encoder and `subtitles`/`libass` support when burning SRT captions
- Noto Sans Devanagari installed for Marathi titles and chart headings; optionally set `MGS_DEVANAGARI_FONT` to the exact `.ttf` path
- Persistent writable `generated/` directory
- Hosting must allow uploads up to 150 MB and long-running FFmpeg jobs

## Deploy from Android / GitHub
1. Back up the currently working Build 0.21 project.
2. Extract this ZIP and open the `mgs22` folder.
3. Replace the existing project files with the contents of `mgs22/` in the repository root. Do not upload the outer folder as a nested project.
4. Deploy/restart the Node backend with `npm start`.
5. Upload the frontend files to the existing GitHub repository and keep GitHub Pages enabled.
6. Keep provider API keys only in backend environment variables. Never commit `.env`.
7. If CORS is restricted, set `ALLOWED_ORIGIN` to the exact deployed GitHub Pages origin.

## Final MP4 workflow
1. Open Render Infrastructure and upload image/video clips, audio tracks and optional `.srt` captions.
2. Put uploaded clip UUID filenames into Mixed sequence filenames, one per line, and set seconds per clip.
3. Add Voice, BGM and/or SFX UUID filenames and configure offsets and volumes.
4. Optionally enter one scene title per clip and choose its animation and position.
5. Optionally select a vector motion-graphics preset.
6. For an infographic, enter a title and four verified numeric values (0–100). The four bars animate into the final MP4.
7. Press **Render final MP4 with audio** and wait for the backend to finish.

## Notes and limitations
- Output is 1080x1920, 30 FPS, H.264 + AAC.
- Build 0.22 adds a four-bar animated infographic panel. It does not fetch, verify or invent statistics; users must provide accurate values.
- Full GSAP browser timeline, arbitrary SVG scene-editor layers and map animation are not yet exported.
- GitHub Pages alone cannot run Node.js or FFmpeg; deploy the backend separately.
