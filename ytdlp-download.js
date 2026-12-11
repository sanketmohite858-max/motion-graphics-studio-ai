'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');

const ALLOWED_HOSTS = new Set([
  'youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be',
  'vimeo.com', 'www.vimeo.com', 'player.vimeo.com',
  'dailymotion.com', 'www.dailymotion.com', 'dai.ly',
  'archive.org', 'www.archive.org', 'pexels.com', 'www.pexels.com',
  'pixabay.com', 'www.pixabay.com'
]);
const FORMATS = new Set(['best', '1080p', '720p', '480p']);
const MAX_BYTES = 500 * 1024 * 1024;
const MAX_ACTIVE = 2;
const START_LIMIT = 3;
const WINDOW_MS = 10 * 60 * 1000;
const jobs = new Map();
const starts = new Map();

function validateVideoUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return null;
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname.toLowerCase())) return null;
  if (url.username || url.password) return null;
  return url;
}

function formatSelector(format) {
  if (format === '1080p') return 'bestvideo[height<=1080]+bestaudio/best[height<=1080]';
  if (format === '720p') return 'bestvideo[height<=720]+bestaudio/best[height<=720]';
  if (format === '480p') return 'bestvideo[height<=480]+bestaudio/best[height<=480]';
  return 'bestvideo+bestaudio/best';
}

function safeName(name) {
  return path.basename(String(name || 'video')).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'video';
}

