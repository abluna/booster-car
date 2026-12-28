import { test } from 'node:test';
import assert from 'node:assert/strict';
import base from '../game/config.json' with { type: 'json' };
import { trackConfig, trackInfo, TRACKS } from '../game/tracks.js';
import { lapLength } from '../game/track.js';

test('switching leaves the original config byte-for-byte intact', () => {
  const original = JSON.stringify(base);
  const long = trackConfig(base, 'long');
  assert.equal(long.track.radius, 86);
  assert.ok(Math.abs(lapLength(long.track) - 1150) < 5);
  assert.equal(long.track.width, 14);
  assert.equal(long.track.crossingZ, base.track.crossingZ);
  assert.deepEqual(long.start, base.start);
  assert.equal(long.render.gateHeight, base.render.gateHeight);
  for (const key of ['forestSize', 'treeClusters', 'shadowExtent']) assert.ok(long.render[key] > base.render[key]);
  for (const name of [null, 'original', 'unknown']) {
    assert.equal(JSON.stringify(trackConfig(base, name)), original);
    assert.deepEqual(trackInfo(name), trackInfo());
  }
});

test('track 1 is the original figure-eight with nothing on the road', () => {
  const clear = trackConfig(base, 'clear');
  assert.deepEqual(clear.track, { ...base.track, walls: [], hazards: [] });
  assert.ok(base.track.walls.length && base.track.hazards.length, 'the original keeps its own');
  assert.deepEqual(TRACKS.map((t) => [t.number, t.name]), [[1, 'clear'], [2, null], [3, 'long']]);
  const keys = TRACKS.flatMap((t) => [trackInfo(t.name).driverKey, trackInfo(t.name).bestKey]);
  assert.equal(new Set(keys).size, 6);
});

test('each page shows its track; the game switches between them and links keep it', async () => {
  const queries = ['?track=clear', '', '?track=long'];
  try {
    for (const [page, other] of [['index.html', 'train.html'], ['train.html', 'index.html']]) {
      for (const [i, query] of queries.entries()) {
        globalThis.location = new URL('http://localhost/game/' + page + query);
        const link = new URL(other, location);
        const elements = { track: {}, 'other-page': link };
        if (page === 'index.html') for (const n of [1, 2, 3]) elements['track-' + n] = {};
        globalThis.document = { getElementById: (id) => elements[id] ?? null };
        const { default: cfg, setupTrack, bestKey } = await import('../game/config.js?' + page + query);
        await setupTrack();
        assert.equal(cfg.track.radius, i === 2 ? 86 : 63);
        assert.equal(cfg.track.walls.length > 0, i > 0);
        assert.equal(bestKey, ['booster-car-best-clear-1', 'booster-car-best-eight-1', 'booster-car-best-long-1'][i]);
        assert.equal(elements.track.textContent, trackInfo(cfg.trackName).label);
        assert.equal(link.search, query);
        if (page !== 'index.html') continue;
        for (const [j, target] of queries.entries()) {
          assert.equal(elements['track-' + (j + 1)].disabled, i === j);
          location.search = query;
          elements['track-' + (j + 1)].onclick();
          assert.equal(location.search, target);
        }
      }
    }
  } finally {
    delete globalThis.location;
    delete globalThis.document;
  }
});
