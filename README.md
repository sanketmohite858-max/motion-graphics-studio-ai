# Motion Graphics Studio AI — Build 0.3

Mobile-first browser prototype for planning vertical documentary reels.

## Build 0.3 features
- Scene storyboard and editable headlines / supporting lines
- GSAP scene preview and sequence timeline
- Per-scene image and video upload for local browser preview
- Remove or replace scene media
- JSON project metadata export

## Important limitations
- Uploaded media uses temporary browser object URLs. It is not uploaded to a server and will need to be selected again after a reload or on another device.
- JSON export stores scene metadata and media filenames, not the media binary.
- This build does not generate AI images/video, voice-over, subtitles, or final MP4 files. Those require a secure backend and rendering service.
- GSAP is loaded from a CDN, so an internet connection is required for GSAP animation.

## Deploy
Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the root of the GitHub repository and commit the changes. GitHub Pages should publish from `main` / `/(root)`.
