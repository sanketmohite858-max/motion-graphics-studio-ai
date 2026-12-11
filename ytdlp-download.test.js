'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateVideoUrl, formatSelector, MAX_BYTES } = require('../lib/ytdlp-download');

test('accepts supported HTTPS video URLs', () => {
  assert.equal(validateVideoUrl('https://youtu.be/abc123').hostname, 'youtu.be');
  assert.equal(validateVideoUrl('https://www.youtube.com/watch?v=abc').hostname, 'www.youtube.com');
});

test('rejects unsupported hosts, HTTP and credentials', () => {
  assert.equal(validateVideoUrl('http://youtube.com/watch?v=x'), null);
  assert.equal(validateVideoUrl('https://evil.example/video'), null);
  assert.equal(validateVideoUrl('https://user:pass@youtube.com/watch?v=x'), null);
  assert.equal(validateVideoUrl('not a url'), null);
});

test('maps quality choices to bounded selectors', () => {
  assert.match(formatSelector('1080p'), /1080/);
  assert.match(formatSelector('720p'), /720/);
  assert.match(formatSelector('480p'), /480/);
  assert.match(formatSelector('best'), /bestvideo/);
});

test('enforces a 500 MB download cap', () => {
  assert.equal(MAX_BYTES, 500 * 1024 * 1024);
});
