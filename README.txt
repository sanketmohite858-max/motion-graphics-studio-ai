MOTION GRAPHICS STUDIO AI — BUILD 0.13
Phase 4: Audio Studio

WHAT'S INCLUDED
- Retains the Build 0.12 Studio interface, scene editor, GSAP/SVG motion preview, scene transitions, AI storyboard, AI image and Runway video workflows.
- ElevenLabs scene-by-scene text-to-speech. The user supplies a valid ElevenLabs Voice ID; the app does not assume a particular Marathi voice ID.
- Generated MP3 files are saved by the backend under generated/audio/ and attached to the selected scene.
- OpenAI Whisper file transcription for uploaded audio, including segment timestamps.
- SRT subtitle download using Whisper segment timing.
- Local background-music and sound-effect preview with independent volume controls.
- Audio narration, generated audio URL, transcript and Whisper segments are included in Project JSON.

REQUIREMENTS
- Node.js 18 or newer.
- OPENAI_API_KEY for AI storyboard, image generation and Whisper transcription.
- ELEVENLABS_API_KEY for text-to-speech.
- RUNWAYML_API_SECRET for the existing AI video generation feature.
- The separately hosted backend must have persistent writable storage for generated/ and enough disk space.

SETUP
1. Extract this ZIP.
2. Deploy the frontend files to GitHub Pages as before.
3. Deploy server.js, app.js, styles.css, package.json and generated/ to your Node.js backend host (or deploy the complete folder).
4. Set environment variables on the backend host. Never put provider keys in GitHub Pages or frontend JavaScript.
5. Set ALLOWED_ORIGIN to the exact GitHub Pages origin.
6. Save the backend URL in the app and use Check connection.
7. In ElevenLabs, choose a Marathi-capable voice and paste its Voice ID into the Audio Studio. Voice availability and Marathi quality depend on the selected voice/model and account access.

AUDIO STUDIO NOTES
- ElevenLabs TTS creates one MP3 for the selected scene narration. It is a paid provider service and may consume account credits.
- Whisper uses the whisper-1 model with verbose segment timestamps for SRT generation. OpenAI has announced that whisper-1 is scheduled to shut down on 26 February 2027; migrate the subtitle workflow before that date.
- Sound-effect and background-music uploads are currently local browser previews only. They are not yet mixed into an exported video.
- SRT timestamps are based on Whisper's returned segments. Review Marathi spelling and timing before publishing.
- Final audio mixing, scene-aligned audio timeline and rendered MP4 are Phase 5 (FFmpeg), not included in this build.

RUN BACKEND LOCALLY
  npm start

Open http://localhost:8787

SECURITY
- Keep OPENAI_API_KEY, ELEVENLABS_API_KEY and RUNWAYML_API_SECRET only in backend environment variables.
- Do not commit .env or real secrets.
- Keep ALLOWED_ORIGIN restricted to your exact frontend origin.
