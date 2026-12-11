'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');

const MAX_BYTES = 500 * 1024 * 1024;
const MAX_ACTIVE = 2;
const SUPPORTED_HOSTS = [
  'youtube.com', 'youtu.be', 'vimeo.com', 'dailymotion.com',
  'archive.org', 'pexels.com', 'pixabay.com'
];
const FORMATS = {
  best: 'best[ext=mp4]/best',
  '1080p': 'bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best',
  '720p': 'bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best',
  '480p': 'bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[height<=480][ext=mp4]/best'
};

const jobs = new Map();
const rateLimits = new Map();

function validateVideoUrl(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 2048) {
    return { ok: false, message: 'Enter a valid video URL (maximum 2048 characters).' };
  }
  try {
    const url = new URL(value.trim());
    const hostname = url.hostname.toLowerCase().replace(/\.$/, '');
    if (url.protocol !== 'https:' || url.username || url.password || url.port) {
      return { ok: false, message: 'Only public HTTPS video URLs are accepted.' };
    }
    if (!SUPPORTED_HOSTS.some(host => hostname === host || hostname.endsWith('.' + host))) {
      return { ok: false, message: 'This video host is not supported.' };
    }
    return { ok: true, url: url.toString(), hostname };
  } catch {
    return { ok: false, message: 'The video URL is not valid.' };
  }
}

function parseProgress(line) {
  const match = String(line || '').match(/(\d{1,3}(?:\.\d+)?)%/);
  return match ? Math.max(0, Math.min(99, Number(match[1]))) : null;
}

function json(res, status, data, headers) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...(headers || {})
  });
  res.end(JSON.stringify(data));
  return true;
}

function requestIp(req) {
  return req.socket && req.socket.remoteAddress || 'unknown';
}

function allowRequest(ip) {
  const now = Date.now();
  const item = rateLimits.get(ip) || { start: now, count: 0 };
  if (now - item.start > 10 * 60 * 1000) {
    item.start = now;
    item.count = 0;
  }
  item.count += 1;
  rateLimits.set(ip, item);
  return item.count <= 3;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let bytes = 0;
    req.on('data', chunk => {
      bytes += chunk.length;
      if (bytes > 8192) {
        reject(Object.assign(new Error('Request body is too large.'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      body += chunk.toString('utf8');
    });
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); }
      catch { reject(Object.assign(new Error('Invalid JSON body.'), { statusCode: 400 })); }
    });
    req.on('error', reject);
  });
}

