# KickLab

A web app for learning kickboxing at home. It runs entirely in the browser, installs to a phone's
home screen and works offline.

- **Learn**: 12 lessons, from the first stance to full rounds. Each one ends in a drill.
- **Train**: a round timer with a coach voice that calls combinations.
- **Moves**: 18 techniques with an animated fighter you can turn, slow down and stop at any step.
- **Progress**: training days, moves practised and past sessions, stored on the device only.

## Run it

```
npm install
npm run dev
```

`npm test` runs the tests. `npm run build` writes the finished site to `dist`.

## Publish on GitHub Pages

1. Push this folder to the `main` branch of a GitHub repository.
2. In the repository, open Settings, then Pages, and set Source to "GitHub Actions".
3. Every push to `main` now tests, builds and publishes the site
   (see `.github/workflows/deploy.yml`).

The site uses relative paths, so the repository can have any name.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/data` | The words: moves, combinations and lessons |
| `src/figure/rig.ts` | The 3D skeleton and the camera |
| `src/figure/clips.ts` | The poses that make up each move |
| `src/session/plan.ts` | The timeline of a session: rounds, calls and sounds |
| `src/session/SessionScreen.tsx` | The live session |
| `src/store.ts` | Saved settings and history |

To add a move, write it in `src/data/moves.ts` and give it a clip with the same id in
`src/figure/clips.ts`. The tests check that every written step has an animation.
