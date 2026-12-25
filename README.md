# Ufuoma Ohwo — portfolio

A portfolio you play. Roll the dice, walk a 3D board, and each tile opens a part
of my work: projects, skills, resume, contact and six mini-games.

Live at [ufuomaohwo.online](https://www.ufuomaohwo.online).

## Run it

```sh
npm install
npm run dev       # dev server
npm run build     # type-check and production build into dist/
npm run preview   # serve the production build
npm run lint
```

`dev` and `build` first run `scripts/optimize-clouds.mjs`, which generates the
responsive cloud images from the masters in `public/images`. The generated files
are not committed.

## How it fits together

- **Stack:** React 19, TypeScript, Three.js through React Three Fiber, GSAP,
  Tailwind CSS, Vite. Deployed on Vercel.
- **`src/layouts/Rootlayout.tsx`** — the intro, the hand-over to the board, sound.
  The 3D scene is a separate chunk, fetched once the visitor first interacts.
- **`src/components/model.tsx`** — the character: dice rolls, walking, arriving.
  Tile positions are in `src/lib/boardPath.ts`.
- **`src/pages/`** — the panels each tile opens. Projects are the `PROJECTS` list
  in `Projects.tsx`.
- **`src/lib/boardRoutes.ts`** — tiles with their own address, such as `/resume`.

## Games

Each game takes a `GameSession` (`src/lib/games.ts`) and deals from its seed, so
the same seed always gives the same round. That is what makes these links work:

- `/games?play=<game>&seed=<seed>&beat=<score>` — a challenge from a friend
- `/games?daily` — the day's Word Shuffle, the same for everyone

Best scores and the daily result stay in the visitor's own browser.
To add a game, add it to `GAMES` and to `GAME_COMPONENTS` in
`src/pages/Controller.tsx`; scoring and sharing come with `GameOverCard`.

## Link previews

Preview crawlers don't run JavaScript, so `vite.config.ts` writes an HTML file
per route with its own title, description and image. The text comes from
`boardRoutes.ts` and `siteMeta.ts`; a new route is picked up automatically.

## Animations

`public/animations/*.glb` hold animation clips only, with no mesh. They were
converted from Mixamo FBX files, resampled and Meshopt-compressed.