function checkBinary(binary) {
  return new Promise(resolve => {
    let child;
    try {
      child = spawn(binary, ['--version'], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
    } catch {
      resolve(null);
      return;
    }
    let version = '';
    child.stdout.on('data', chunk => { version += chunk.toString(); });
    child.on('error', () => resolve(null));
    child.on('close', code => resolve(code === 0 ? version.trim().slice(0, 100) : null));
  });
}

function publicJob(job) {
  return {
    id: job.id,
    status: job.status,
    progress: job.progress,
    message: job.message,
    filename: job.filename || null,
    originalName: job.originalName || null,
    size: job.size || null,
    contentType: job.contentType || null,
    assetUrl: job.assetUrl || null,
    error: job.error || null
  };
}

function createYtDlpHandler({ renderAssetDir, generatedDir }) {
  const binary = process.env.YT_DLP_PATH || 'yt-dlp';
  const tempRoot = path.join(generatedDir, 'yt-dlp-tmp');

  async function execute(job, sourceUrl, format) {
    const jobDir = path.join(tempRoot, job.id);
    await fs.promises.mkdir(jobDir, { recursive: true });
    const args = [
      '--ignore-config', '--no-playlist', '--no-warnings', '--no-call-home',
      '--newline', '--restrict-filenames', '--socket-timeout', '20',
      '--retries', '2', '--fragment-retries', '2',
      '--max-filesize', String(MAX_BYTES),
      '--format', format, '--merge-output-format', 'mp4',
      '--output', path.join(jobDir, '%(id)s.%(ext)s'),
      '--print', 'after_move:filepath', sourceUrl
    ];

    job.status = 'downloading';
    job.message = 'Downloading authorized video…';

    await new Promise((resolve, reject) => {
      let stdout = '';
      let stderr = '';
      let settled = false;
      const finish = error => {
        if (settled) return;
        settled = true;
        job.process = null;
        error ? reject(error) : resolve();
      };

      let child;
      try {
        child = spawn(binary, args, {
          cwd: jobDir,
          stdio: ['ignore', 'pipe', 'pipe'],
          windowsHide: true
        });
      } catch (error) {
        finish(error);
        return;
      }
      job.process = child;

      const consume = chunk => {
        for (const line of chunk.toString().split(/\r?\n/)) {
          const pct = parseProgress(line);
          if (pct !== null) {
            job.progress = Math.max(job.progress, pct);
            job.message = 'Downloading… ' + Math.round(job.progress) + '%';
          }
        }
      };

      child.stdout.on('data', chunk => {
        stdout = (stdout + chunk.toString()).slice(-10000);
        consume(chunk);
      });
      child.stderr.on('data', chunk => {
        stderr = (stderr + chunk.toString()).slice(-3000);
        consume(chunk);
      });
      child.on('error', finish);
      child.on('close', code => {
        if (job.cancelled) return finish(new Error('Download cancelled.'));
        if (code !== 0) return finish(new Error(stderr.trim().slice(-1000) || 'yt-dlp failed.'));
        job.outputPath = stdout.split(/\r?\n/).map(x => x.trim()).filter(x => path.isAbsolute(x)).pop();
        finish();
      });
    });

    if (!job.outputPath) {
      const names = await fs.promises.readdir(jobDir);
      const found = names.find(name => /\.(mp4|webm|mov)$/i.test(name));
      if (found) job.outputPath = path.join(jobDir, found);
    }
    if (!job.outputPath) throw new Error('No video file was produced.');

    const resolved = path.resolve(job.outputPath);
    const relative = path.relative(path.resolve(jobDir), resolved);
    if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
      throw new Error('Downloaded file failed the storage safety check.');
    }

    const extension = path.extname(resolved).toLowerCase();
    const contentTypes = {
      '.mp4': 'video/mp4',
      '.webm': 'video/webm',
      '.mov': 'video/quicktime'
    };
    if (!contentTypes[extension]) throw new Error('Unsupported video output format.');

    const stat = await fs.promises.stat(resolved);
    if (!stat.isFile() || stat.size < 1 || stat.size > MAX_BYTES) {
      throw new Error('Downloaded video is empty or exceeds 500 MB.');
    }

    const filename = crypto.randomUUID() + extension;
    await fs.promises.rename(resolved, path.join(renderAssetDir, filename));
    await fs.promises.rm(jobDir, { recursive: true, force: true });

    job.status = 'completed';
    job.progress = 100;
    job.filename = filename;
    job.originalName = path.basename(resolved).slice(0, 120);
    job.size = stat.size;
    job.contentType = contentTypes[extension];
    job.assetUrl = '/generated/render-assets/' + filename;
    job.message = 'Downloaded and imported into Studio Render Assets.';
  }

  return async function handleYtDlp(req, res, url, headers) {
    const pathname = url.pathname;

    if (pathname === '/api/media/download/capabilities' && req.method === 'GET') {
      const version = await checkBinary(binary);
      return json(res, 200, {
        ok: true,
        available: Boolean(version),
        version,
        formats: Object.keys(FORMATS),
        maxFileSizeBytes: MAX_BYTES,
        supportedHosts: SUPPORTED_HOSTS
      }, headers);
    }

    if (pathname === '/api/media/download' && req.method === 'POST') {
      const ip = requestIp(req);
      if (!allowRequest(ip)) {
        return json(res, 429, { message: 'Maximum 3 download requests per 10 minutes.' }, headers);
      }
      if ([...jobs.values()].filter(j => ['queued', 'downloading'].includes(j.status)).length >= MAX_ACTIVE) {
        return json(res, 429, { message: 'Two downloads are already active. Try again shortly.' }, headers);
      }

      let body;
      try { body = await readJson(req); }
      catch (error) { return json(res, error.statusCode || 400, { message: error.message }, headers); }

      if (body.authorized !== true) {
        return json(res, 400, { message: 'Confirm that you own this video or have permission to download it.' }, headers);
      }
      const checked = validateVideoUrl(body.url);
      if (!checked.ok) return json(res, 400, { message: checked.message }, headers);

      const format = FORMATS[body.format || 'best'];
      if (!format) return json(res, 400, { message: 'Choose a supported format preset.' }, headers);

      const version = await checkBinary(binary);
      if (!version) {
        return json(res, 503, { message: 'yt-dlp is not installed or executable on the backend.' }, headers);
      }

      const job = {
        id: crypto.randomUUID(),
        owner: ip,
        status: 'queued',
        progress: 0,
        message: 'Download queued…',
        process: null,
        cancelled: false
      };
      jobs.set(job.id, job);

      execute(job, checked.url, format).catch(async error => {
        job.status = job.cancelled ? 'cancelled' : 'failed';
        job.error = String(error.message || 'Download failed.').replace(/[\u0000-\u001f]/g, ' ').slice(0, 1000);
        job.message = job.status;
        await fs.promises.rm(path.join(tempRoot, job.id), { recursive: true, force: true }).catch(() => {});
      });

      return json(res, 202, { ok: true, job: publicJob(job) }, headers);
    }

    const match = pathname.match(/^\/api\/media\/download\/([0-9a-f-]{36})$/i);
    if (match && (req.method === 'GET' || req.method === 'DELETE')) {
      const job = jobs.get(match[1]);
      if (!job || job.owner !== requestIp(req)) {
        return json(res, 404, { message: 'Download job not found.' }, headers);
      }
      if (req.method === 'DELETE') {
        job.cancelled = true;
        if (job.process) job.process.kill('SIGTERM');
        job.status = 'cancelled';
        job.message = 'Download cancelled.';
      }
      return json(res, 200, { ok: true, job: publicJob(job) }, headers);
    }

    return false;
  };
}

module.exports = { createYtDlpHandler, validateVideoUrl, parseProgress };
