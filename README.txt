MOTION GRAPHICS STUDIO AI — BUILD 0.7
=====================================

Build 0.8 continues from the supplied Build 0.6.1 source. Existing dashboard, storyboard draft, scene editor, media preview, motion styles, sequence preview, backend health check and JSON export are retained.

NEW IN BUILD 0.7 — PHASE 2
- Per-scene keyframe editor for headline, supporting line, kicker, scene index and glow orb layers.
- Editable keyframe time, X/Y position, scale, rotation, opacity and easing.
- Add/remove/clear keyframes and preview the selected scene's keyframe animation.
- Timeline scrubber to seek through the keyframe animation.
- Keyframes are included in the project JSON export.

IMPORTANT LIMITATIONS
- This is a browser preview editor. Keyframes are not rendered into an MP4 in this build.
- Keyframes and scene text are saved in the downloaded JSON project; uploaded media files remain local and are not embedded.
- GSAP is loaded from a CDN for keyframe playback, so an internet connection is required for that feature.
- AI script analysis, image/video generation, ElevenLabs, Whisper and FFmpeg rendering are not implemented yet.
- GitHub Pages serves the frontend only; the Node.js backend must be hosted separately.

RUN LOCALLY
1. Install Node.js 18 or newer.
2. Run: npm start
3. Open the local URL printed by the server (default http://127.0.0.1:8787).

DEPLOYMENT
See DEPLOYMENT.md. Do not put API keys in frontend files or commit .env.

BUILD 0.8 ADDITIONS
- SVG infographic presets: orbit, process flow, growth bars, root network and target rings.
- SVG animation modes: path draw, sequential build, pulse, rotate and shape/ring reveal.
- Scene-specific SVG preset, animation mode and accent colour are included in Project JSON.
- Additional cinematic transitions: circle reveal, diagonal wipe, blur dissolve and 3D flip.
- SVG and transition features are browser preview features; MP4 export is not included.
