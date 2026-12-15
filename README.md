[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yongkangz531-hash/twin-lanterns-deluxe/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yongkangz531-hash/twin-lanterns-deluxe/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

# Twin Lanterns Deluxe 🏮

A spot-the-difference game with **8 hand-drawn scenes and 80 hidden
differences** — every picture is painted in code on canvas, so there are no
image assets and the game runs fully offline from `game/index.html`.

## The scenes

1. **Harbor Dawn** — sailboats, a lighthouse and a repainted buoy
2. **Night Market** — lantern strings, steam and a sign that changed its menu
3. **Mountain Cabin** — snow, a deer and a snowman with a new scarf
4. **Garden Teahouse** — koi, blossom and a frog that hopped away
5. **The Observatory** — a ringed planet, a comet and a silver telescope
6. **Bakery Street** — croissants, a mint cake and an early-lit street lamp
7. **Aquarium Hall** — a bronze turtle, a violet jellyfish and a missing pearl
8. **Night Train Station** — a jumped clock, a green signal and the Moon Line

Each scene hides ten differences of mixed kinds: repaints, vanishings,
appearances, sign-text changes, relights and one resize. They are fair but
not obvious — a lantern that went dark among forty lit ones, a pennant that
changed colour, a croissant that was sold.

## How it plays

- **Three modes** — Story (5 differences, relaxed), Classic (7) and Expert
  (all 10, tighter clock, smaller click radius).
- Click **either picture** to mark a find: a gold ring and green check land
  on both panels with a sparkle burst, a chime that climbs with your combo,
  and a toast naming what changed — *"Found: the buoy was repainted teal
  (+300) · 3 still hiding"*.
- The HUD always shows **FOUND x/y**, a red **N STILL HIDING** pill, the
  countdown with a time bar that turns amber then red under pressure, score,
  combo flame, hints left and a progress dot per difference.
- Wrong taps cost **5 seconds**, shake the panel and stamp a red cross.
- **Hints** (H) cast a pulsing dashed ring near a hidden difference;
  a **magnifier lens** (L) zooms either panel; the **daily shuffle** deals a
  seeded set that is the same for everyone that day and can be re-dealt.
- Full keyboard play: arrows move the cursor ring, Enter marks, R restarts,
  N jumps to the next scene. Cleared scenes earn a ✓ on their tab and a
  star-rated win card; progress reads *Cleared x/8 scenes*.
- Sound is a tiny WebAudio synth (chimes, buzzes, fanfares) — no audio files.

## Source layout

| File | One clear job |
| --- | --- |
| `game/index.html` | Page, HUD layout and styling |
| `game/src/scenes.js` | The eight scene painters and drawing kit |
| `game/src/differences.js` | The catalogue of all 80 differences |
| `game/src/render.js` | Panels, markers, hint ring, lens, sparkles |
| `game/src/hud.js` | Counters, tabs, dots, toast, win overlay |
| `game/src/audio.js` | WebAudio feedback sounds |
| `game/src/main.js` | Game state, rules, input, demo presets |
| `main.ts` | Copies `game/` + `screenshots/` out and writes `dossier.json` |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |

Demo presets for screenshots: `game/index.html?demo=harbor|market|cabin|teahouse|observatory|bakery|aquarium|train`.

## Run it

Serve `game/` with any static server and open it in a desktop browser, or
just open `game/index.html`. To produce the hand-in bundle:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
