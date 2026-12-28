# Three tracks, and taking the best driver with you

## Intent
Work up through tracks of rising difficulty without teaching each one from scratch.

## Tracks
| # | Track | Source | Training and best-lap keys |
|---|---|---|---|
| 1 | No obstacles | the original figure-eight with `walls` and `hazards` empty | new |
| 2 | Obstacles | today's original, unchanged | unchanged |
| 3 | Longer | today's long, unchanged, still seeded from `long-driver.json` | unchanged |

## Behaviour
- The training page has a "Go to Track #N" button for each of the other two tracks.
- Pressing one takes the best driver of the current track, opens the other track and starts
  training at round 1, with all 100 cars being small variations of that driver.
- It replaces the training saved for the destination, after a confirmation.
- With no best driver on the current track, the buttons are disabled.
- The game page switches between the three tracks and never touches training.

## Approaches
- **Carry the best driver only (chosen).** Matches the request; habits that only suited the old
  track are left behind.
- **Carry the whole search state** (mean, variance, step size). Keeps more of what was learnt,
  including what only suited the old track.

## Non-goals
Changing the car, the network, scoring, or the layout of tracks 2 and 3.

## From Astra's review
- `progress.load` rejects a seeded track's save that has no best driver, so a transfer to track 3
  would be replaced by the shipped driver. Accept a saved transfer; Start over still reseeds.
- The first round includes the carried driver unchanged: tiny changes to a driver can stop it
  finishing. The other 99 vary around it at the usual step size; smaller
  steps were measured and adapted worse.
- `breed` passes `mean + noise` through `coordinate()`, so un-mix the wheel weights before the
  genome becomes the mean. `boosterTrim` must not be zero.
- Write the destination's whole state in one go, and stay on the page with a message if that fails.
  Another open training tab must not overwrite a transfer. Never clear a best lap.
- `trackInfo` treats any unknown name as the original track; give all three explicit entries.

## Left to the builder
- Variances, the rear-booster lock and the lap count after a transfer (start as a new search,
  rear booster unlocked).
- How the two pages hand the driver across (both are reloaded on a track change).

Builds on the uncommitted one-car, five-times-tank change on branch `one-tank`.
