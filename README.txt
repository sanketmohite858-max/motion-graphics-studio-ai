MOTION GRAPHICS STUDIO AI — BUILD 0.12
======================================

Build 0.12 continues from the uploaded Build 0.11 source. It retains the storyboard, scene editor, media preview, GSAP motion styles, keyframes, SVG graphics, transitions, layer controls, AI storyboard and AI image integration.

NEW — PHASE 3: AI VIDEO PRODUCTION
- Adds POST /api/video and GET /api/video/:taskId using the official Runway Dev API.
- Supports text-to-video and image-to-video for the selected scene.
- Image-to-video uses an AI-generated image already stored in this backend's ./generated folder. Browser-only local file URLs cannot be sent to the provider.
- Uses Seedance 2.5 (`seedance2_5`) through Runway Dev; portrait 720:1280 or landscape 1280:720; 5 or 10 seconds.
- Generation is asynchronous. The frontend polls the task status at 5-second intervals.
- On success, the backend downloads the provider's temporary result URL and saves an MP4 under ./generated/videos.
- Runway API key remains server-side in RUNWAYML_API_SECRET.

SETUP
1. Deploy the Node backend (Node 18+).
2. Set RUNWAYML_API_SECRET in the backend hosting environment. Never put it in GitHub Pages, HTML, app.js, or a committed .env file.
3. Keep OPENAI_API_KEY configured separately if you also want AI storyboard and image generation.
4. Set ALLOWED_ORIGIN to the exact GitHub Pages origin.
5. Ensure the backend has writable persistent storage for ./generated and ./generated/videos. Some hosting providers use ephemeral disks; attach persistent storage if you want generated media to survive restarts/redeploys.
6. In the app, save the backend base URL and run Check connection.

IMPORTANT COST / PROVIDER NOTES
- Runway video generation consumes paid credits. Check your Runway Dev account, model access and current credit pricing before generating.
- OpenAI's former Sora Videos API is not used. Runway Dev is a separate provider with its own account, API key, billing and terms.
- Image-to-video requires a generated image saved on this backend and no larger than 5 MB. If an image is larger, regenerate a smaller image or use Text-to-Video.
- Generated videos are downloaded and saved on the backend; output URLs from the provider are temporary.
- This feature generates individual short scene clips. It does not yet combine all scenes into a finished reel. FFmpeg timeline rendering is still Phase 5.
- Locally uploaded media stays in the browser and is not available to the backend for image-to-video.

TESTING
- Syntax and local smoke tests can validate server routes and frontend references.
- A real video task requires your own Runway Dev API key, account credits and model access; it has not been run with a user key in this environment.
