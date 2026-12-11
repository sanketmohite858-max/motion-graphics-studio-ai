MOTION GRAPHICS STUDIO AI — BUILD 0.28
=====================================

Build 0.28 continues from Build 0.26 and adds scene-aligned voice synchronization to final MP4 rendering.

NEW IN BUILD 0.28
-----------------
- AI storyboard now requests a complete scene production brief.
- Each scene can include a dedicated image-generation prompt and video-generation prompt.
- Each scene can include camera direction, lighting direction and sound-design notes.
- Selecting a scene sends its generated image/video prompts into the existing AI Image and AI Video panels.
- Export AI production pack downloads a JSON file with scene narration, visual directions, image/video prompts, camera, lighting, sound notes and motion settings.
- Existing editing, motion previews, media tools, audio tools and FFmpeg render pipeline are retained.

AI REQUIREMENTS
---------------
- Set OPENAI_API_KEY on the backend server. Never put API keys in GitHub Pages or browser JavaScript.
- Set OPENAI_MODEL to a model available to your API account.
- AI storyboard, image generation and transcription require a configured backend.
- Runway video generation and ElevenLabs speech require their own server-side API keys.
- API usage may incur provider charges. Review generated factual claims and any [VERIFY] notes before publishing.

RUN
---
- Node.js 18 or newer.
- FFmpeg with libx264 for MP4 rendering.
- Run npm install if your hosting environment requires dependencies, then npm start.
- Open /api/health and /api/render/capabilities to check backend readiness.
- GitHub Pages serves the frontend only; it cannot run Node.js or FFmpeg. Deploy the backend separately and set its URL in the app's backend settings.

PRODUCTION WORKFLOW
-------------------
1. Enter project topic and source material / factual brief.
2. Choose language, duration and scene count.
3. Generate with AI. The backend returns the structured storyboard and scene production directions.
4. Review and edit narration and visual prompts scene by scene.
5. Generate scene images or videos using the existing production panels.
6. Export AI production pack to retain all scene instructions as JSON.
7. Continue through the existing audio, subtitle and final MP4 rendering workflow.

IMPORTANT LIMITATIONS
---------------------
- AI-generated content is a draft; verify all factual details before publication.
- If the brief does not provide a fact, the AI is instructed to mark it [VERIFY] or avoid asserting it.
- External AI provider calls are not guaranteed until valid keys, model access, billing and backend deployment are configured.
- The production pack is a structured JSON handoff, not a fully automated batch image/video generation queue.
- Browser preview and final FFmpeg MP4 rendering are separate stages.

Build 0.28: per-scene voice synchronization. Add one uploaded voice filename per sequence clip, with matching optional local offsets and volume values. The backend positions each voice at the clip start in the final timeline, including transition overlap, then mixes it with global BGM/SFX/voice tracks.

Build 0.28 adds /api/production/preflight and a UI preflight check for uploaded clips, audio tracks, SRT files, sequence duration and FFmpeg availability. Deploy the updated server.js to the Node backend; GitHub Pages alone cannot run the backend.
