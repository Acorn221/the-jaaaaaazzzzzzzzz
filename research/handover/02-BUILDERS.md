# Shapes made ahead of time: how it works and how to add one

A shape ("builder") is a function that returns geometry and nothing else. The production build runs every builder once, in Node, and ships the result as small files in the `shapes` folder of each version under `dist`. The browser fetches and unpacks them on another thread. The dev server on 5199 has no such files: it runs the same functions when the page loads.

Files: `src/perf/builders.ts` and `src/perf/pageBuilders.ts` (the two lists), `src/perf/build.ts` (`built()`), `src/perf/stage.tsx` (`<Stage>`), `src/perf/bake/` (the file format and the build step).

## Adding a shape
1. Write `export const myShapes = () => ({ bolts, plate })`. Constants that are slow to work out go inside the function, not at the top of the file.
2. Add it to a list, on ONE line: `my: async () => (await import('../scene/My')).myShapes,`
   - `builders.ts`: for a file without materials, canvases or React. Prefer this.
   - `pageBuilders.ts`: for a function in a component's file.
3. Read it in the component: `const G = use(built('my'))`.
4. Name it on the `<Stage>` round that component: `shapes={['my']}`. Without this the component starts, stops to wait, and starts again.
5. Run `npx vitest run src/perf` and `npm run build`.

Nothing else is needed: the thinned phone copy, the compression and the file names come from the build. A name contains a hash of the content, so a changed shape is never served from an old file.

## Rules for what a builder returns
- Geometry, plain objects, arrays, typed arrays, numbers and strings only. No Vector3, Quaternion or Matrix4: use `.toArray()`. The build stops and says so.
- No use of the page (document, canvas, window).
- Geometry that is changed corner by corner at run time needs `userData.fixed = true`, or its corners are joined and thinned.
- A list beside a geometry with one entry per corner is noticed, and that geometry keeps its corners.
- Corners are joined only where position, normal, UV and colour are all the same, so hard edges and texture seams stay.
- Positions are rounded to 1/65536 m (0.015 mm). Phone copies are thinned to 1 mm, and patterns of 256 pixels or more are halved.

## What must not be computed when the page starts
Anything worked out from the body skin at the top of a file makes the page build the skin's profile table (about 0.2 s here, 0.9 s on a slow phone). One such constant is enough. Put it in a builder, or work it out on first use as `body/gate.ts` does.
Two exceptions are written into the page as numbers by `src/perf/bake/plugin.mjs`: the files in `PLAIN` and the constants in `NUMBERS`.

## Order of arrival
Step 0 is what a passer-by sees: `OUTSIDE` in `src/App.tsx`. Keep it short. Then 1 underneath and engine bay, 2 cabin, 3 engine, 4 gearbox. `step={Infinity} need={…}` waits until something is opened or searched for.

## Commands
- `npm run release`: type check, build, weigh, and put up on http://127.0.0.1:5200/. The old version stays up if anything fails. The dev server is not touched.
- Budget: `LIMITS` in `src/perf/bake/budget.mjs`: the first view (3,500 KB on phones, 7,500 KB full) and its triangles. The release refuses to go up when one is over; `budget.test.ts` weighs the last release. A shape that is missing from the build is an error too.
- The totals (`everything KB`) are printed but have no limit since 31 Dec 2026. The user called a limit on the whole download arbitrary: parts out of sight are to be fetched when they are looked at. So do not leave detail out to save on the total; keep it out of the first view instead.

## Moved so far (functions keep their names and files)
Step two: corners, rack, undertray, lamps, controls, stack, cluster, screenPillar, shell.
Step three: front (Front, Bonnet stay), bootParts (Boot, Badges, Plate), grille centre, handles (Doors), filler, doorMirror, chassis, underbody, pipes, carpets (Interior).
Less-work step: wipers, wiperSweep (fetched when the wipers are switched on), driveshafts, cargoCover.
