# booster-car

## Overview
`game/` is a 3D booster-car game: Three.js drawing, Rapier physics. `game/car.js` is the physics (no DOM), `game/track.js` the track geometry, `game/race.js` checkpoints, timing and when to respawn, `game/input.js` key handling, `game/best.js` the saved best time, `game/view.js` the camera's placement, `game/controls.js` mouse control of it (turn, slide, zoom), `game/circuit.js` the track and scenery meshes, `game/model.js` the car model, `game/cockpit.js` the cabin and driver camera (projection checks in `test/cockpit.test.js`), `game/insight.js` the live driver panel, `game/senses.js` its sensor and network layout (tested in `test/senses.test.js`), `game/main.js` the render loop and input, `game/config.json` its tunables and track layout. An evolution strategy (separable CMA-ES) trains a neural network driver for the same car (`game/train.html`): `game/brain.js` sensors and network (one output per wheel booster and the rear one, two shared by the side boosters), `game/foul.js` what fails a driver at once (touching a wall or barrier, leaving the track even in the air, flipping), `game/run.js` how far a run has got and when it ends (shared by training and watching), `game/evolve.js` the search that breeds each round (the rear booster is locked until a few laps are finished), `game/trainer.js` one round of ghost cars (they touch the track, not each other) and their scores, from distance and speed (finished laps on time alone), with partial credit for nearly jumping a wall that blocks the road, `game/progress.js` saved training, `game/train.js` the training page, `game/chart.js` the geometry of its score chart, `game/readout.js` the words for what the leader is doing; settings are the `evolve` block of `game/config.json`. The first four and `trainer.js` have no drawing. Tests are in `test/car.test.js`, `test/track.test.js` (which drives a full lap), `test/view.test.js`, `test/best.test.js`, `test/brain.test.js`, `test/evolve.test.js`, `test/trainer.test.js`, `test/run.test.js`, `test/progress.test.js`, `test/chart.test.js` and `test/readout.test.js`.

### Figure-eight tracks

Track #2, the original 14 m road in `game/config.json` runs 845.76 m around two 270° bends and
through one flat junction twice. It has two gaps, three full walls and nine gates including
the finish. Track #1 (`?track=clear`) is the same road without walls or gaps; `?track=long` is track #3. `game/long-track.json` sets
the 86 m radius (1,154.53 m lap) and scenery overrides. Each lobe has a gap and a full
wall on the way out, six obstacles to steer around on the bend and two full walls on the
way back. Eleven gates include a respawn before each jump and the finish.

`game/tracks.js` lists the three tracks and resolves their config and storage keys. `game/config.js` reads the URL,
wires the switch and links, and shares the selection with the game, training and drawing.
Keep the original config's JSON identical, including key order, for saved drivers.
The original training and lap keys are `booster-car-drivers-2` and `booster-car-best-eight-1`.
The long track uses `booster-car-drivers-long-1` and `booster-car-best-long-1`, and the
empty one `booster-car-drivers-clear-1` and `booster-car-best-clear-1`.
The training page can carry the best driver to another track (`progress.transfer`): the
search restarts around it (`carriedSearch`), its first round includes it unchanged, and a tab
left open on that track may not save over it.
`game/long-driver.json` holds a trained long-track save
`{ round, best, search }` to seed watching and training when no valid save exists or after
Start over. The original has no seed. See `test/tracks.test.js`, `test/long-driver.test.js`, `test/track.test.js`
and `test/progress.test.js`.

On both tracks, checkpoints and obstacle `at` values are metres from the +z pass
through the crossing. Positive offsets are to the driver's left. Gap distances mark the
takeoff lip. Keep the two ramps and the gap on one straight. A car cannot steer in the
air, so prefer the straights for full walls.

Use `pointAt` in `game/track.js` for placement and heading. The open road strips end
at the junction square. Check scenery clearance against both roads. After each physics
step call `car.locate()` once and share `car.at` with the race, run, network and jump
scoring. Only a spawn may initialise position without history. The off-road check uses
the union of both roads. The training limit is 180 simulated seconds. The network still
uses 31 inputs. It has nine outputs. The last two, slide and yaw,
work the four side boosters (`sideThrottles` in `game/car.js`). `progress.js` pads training saved
before those existed, so keep new outputs last.

There is one car for the player, the evolved driver and training, with a `boost.fuel` tank.
Its fuel sense reads full until the tank is down to `evolve.fuelSense`.

## Tech stack
Plain JavaScript (ES modules), with `three` and `@dimforge/rapier3d-compat` loaded in the browser from `node_modules` through an import map. Needs JSON import attributes: Node >= 20.10 for tests, and a recent browser (Chrome 123+, Safari 17.2+, Firefox 138+). Node's built-in test runner. `npm start` serves the files with `serve.py` (Python's `http.server` with a longer connection queue).

Layout: `game/` (the game and driver training), `test/`.

## Commands
- Install: `npm install`
- Run: `npm start`, then open http://localhost:8000/game/ (driver training: http://localhost:8000/game/train.html)
- Test: `npm test`

Pull requests run `.github/workflows/pr-checks.yml`: the tests, and a Claude review that fails unless its verdict is "pass" (`.github/review-gate.sh`).

## Conventions
- Keep changes small and focused; one commit per logical change.
- Add or update tests alongside behavior changes.
- Put tunable numbers in config/data files, not hardcoded in logic.

## Notes for Claude
- Ask before adding new dependencies.
- Update this file when commands or structure change.
