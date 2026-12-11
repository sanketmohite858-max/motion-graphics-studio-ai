# Build 0.13 deployment — Phase 4 Audio Studio

## 1. Frontend
Upload the extracted frontend files (`index.html`, `styles.css`, `app.js`) to the GitHub Pages repository root. Keep a backup of Build 0.12 first.

## 2. Backend
Deploy the updated `server.js`, `package.json`, and `generated/` folder to the existing Node.js backend host. Use Node.js 18+. Run `npm start`.

The backend host must provide persistent writable disk storage for `generated/audio/`, `generated/videos/`, and generated images. If the host uses ephemeral storage, configure a persistent volume or object storage before relying on generated media URLs.

## 3. Environment variables
Set these in the backend hosting dashboard, not in GitHub:

```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-6.2-astra
OPENAI_IMAGE_MODEL=gpt-image-2.6-flare
ELEVENLABS_API_KEY=your_elevenlabs_api_key
RUNWAYML_API_SECRET=your_runway_api_secret
RUNWAY_VIDEO_MODEL=seedance2_5
HOST=0.0.0.0
PORT=8787
ALLOWED_ORIGIN=https://YOUR-USERNAME.github.io
```

Set only the keys for services you actually use. Never paste provider API keys into the browser or commit them to GitHub.

## 4. Connect the app
1. Open the GitHub Pages app.
2. In AI service connection, enter the Node backend HTTPS URL.
3. Save backend URL and click Check connection.
4. In Audio Studio, choose a Marathi-capable voice in your ElevenLabs account (Rashmi, if available) and paste its Voice ID. The app intentionally does not guess a voice ID.
5. Generate narration for a selected scene or upload an audio recording to transcribe it.

## 5. Audio endpoint behavior
- `POST /api/audio/tts`: JSON `{ "text": "...", "voiceId": "...", "modelId": "eleven_multilingual_v2" }`; returns an MP3 URL stored under `/generated/audio/`.
- `POST /api/audio/transcribe`: multipart upload with field name `file`, max 25 MB; returns Whisper transcript and timestamped segments.
- Provider keys remain server-side.

## 6. Important limitations
- Whisper `whisper-1` currently provides timestamped segments for SRT export. OpenAI has announced its shutdown for 26 February 2027; plan migration before then.
- BGM and SFX are browser-local previews with independent volume controls. They are not yet mixed with voice-over.
- Final audio mix, timeline synchronization and MP4 rendering are Phase 5 and are not included in Build 0.13.
- Provider usage can incur charges. Check provider account access, voice permissions, rate limits and credits.
