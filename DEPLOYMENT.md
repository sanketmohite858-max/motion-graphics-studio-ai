# Build 0.11 deployment

## Frontend
1. Back up the current repository.
2. Extract this ZIP and upload the contents of `mgs11/` to the GitHub repository root (not the ZIP file itself).
3. Deploy GitHub Pages.

## Backend
1. Deploy `server.js`, `app.js`, `index.html`, `styles.css`, `package.json` and `.env.example` to a Node.js host (Node 18+).
2. Configure `OPENAI_API_KEY` as a secret environment variable. Never put it in GitHub Pages or frontend JavaScript.
3. Optional: set `OPENAI_MODEL=gpt-6.2-astra` and `OPENAI_IMAGE_MODEL=gpt-image-2.6-flare`.
4. Set `ALLOWED_ORIGIN` to the exact GitHub Pages origin, for example `https://your-account.github.io` (no path).
5. Ensure the host allows writes to the `generated/` directory. Attach persistent disk/storage if generated images must survive restarts or redeployments.
6. Set the backend URL in the app's AI Service Connection panel and use Check Connection.

## Image generation
- Select a scene, edit the visual prompt, choose style, aspect ratio, quality and model, then click Generate scene image.
- Images API calls are billed according to your API account and selected model/quality. Confirm current pricing and model access in your OpenAI Platform account.
- A real API call is not possible until you configure your own key and model access.

## Smoke test
- `GET /api/health` should return build `0.11`.
- `POST /api/image` without a configured key should return HTTP 503 with `image_not_configured`.
