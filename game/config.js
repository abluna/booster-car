// Both pages and their drawing code use the same track for the whole visit.
import base from './config.json' with { type: 'json' };
import { trackConfig, trackInfo, TRACKS } from './tracks.js';
import { createProgress } from './progress.js';

const cfg = trackConfig(base, new URLSearchParams(globalThis.location?.search).get('track'));
const current = trackInfo(cfg.trackName);
export default cfg;
export const bestKey = current.bestKey;

export async function setupTrack() {
  document.getElementById('track').textContent = current.label;
  // Only the game has plain switches; the training page takes its driver along.
  for (const { number, query } of TRACKS) {
    const button = document.getElementById(`track-${number}`);
    if (!button) continue;
    button.disabled = number === current.number;
    button.onclick = () => { location.search = query; };
  }
  document.getElementById('other-page').search = current.query;

  // The long driver is optional until training is complete.
  let seed = null;
  if (cfg.trackName === 'long') {
    const file = await import('./long-driver.json', { with: { type: 'json' } }).catch(() => null);
    seed = file?.default;
  }
  return createProgress(() => localStorage, cfg, seed);
}

/** Start track `name`'s training again from this driver. False if it could not be saved. */
export const transferTo = (name, genome) =>
  createProgress(() => localStorage, trackConfig(base, name)).transfer(genome);
