# Build 0.10 deployment guide

## 1. Back up the working Build 0.9 repository
Keep a copy of the current working files before replacing anything.

## 2. Upload the frontend to GitHub Pages
1. Extract this ZIP.
2. Open the `mgs09` folder.
3. Upload its contents (not the folder itself) to the repository root.
4. Replace the matching project files and commit.
5. Wait for GitHub Pages to finish deploying.

## 3. Deploy the Node backend separately
GitHub Pages serves static files only; it cannot run `server.js`.
1. Deploy the same project folder to a Node.js hosting service that supports Node 18+.
2. Set the start command to `npm start`.
3. Configure these environment variables in the hosting dashboard:
   - `OPENAI_API_KEY` = your OpenAI API key (secret; server-side only)
   - `OPENAI_MODEL` = `gpt-6.2-astra` (or another model available to your API project)
   - `HOST` = `0.0.0.0` (default)
   - `PORT` = provided automatically by the host (the server reads it)
   - `ALLOWED_ORIGIN` = exact GitHub Pages origin, e.g. `https://YOUR-USERNAME.github.io`
4. Do not put the API key in `index.html`, `app.js`, GitHub repository files, or the browser.

## 4. Connect Android app to the backend
1. Open the deployed GitHub Pages app in Chrome.
2. Find **AI service connection**.
3. Enter the backend base URL (for example `https://your-service-host.example`, without `/api`).
4. Tap **Save backend URL**.
5. Tap **Check connection**. The status should show **AI READY** when the backend and API key are configured.

If the frontend and backend are served from the same origin, leave Backend URL blank. If they are on different domains, the backend's `ALLOWED_ORIGIN` must exactly match the GitHub Pages origin or the browser will block the request.

## 5. Test AI storyboard
1. Set the project title and creative brief.
2. Select language, target duration and scene count.
3. Tap **Generate with AI**.
4. Review every scene, especially factual/scientific narration, before publishing.
5. Use **Use local template** if the backend is unavailable.

## 6. Verify existing features
Check Dashboard, scene editor, uploaded media preview, motion styles, keyframes, SVG graphics, transitions, layer controls and Project JSON export.

## Security and limitations
- Backend limits requests to 5 AI generations per minute per IP and request body to 12 KB.
- Keep API usage and billing limits enabled in your API provider account.
- AI output is a draft, not fact-checked research.
- Build 0.10 implements AI text storyboard generation only. Image/video generation, ElevenLabs, Whisper, sound design and FFmpeg MP4 rendering remain future roadmap work.
- Uploaded media files are not uploaded to the backend and are not embedded in JSON exports.
