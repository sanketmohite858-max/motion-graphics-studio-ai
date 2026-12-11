MOTION GRAPHICS STUDIO AI — BUILD 0.22

Build 0.22 continues the existing Build 0.21 project. It preserves the studio UI, AI/storyboard integrations, media uploads, mixed image/video sequence rendering, final audio mixing, SRT subtitles, animated scene titles and vector motion-graphics presets.

NEW IN 0.22 — ANIMATED INFOGRAPHIC BARS
- Add an optional Marathi or English infographic title.
- Enter four numeric values from 0 to 100.
- FFmpeg renders a dark editorial chart panel with four gold bars that grow from left to right.
- Values are rendered beside each bar.
- The chart is composited into the final MP4 together with existing video, audio, subtitles, scene titles and vector presets.
- The app does not invent agricultural statistics: enter only values verified by your own source.

FINAL EXPORT
- Up to 8 uploaded image/video clips, up to 120 seconds total source duration.
- 0.5-second crossfade between clips.
- Voice-over, BGM and SFX mix with independent offsets and volume controls.
- Optional SRT subtitles and animated per-scene title overlays.
- Existing vector presets: lower-third, double frame, cyan scanline and gold corner brackets.
- Optional four-bar animated infographic chart.
- Output: 1080x1920, 30 FPS, H.264 video + AAC audio.

BACKEND REQUIREMENTS
- Node.js 18+
- FFmpeg with libx264, xfade, drawtext, drawbox, AAC encoder and subtitles/libass if SRT burn-in is used.
- Noto Sans Devanagari font for Marathi titles and infographic heading. Set MGS_DEVANAGARI_FONT to the exact .ttf path if needed.
- Persistent writable generated/ directory.
- Hosting must allow uploads up to 150 MB and long-running FFmpeg jobs.

SECURITY
- Keep API keys only in backend environment variables. Never commit .env or API keys to GitHub.
- The chart values are user-entered; verify all market/agriculture data before publishing.

LIMITATIONS
- This is not yet a full export of the entire GSAP browser timeline or arbitrary SVG scene editor layers.
- Infographic chart is a four-value bar chart; it is not a map or automatically researched dataset.
- GitHub Pages alone cannot run Node.js or FFmpeg. A separate backend is required.
