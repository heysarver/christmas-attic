# Christmas Attic

A self-playing 3D isometric attic crawler in one HTML file. Clark is in his pajamas, robe and slippers, with a flashlight in one hand and a brass candlestick in the other. He walks the attic, digs forgotten presents and film reels out of the clutter, fights whatever lives up there, and flips the wrong floorboard about once a minute.

Built with three.js, no build step to play, no dependencies to install. Open `index.html` and it runs.

![Christmas Attic](hero.jpg)

## Play

- **Live:** https://heysarver.github.io/christmas-attic/
- **Local:** open `index.html` in a browser. The game starts on load and needs no click, key or touch.

You can take over at any time:

| Input | Action |
| --- | --- |
| `WASD` or arrow keys | Move |
| `Space` | Swing the candlestick |
| Gamepad left stick + A | Move and swing |

Stop touching the controls for about four seconds and the hero resumes playing itself. Sound is off until you click the small "click for sound" button in the corner.

## What is in the attic

- **A hero who plays himself.** He picks targets, walks a nav-grid path around the clutter, opens trunks, fights critters, drinks his eggnog when he is hurt, finds the latch key, and unlocks the next section. It goes on forever.
- **Critters that notice him.** Squirrels, bats, giant mice, dust spiders, with a raccoon or a huge crazed squirrel as a boss every third section. They approach, they attack, they burst into fur and dust.
- **Hazards that cost life.**
  - A loose board, hinged at the joist, whips up and cracks him one.
  - A cracked drywall patch gives way and drops him through the floor.
  - A missing floorboard swallows his leg to the hip.
  - A stray bauble rolls under his slipper.
  - The round louvered vent window swings in when he peeks out at the lights.
- **Light as the main character.** A warm, slightly unsteady flashlight with real shadows, string lights, a bare bulb, candle stubs and a projector, against cold moonlight through the vent and daylight through the roof gaps. Dust hangs in the beam.
- **A diorama look.** An orthographic camera at a classic three-quarter angle that follows the hero smoothly, a depth-aware tilt-shift that keeps a band through him razor sharp and blurs hard toward the top and bottom, a light ordered dither, soft bloom, vignette and film grain.
- **Synthesised sound.** Footsteps, creaks, skitters, squeals, candlestick swings and hits, pickups, a latch unlocking, and a low attic drone with a distant carol. All of it is generated in the browser with Web Audio.

## How it is built

The whole game is about 3,800 lines of plain JavaScript in four parts, plus three.js r149 inlined at the top of the page.

- `src/p1.js` — renderer, procedural textures (colour plus matching bump maps), post-processing. Draws the scene to a render target, a quarter-res bloom target, then a full-screen composite that does the tilt-shift, the grade, the Bayer dither, the vignette and the grain.
- `src/p2.js` — materials, world generation. One section is a room plus a corridor: plank floor over joists with pink insulation showing through the gaps, rafters, a brick chimney, a sheathing roof with daylight slits, clutter, props, hazards, items, critter spawn points.
- `src/p3.js` — Clark, his rig, his flashlight and candlestick, the lights that follow him, the critter bodies.
- `src/p4.js` — navigation grid and A*, the auto-play brain, input, hazards, items, sections and gates, audio, HUD, main loop.

The debug handle `window.__G` is left in on purpose: `__G.info()`, `__G.step(1/60, 600)`, `__G.setView(7)` and `__G.dbg()` are how the game gets tested headlessly.

## Build

```bash
./build.sh   # writes index.html with three.js and the four source parts inlined
```

There is nothing else to run. No package manager, no bundler, no CI.

## Tuning

Useful knobs, if you want to poke at it:

- `postUniforms` in `src/p1.js` — `uBloom`, `uBlurMax`, `uBandY` (where the sharp band sits), `uVig`, `uGrain`, `uExposure`.
- `viewH` in `src/p1.js` — camera height in world units. `__G.setView(n)` at runtime.
- `drawPlanks`, `drawBrick`, `drawBeam` in `src/p1.js` — the procedural textures and their bump maps.
- `buildSection` in `src/p2.js` — props, hazard counts (`nBoard`, the drywall, gap and trip loops), item counts.
- `aiDecide` in `src/p4.js` — what the hero chases next and in what order.

## Notes

- Unofficial fan project, made for fun. National Lampoon's Christmas Vacation is not mine, and the attic, the loose board and the vent window are borrowed with affection.
- All geometry and textures are generated in code. There are no image, model or audio assets in the repo other than the screenshot in this README.
- Tested in Chromium. Any modern browser with WebGL 2 should run it.

## License

MIT for the code. See [LICENSE](LICENSE).
