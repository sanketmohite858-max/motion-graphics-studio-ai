'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateVideoUrl, parseProgress } = require('../lib/ytdlp-download');

test('accepts supported HTTPS video hosts', () => {
  assert.equal(validateVideoUrl('https://youtu.be/abc').ok, true);
  assert.equal(validateVideoUrl('https://vimeo.com/123').ok, true);
});

test('rejects HTTP, credentials, ports and unsupported hosts', () => {
  assert.equal(validateVideoUrl('http://youtube.com/watch?v=x').ok, false);
  assert.equal(validateVideoUrl('https://user:pass@vimeo.com/123').ok, false);
  assert.equal(validateVideoUrl('https://vimeo.com:8443/123').ok, false);
  assert.equal(validateVideoUrl('https://example.com/video.mp4').ok, false);
});

test('rejects invalid and oversized URL strings', () => {
  assert.equal(validateVideoUrl('not a url').ok, false);
  assert.equal(validateVideoUrl('x'.repeat(2049)).ok, false);
});

test('parses download progress and clamps completion until file import', () => {
  assert.equal(parseProgress('[download] 42.5% of 12MiB'), 42.5);
  assert.equal(parseProgress('[download] 100% of 12MiB'), 99);
  assert.equal(parseProgress('waiting'), null);
});
