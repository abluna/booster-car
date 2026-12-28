import long from './long-track.json' with { type: 'json' };

// In the order they are meant to be learnt. The obstacle track has no name, as
// saves from before there were others belong to it.
export const TRACKS = [
  { number: 1, name: 'clear', label: 'Track #1: no obstacles', query: '?track=clear',
    driverKey: 'booster-car-drivers-clear-1', bestKey: 'booster-car-best-clear-1' },
  { number: 2, name: null, label: 'Track #2: obstacles', query: '',
    driverKey: 'booster-car-drivers-2', bestKey: 'booster-car-best-eight-1' },
  { number: 3, name: 'long', label: 'Track #3: longer', query: '?track=long',
    driverKey: 'booster-car-drivers-long-1', bestKey: 'booster-car-best-long-1' },
];

export function trackConfig(base, name) {
  // Saved drivers depend on the original config, including its key order.
  if (name === 'clear') return { ...base, trackName: name, track: { ...base.track, walls: [], hazards: [] } };
  if (name !== 'long') return base;
  return { ...base, trackName: name, track: long.track, render: { ...base.render, ...long.render } };
}

export const trackInfo = (name) => TRACKS.find((t) => t.name === name) ?? TRACKS[1];
