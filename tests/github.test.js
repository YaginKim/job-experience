import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectRepo, audioPath, extFromMime, utf8ToBase64 } from '../js/admin/github.js';

test('detectRepo reads owner/repo from a GitHub Pages address', () => {
  assert.deepEqual(detectRepo({ hostname: 'yaginkim.github.io', pathname: '/job-experience/' }), { owner: 'yaginkim', repo: 'job-experience' });
  assert.deepEqual(detectRepo({ hostname: 'yaginkim.github.io', pathname: '/job-experience/index.html' }), { owner: 'yaginkim', repo: 'job-experience' });
  assert.deepEqual(detectRepo({ hostname: 'yaginkim.github.io', pathname: '/' }), { owner: 'yaginkim', repo: 'yaginkim.github.io' });
  assert.equal(detectRepo({ hostname: 'localhost', pathname: '/' }), null);
});

test('audioPath builds a unique, safe path per line', () => {
  assert.equal(audioPath('cafe', 'd_i1', 'webm', 1700000000000), 'audio/cafe/d_i1-1700000000000.webm');
  assert.equal(audioPath('카페 1', 'd/1', 'mp3', 5), 'audio/job/d_1-5.mp3');
});

test('extFromMime maps recorder and upload types', () => {
  assert.equal(extFromMime('audio/webm;codecs=opus'), 'webm');
  assert.equal(extFromMime('audio/mp4'), 'm4a');
  assert.equal(extFromMime('audio/mpeg'), 'mp3');
  assert.equal(extFromMime('audio/x-wav'), 'wav');
  assert.equal(extFromMime('audio/ogg'), 'ogg');
  assert.equal(extFromMime('', 'voice.M4A'), 'm4a');
  assert.equal(extFromMime(''), 'webm');
});

test('utf8ToBase64 keeps Korean text intact', () => {
  const s = '{"name":"카페 ☕"}';
  assert.equal(Buffer.from(utf8ToBase64(s), 'base64').toString('utf8'), s);
});
