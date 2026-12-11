MOTION GRAPHICS STUDIO AI — BUILD 0.11
======================================

Build 0.11 continues from the uploaded Build 0.10 source and retains its storyboard, scene editor, media preview, GSAP motion styles, keyframes, SVG graphics, transitions, layer controls, backend connection and JSON export.

NEW — PHASE 3: AI IMAGE PRODUCTION
- Adds POST /api/image using the OpenAI Images API.
- Generates one image for the currently selected scene from an editable prompt.
- Supports portrait (1024x1536), square (1024x1024), and landscape (1536x1024).
- Supports low / medium / high quality and GPT Image 2.6 Flare / Sunburst selection.
- Generated JPEG is saved in the backend's ./generated folder and served from /generated/.
- Generated image URL is attached to the scene and retained in Project JSON.
- Local uploaded media remains browser-local; generated images are stored on the backend filesystem.
- API key remains server-side.

SETUP
- Keep OPENAI_API_KEY in the backend hosting environment only.
- Optional OPENAI_IMAGE_MODEL defaults to gpt-image-2.6-flare.
- Set ALLOWED_ORIGIN to the exact GitHub Pages origin if frontend and backend are on different domains.
- Deploy the Node backend with writable filesystem storage for ./generated. Some hosts use ephemeral disks; generated images may disappear after restart/redeploy unless persistent storage is attached.
- On GitHub Pages, enter the backend base URL in AI Service Connection.
- Check API project access and organization verification requirements for GPT Image models.

IMPORTANT LIMITATIONS
- Image generation uses paid API usage; check your API billing and model access before generating.
- The app requests one image per click. It does not batch-generate every storyboard scene automatically yet.
- AI video generation, ElevenLabs voice, Whisper subtitles, SFX/BGM generation and FFmpeg MP4 export are not implemented yet.
- Generated image files are stored on the backend filesystem; configure persistent storage on the host if you need long-term retention.
- Generated images and factual agricultural visuals must be reviewed before publishing.

TESTING
- Node syntax checks and local health/API route smoke tests are included in this package's validation record.
- A real image generation call requires your own API key and model access; it has not been run with a user key in this environment.
