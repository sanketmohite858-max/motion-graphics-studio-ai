MOTION GRAPHICS STUDIO AI — PHASE 1 PATCH BUNDLE

This bundle adds authorized yt-dlp video download/import support.

IMPORTANT:
1. Do not overwrite your current main branch.
2. Work on feature/phase-1-ytdlp-download.
3. Copy the files/folders from this bundle into the repository root.
4. Merge the small integration snippets below into existing files (do not replace entire files).

SERVER.JS:
- Add near the other require() declarations:
  const { createYtDlpHandler } = require('./lib/ytdlp-download');
- Immediately after RENDER_ASSET_DIR is created:
  const handleYtDlp = createYtDlpHandler({ renderAssetDir: RENDER_ASSET_DIR, generatedDir: GENERATED_DIR });
- In the existing request router, before the 404 fallback:
  if (url.pathname.startsWith('/api/media/download')) {
    const handled = await handleYtDlp(req, res, url, headers);
    if (handled) return;
  }

INDEX.HTML:
- Add the panel in the Studio dashboard, ideally near the existing backend/media panels:
  <section class="panel" id="ytDlpStudio">
    <div class="heading"><div><div class="eyebrow">PHASE 1 · AUTHORIZED MEDIA IMPORT</div><h2>Video downloader · yt-dlp</h2></div><span class="status" id="ytDlpStatus">CHECKING</span></div>
    <p>Download only videos you own or have permission to use. Completed files import into existing Render Assets storage.</p>
    <label for="ytDlpUrl">Video URL</label><input id="ytDlpUrl" type="url" maxlength="2048" placeholder="https://…">
    <label for="ytDlpFormat">Quality / format</label>
    <select id="ytDlpFormat"><option value="best">Best available</option><option value="1080p">Up to 1080p</option><option value="720p">Up to 720p</option><option value="480p">Up to 480p</option></select>
    <label class="checkline"><input id="ytDlpAuthorized" type="checkbox"> I own this video or have explicit permission to download it and comply with platform terms.</label>
    <div class="buttons"><button class="primary" id="ytDlpStart" type="button">Download and import video</button></div>
    <progress id="ytDlpProgress" max="100" value="0" style="width:100%;height:12px"></progress>
    <div class="feedback" id="ytDlpInfo">Checking yt-dlp availability…</div>
  </section>
- Add before </body>:
  <script src="./ytdlp-studio.js"></script>

PACKAGE.JSON:
- Add or merge this script into the existing "scripts" object:
  "test": "node --test"

STYLES.CSS (optional):
  #ytDlpProgress { width:100%; accent-color:var(--gold); }

RENDER:
- Install yt-dlp in the Render Build Command if Python/pip are available, e.g.:
  pip install yt-dlp && npm install
- Ensure FFmpeg is installed for format merging.
- Configure a persistent disk for generated/ if files must survive redeploys.
- Do not put YT_DLP_PATH or any secret in frontend code.

TEST:
  node --check server.js
  node --check ytdlp-studio.js
  node --check lib/ytdlp-download.js
  node --test

This bundle does not modify or deploy your live Render service by itself.
