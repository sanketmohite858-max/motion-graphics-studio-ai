# Build 0.19 deployment

## Backend
- Node.js 18+
- FFmpeg installed with `libx264`, `xfade`, AAC encoder support
- Persistent writable `generated/` directory
- Start command: `npm start`
- Set `ALLOWED_ORIGIN` to the deployed GitHub Pages origin if CORS is restricted.
- Set AI provider keys only in backend environment variables.

## Frontend
Upload `index.html`, `app.js`, `styles.css` and supporting project files to the existing GitHub repository root. Keep the existing GitHub Pages deployment.

## Render flow
1. Upload image/video/audio assets through Render Infrastructure.
2. Use returned UUID filenames in the sequence and audio track fields.
3. Choose seconds per video/image clip.
4. Configure track offsets, volumes and fades.
5. Render final MP4. The backend returns a playable/downloadable H.264 + AAC MP4.

Do not commit `.env` or API keys. GitHub Pages alone cannot run Node or FFmpeg.


### Subtitle rendering requirements
Install FFmpeg with `libass` / `subtitles` filter support and install Noto Sans Devanagari fonts on the backend host for Marathi captions. Upload `.srt` files through the existing Render Infrastructure uploader. The renderer accepts only UUID-named SRT assets created by that uploader.
