BUILD 0.12 DEPLOYMENT

Frontend: Upload all files from this folder to the GitHub repository root and deploy GitHub Pages.
Backend: Deploy this Node.js project on a Node 18+ host.
Environment variables:
- OPENAI_API_KEY (optional; for AI storyboard and image features)
- OPENAI_MODEL (optional)
- OPENAI_IMAGE_MODEL (optional)
- RUNWAYML_API_SECRET (required for AI video generation)
- RUNWAY_VIDEO_MODEL=seedance2_5
- ALLOWED_ORIGIN=https://YOUR-USERNAME.github.io
- PORT (provided by host)
- HOST=0.0.0.0

Never commit .env or API keys. Keep writable persistent storage for ./generated and ./generated/videos. The video API is asynchronous and uses Runway Dev credits. Image-to-video uses only backend-generated image assets up to 5 MB; text-to-video does not need a reference image. Generated scene clips are not yet assembled into a full reel; FFmpeg rendering remains Phase 5.
