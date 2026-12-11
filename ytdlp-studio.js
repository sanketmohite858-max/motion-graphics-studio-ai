(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const backend = () => (localStorage.getItem('mgsai_backend_url_v012') || '').trim().replace(/\/$/, '');
  const info = $('ytDlpInfo');
  const start = $('ytDlpStart');
  if (!info || !start) return;

  async function api(path, options) {
    const response = await fetch(backend() + path, options || {});
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || ('HTTP ' + response.status));
    return data;
  }

  async function poll(jobId) {
    const data = await api('/api/media/download/' + encodeURIComponent(jobId));
    const job = data.job;
    $('ytDlpStatus').textContent = String(job.status).toUpperCase();
    $('ytDlpProgress').value = Number(job.progress) || 0;
    info.textContent = job.message || 'Checking download…';

    if (job.status === 'completed') {
      const sequence = $('renderSequenceNames');
      if (sequence && job.filename) {
        const names = sequence.value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
        if (!names.includes(job.filename)) names.push(job.filename);
        sequence.value = names.join('\n');
      }
      window.mgsRenderAssets = window.mgsRenderAssets || [];
      if (job.filename && !window.mgsRenderAssets.some(x => x.filename === job.filename)) {
        window.mgsRenderAssets.push({
          name: job.originalName || job.filename,
          filename: job.filename,
          url: backend() + job.assetUrl,
          type: job.contentType,
          size: job.size,
          source: 'yt-dlp'
        });
      }
      info.textContent = '✓ Imported into existing Render Assets: ' + job.filename;
      start.disabled = false;
      start.textContent = 'Download and import video';
      return;
    }

    if (job.status === 'failed' || job.status === 'cancelled') {
      info.textContent = 'Download ' + job.status + ': ' + (job.error || job.message);
      start.disabled = false;
      start.textContent = 'Download and import video';
      return;
    }

    window.setTimeout(() => poll(jobId).catch(error => {
      info.textContent = 'Progress check failed: ' + error.message;
      start.disabled = false;
      start.textContent = 'Download and import video';
    }), 1500);
  }

  async function checkCapabilities() {
    try {
      const result = await api('/api/media/download/capabilities');
      $('ytDlpStatus').textContent = result.available ? 'YT-DLP READY' : 'YT-DLP NOT INSTALLED';
      info.textContent = result.available
        ? 'yt-dlp ' + result.version + ' · ' + result.formats.join(', ')
        : 'Backend connected. Install yt-dlp on Render before downloading.';
    } catch (error) {
      $('ytDlpStatus').textContent = 'BACKEND OFFLINE';
      info.textContent = 'Backend connection failed: ' + error.message;
    }
  }

  start.addEventListener('click', async () => {
    const videoUrl = $('ytDlpUrl').value.trim();
    if (!videoUrl) { info.textContent = 'Paste a video URL first.'; return; }
    if (!$('ytDlpAuthorized').checked) {
      info.textContent = 'Confirm that you own or have permission to download this video.';
      return;
    }

    start.disabled = true;
    start.textContent = 'Starting…';
    $('ytDlpProgress').value = 0;
    try {
      const result = await api('/api/media/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: videoUrl,
          format: $('ytDlpFormat').value,
          authorized: true
        })
      });
      start.textContent = 'Downloading…';
      await poll(result.job.id);
    } catch (error) {
      info.textContent = 'Could not start download: ' + error.message;
      start.disabled = false;
      start.textContent = 'Download and import video';
    }
  });

  checkCapabilities();
})();
