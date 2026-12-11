# Build 0.17 deployment

1. Back up your working Build 0.16 repository and backend files.
2. Extract the ZIP. Upload `index.html`, `app.js`, and `styles.css` to the GitHub Pages repository root.
3. Deploy `server.js`, `package.json`, `index.html`, `app.js`, `styles.css`, and the `generated/` directory to the existing Node.js backend host.
4. Ensure Node.js 18+, FFmpeg, `libx264`, and the FFmpeg `xfade` filter are available. Ensure `generated/render-assets/` and `generated/videos/` are writable and persistent.
5. Set `ALLOWED_ORIGIN` to the exact GitHub Pages origin. Keep `OPENAI_API_KEY`, `ELEVENLABS_API_KEY`, and `RUNWAYML_API_SECRET` only in backend environment variables. Never commit `.env`.
6. Restart the backend and open the app. Connect the backend and check FFmpeg.

## Mixed sequence test

- Upload one JPG/PNG/WebP image and one MP4/MOV/WebM clip.
- Confirm both filenames appear in the mixed sequence box.
- Arrange filenames in the desired order, one per line.
- Set the duration per clip (1–30 seconds).
- Press **Render mixed image + video MP4**.
- Confirm the preview plays and the download link returns an MP4.

## Export details and limits

- Up to 8 clips; 120 seconds maximum combined source duration.
- Each image is held for the selected duration. Video clips are looped/trimmed to that duration.
- A 0.5-second fade is applied between adjacent clips.
- Output: 1080×1920, 30 FPS, H.264 MP4.
- Silent output: source video audio is intentionally not included. Voice, BGM, SFX, subtitle burn-in and animated overlays are not included in this build.
- The existing still-image-only render remains available.
