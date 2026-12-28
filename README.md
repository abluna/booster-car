# booster-car

Race a 3D booster car around an 846 m figure-eight, seen from above or from the driver's seat.
Follow the yellow gate through nine checkpoints in order. Drive straight through the flat crossing
on both passes. The arrows point along your route. Jump the 8 m and 12 m gaps and three full-width
walls, and weave past eight half walls and posts. Get ready to jump again soon after the first landing.

Falling into either gap or touching down off the road returns you to your last checkpoint while
the clock keeps running. The browser saves your best figure-eight time separately from oval times.

There are three tracks, picked with the **#1**, **#2** and **#3** buttons at the top left:

1. No obstacles: the same figure-eight with nothing on the road (`?track=clear`).
2. Obstacles: the figure-eight described above.
3. Longer: 1,155 m with eight jumps, twelve obstacles to steer around and eleven checkpoints
   (`?track=long`). It comes with a trained driver.

Each keeps its own best time and training.

## Run it

```bash
npm install
```

```bash
npm start
```

Then open http://localhost:8000/game/. The server only listens on `127.0.0.1`. You need a recent
browser (Chrome 123+, Safari 17.2+, Firefox 138+) and, for the tests, Node 20.10+.

## Controls

| Key | What it does |
|---|---|
| `W` `S` | Drive; brake, then reverse |
| `A` `D` | Steer |
| `Space` | Jump (all four wheel boosters) |
| `Shift` | Rear booster |
| `Q` `E` | Side boosters: slide left or right, on the ground or in the air |
| Arrows | Tilt: up/down for nose down/up, left/right to roll |
| `R` | Respawn at the last checkpoint |
| `Enter` | Restart the race |
| `C` | Switch between the track view and the driver's view |
| Mouse drag | Turn and tilt the camera |
| Right-drag or `Shift`-drag | Slide the camera |
| Scroll | Zoom |
| Double-click | Put the camera back |

Everyone drives the same car: you, the evolved driver and the cars in training.
Fuel refills while at least two wheels are on the ground and neither a wheel booster (jump or tilt) nor the rear booster is
firing; the side boosters can stay on. Tuning numbers
and the original track are in `game/config.json`; the long track is in `game/long-track.json`.

### Training a driver

At http://localhost:8000/game/train.html, 100 cars at a time learn to drive the track with a small neural
network. Press **Max** for full speed. **Go to Track #** takes this
track's best driver to another track and trains from it there, replacing that track's training. Each run has a three-minute limit in simulated time.
If the original track changes, the browser keeps the learned weights and clears the old scores;
the long track instead starts again from its shipped driver. Back in the game, **Watch evolved driver** replays the best one. In the driver's view a panel
shows what the network senses and which controls it is using.

## Tests

```bash
npm install
```

```bash
npm test
```

## License

MIT, see [LICENSE](LICENSE).
