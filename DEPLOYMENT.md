# Build 0.28 deployment

## Preserve the working version
1. Download and keep a backup of the currently working Build 0.25 files.
2. Extract this ZIP and open the `mgs26` folder.
3. Upload the contents of `mgs25` to the existing repository root, replacing matching files only after the backup is safe.

## Frontend
- Publish the repository with GitHub Pages as before.
- GitHub Pages hosts the static interface only.
- In the app, set the separately hosted backend URL in Backend Settings.

## Backend
- Deploy `server.js` on a Node.js 18+ host with persistent writable storage.
- Install FFmpeg with libx264 support for rendering.
- Configure `OPENAI_API_KEY` and an account-accessible `OPENAI_MODEL` on the backend.
- Configure `RUNWAYML_API_SECRET` and `ELEVENLABS_API_KEY` only if using those providers.
- Set `ALLOWED_ORIGIN` to the published frontend origin if cross-origin access is required.
- Never commit `.env` or expose API keys in frontend files.

## Verify
- Open `/api/health` and confirm the service responds.
- Generate a short AI storyboard to verify the Responses API key and model access.
- Select different scenes and confirm the image/video prompts and production notes change per scene.
- Export the AI production pack JSON and inspect its scene entries.
- Run an actual MP4 render only after FFmpeg and persistent storage are available.

AI calls may incur charges. Review all narration and `[VERIFY]` markers before publishing.

Build 0.28 adds scene-aligned voice tracks to the final FFmpeg render. Upload audio assets to persistent backend render storage; enter UUID filenames in clip order.

Build 0.28: deploy the updated server.js and frontend files together. Test GET /api/health, GET /api/render/capabilities, then use Run production checks before final MP4 export.