function createYtDlpHandler({ renderAssetDir, generatedDir, executable = process.env.YT_DLP_PATH || 'yt-dlp' } = {}) {
  if (!renderAssetDir || !generatedDir) throw new TypeError('renderAssetDir and generatedDir are required');
  fs.mkdirSync(renderAssetDir, { recursive: true });
  const tempDir = path.join(generatedDir, 'ytdlp-temp');
  fs.mkdirSync(tempDir, { recursive: true });

  function json(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(JSON.stringify(body));
  }
  function getIp(req) { return req.socket?.remoteAddress || 'unknown'; }
  function canStart(ip) {
    const now = Date.now();
    const entry = starts.get(ip) || { times: [] };
    entry.times = entry.times.filter(t => now - t < WINDOW_MS);
    if (entry.times.length >= START_LIMIT) { starts.set(ip, entry); return false; }
    entry.times.push(now); starts.set(ip, entry); return true;
  }
  function readBody(req) {
    return new Promise((resolve, reject) => {
      let data = '';
      req.on('data', chunk => { data += chunk; if (Buffer.byteLength(data) > 8192) { reject(Object.assign(new Error('Request body too large.'), { status: 413 })); req.destroy(); } });
      req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { reject(Object.assign(new Error('Invalid JSON.'), { status: 400 })); } });
      req.on('error', reject);
    });
  }
  function publicJob(job) {
    return { id: job.id, status: job.status, progress: job.progress, message: job.message, error: job.error || null,
      filename: job.filename || null, originalName: job.originalName || null, contentType: job.contentType || null,
      size: job.size || null, assetUrl: job.filename ? '/api/render/assets/' + encodeURIComponent(job.filename) : null };
  }
  function run(job, url, format) {
    const output = path.join(tempDir, job.id + '.%(ext)s');
    const args = [
      '--no-playlist', '--no-warnings', '--newline', '--no-part', '--max-filesize', String(MAX_BYTES),
      '-f', formatSelector(format), '--merge-output-format', 'mp4',
      '--print', 'after_move:filepath', '-o', output, url
    ];
    const child = spawn(executable, args, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    job.child = child;
    let stdout = '', stderr = '';
    child.stdout.on('data', chunk => {
      stdout += chunk.toString();
      const match = stdout.match(/(\d{1,3}(?:\.\d+)?)%/g);
      if (match) job.progress = Math.max(job.progress, Math.min(99, Number(match[match.length - 1].replace('%', '')) || 0));
      const lines = stdout.split(/\r?\n/).filter(Boolean);
      const fileLine = lines.find(line => line.startsWith(tempDir + path.sep));
      if (fileLine) job.outputPath = fileLine.trim();
    });
    child.stderr.on('data', chunk => { stderr = (stderr + chunk.toString()).slice(-5000); });
    child.on('error', err => finishFailure(job, err.message));
    child.on('close', code => {
      if (job.status === 'cancelled') return cleanup(job);
      if (code !== 0) return finishFailure(job, stderr.trim() || `yt-dlp exited with code ${code}`);
      const candidates = fs.readdirSync(tempDir).filter(name => name.startsWith(job.id + '.') && !name.endsWith('.part'));
      const source = job.outputPath && fs.existsSync(job.outputPath) ? job.outputPath : (candidates.length ? path.join(tempDir, candidates[0]) : null);
      if (!source || !fs.existsSync(source)) return finishFailure(job, 'Downloaded file was not found.');
      const size = fs.statSync(source).size;
      if (!size || size > MAX_BYTES) return finishFailure(job, 'Downloaded file exceeds the 500 MB limit or is empty.');
      const ext = path.extname(source).toLowerCase();
      const allowed = new Set(['.mp4', '.webm', '.mov', '.mkv', '.mp3', '.m4a', '.wav']);
      if (!allowed.has(ext)) return finishFailure(job, 'Unsupported downloaded media format.');
      const filename = crypto.randomUUID() + ext;
      const destination = path.join(renderAssetDir, filename);
      fs.renameSync(source, destination);
      job.filename = filename; job.originalName = safeName(path.basename(source)); job.size = size;
      job.contentType = ({ '.mp4':'video/mp4', '.webm':'video/webm', '.mov':'video/quicktime', '.mkv':'video/x-matroska', '.mp3':'audio/mpeg', '.m4a':'audio/mp4', '.wav':'audio/wav' })[ext];
      job.status = 'completed'; job.progress = 100; job.message = 'Imported into Render Assets.';
      cleanup(job);
    });
  }
  function cleanup(job) {
    try { for (const name of fs.readdirSync(tempDir)) if (name.startsWith(job.id + '.')) fs.rmSync(path.join(tempDir, name), { force: true }); } catch {}
    job.child = null;
  }
  function finishFailure(job, message) { job.status = 'failed'; job.error = String(message).slice(0, 500); job.message = 'Download failed.'; cleanup(job); }

  return async function handleYtDlp(req, res, url) {
    const pathname = url.pathname;
    if (!pathname.startsWith('/api/media/download')) return false;
    if (req.method === 'GET' && pathname === '/api/media/download/capabilities') {
      const { execFile } = require('node:child_process');
      execFile(executable, ['--version'], { timeout: 5000 }, (err, stdout) => json(res, 200, { available: !err, version: err ? null : stdout.trim(), formats: [...FORMATS] }));
      return true;
    }
    if (req.method === 'POST' && pathname === '/api/media/download') {
      let body;
      try { body = await readBody(req); } catch (err) { json(res, err.status || 400, { message: err.message }); return true; }
      const parsed = validateVideoUrl(body.url);
      if (!parsed) { json(res, 400, { message: 'Use a valid HTTPS URL from a supported video host.' }); return true; }
      if (body.authorized !== true) { json(res, 400, { message: 'Confirm that you own or have permission to download this video.' }); return true; }
      const format = FORMATS.has(body.format) ? body.format : 'best';
      const active = [...jobs.values()].filter(j => j.status === 'queued' || j.status === 'downloading').length;
      if (active >= MAX_ACTIVE) { json(res, 429, { message: 'Two downloads are already active. Try again later.' }); return true; }
      if (!canStart(getIp(req))) { json(res, 429, { message: 'Download start limit reached. Try again in 10 minutes.' }); return true; }
      const job = { id: crypto.randomUUID(), status: 'downloading', progress: 0, message: 'Download started.' };
      jobs.set(job.id, job); run(job, parsed.toString(), format); json(res, 202, { job: publicJob(job) }); return true;
    }
    const match = pathname.match(/^\/api\/media\/download\/([a-f0-9-]{36})$/i);
    if (req.method === 'GET' && match) {
      const job = jobs.get(match[1]);
      if (!job) { json(res, 404, { message: 'Download job not found.' }); return true; }
      json(res, 200, { job: publicJob(job) }); return true;
    }
    if (req.method === 'DELETE' && match) {
      const job = jobs.get(match[1]);
      if (!job) { json(res, 404, { message: 'Download job not found.' }); return true; }
      if (job.child) { job.status = 'cancelled'; job.message = 'Download cancelled.'; job.child.kill('SIGTERM'); }
      json(res, 200, { job: publicJob(job) }); return true;
    }
    json(res, 405, { message: 'Method not allowed.' }); return true;
  };
}

module.exports = { createYtDlpHandler, validateVideoUrl, formatSelector, ALLOWED_HOSTS, MAX_BYTES };
