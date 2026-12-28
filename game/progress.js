// Training progress, kept in storage when the browser allows it. Like the best
// lap, training must carry on if storage is blocked, full or holds nonsense.
import { genomeLength, inputCount, sideWeights } from './brain.js';
import { freshSearch, carriedSearch, createDrivers } from './evolve.js';
import { trackInfo } from './tracks.js';

export function createProgress(getStorage, cfg, initial = null) {
  const { evolve } = cfg;
  const length = genomeLength(cfg);
  const shapeOf = (n) => JSON.stringify([inputCount(cfg), n, evolve.rayAngles]);
  const shape = shapeOf(length);
  // Drivers from before the side boosters lack only the last weights. Those start
  // like any new weight, so nothing already learnt is lost.
  const older = length - sideWeights(cfg);
  function grow(saved) {
    if (saved.shape !== shapeOf(older)) return saved;
    const pad = (values, fill) => [...values, ...new Array(length - older).fill(fill)];
    const { mean, variance, drift, trail } = saved.search;
    const search = {
      ...saved.search, mean: pad(mean, 0), variance: pad(variance, 1), drift: pad(drift, 0), trail: pad(trail, 0),
    };
    return { ...saved, shape, search };
  }
  // Everything that decides how a driver drives and scores: all but the drawing,
  // and the settings that only steer the search or the page.
  const { trackName, render, camera, cockpit, insight, evolve: _, ...world } = cfg;
  const key = trackInfo(trackName).driverKey;
  const { population, seed, sigma, boosterTrim, rearAfterLaps, speeds, faintOpacity, maxChunk, marker, ...rules } = evolve;
  const track = JSON.stringify([world, rules]);
  const fits = (genome) => Array.isArray(genome) && genome.length === length && genome.every(Number.isFinite);
  const works = (s) => ['mean', 'variance', 'drift', 'trail'].every((k) => fits(s?.[k])) &&
    Number.isFinite(s.sigma) && s.sigma > 0 && s.variance.every(v => v >= 0) &&
    (s.held === null || Array.isArray(s.held));
  const valid = (state) => Number.isInteger(state?.round) && state.round > 0 && works(state.search);
  const hasBest = (best) => fits(best?.genome) && Number.isFinite(best.score) &&
    Number.isFinite(best.distance) && (best.lapTime === null || Number.isFinite(best.lapTime));
  const seeded = trackName === 'long' && valid(initial) && hasBest(initial.best);
  // The drivers follow from the search and the round, so they are not stored.
  const withDrivers = (state) => ({ ...state, genomes: createDrivers(state.search, state.round, cfg) });
  const fresh = () => withDrivers(seeded ? { ...initial, history: [] } : {
    round: 1, // the round about to be driven
    search: freshSearch(cfg), // what training has learnt so far
    best: null, // { genome, score, distance, lapTime }
    history: [], // { round, score } of each finished round's leader
  });

  // How many times a driver has been brought to this track, and how many of
  // those this page has seen. A page that is behind must not save over one.
  let seen = null;
  const transfers = () => {
    try {
      return JSON.parse(getStorage().getItem(key))?.transfer ?? 0;
    } catch {
      return 0;
    }
  };
  const write = (transfer, { round, search, best, history }) =>
    getStorage().setItem(key, JSON.stringify({ shape, track, transfer, round, search, best, history }));

  return {
    load() {
      seen = transfers();
      try {
        const saved = grow(JSON.parse(getStorage().getItem(key)));
        const { round, search, best } = saved;
        if (saved.shape !== shape || !valid(saved)) return fresh();
        // A score from another track or car, or scored another way, says nothing here.
        const sameTrack = saved.track === track;
        // A driver just brought here has no best yet, and still replaces the seed.
        if (seeded && (!sameTrack || (!hasBest(best) && !search.carried))) return fresh();
        const keep = sameTrack && best && fits(best.genome);
        const rounds = sameTrack && Array.isArray(saved.history) ? saved.history : [];
        const history = rounds.filter((h) => Number.isFinite(h?.round) && Number.isFinite(h?.score));
        return withDrivers({ round, search, best: keep ? best : null, history });
      } catch {
        return fresh();
      }
    },
    /** False if a driver was brought here since `load`, so this training is out of date. */
    save(state) {
      const now = transfers();
      if (seen !== null && now !== seen) return false;
      try {
        write(now, state);
      } catch {
        // Kept for this visit only.
      }
      return true;
    },
    /** Replace what is saved with a new start from `genome`. False if it could not be saved. */
    transfer(genome) {
      if (!fits(genome)) return false;
      try {
        write(transfers() + 1, { round: 1, search: carriedSearch(genome, cfg), best: null, history: [] });
        return true;
      } catch {
        return false;
      }
    },
    clear() {
      try {
        getStorage().removeItem(key);
      } catch {
        // Nothing was kept.
      }
    },
  };
}
