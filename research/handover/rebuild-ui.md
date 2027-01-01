# Rebuild mode: handover

**Not live.** Nothing in the project folder has been changed by me. Everything is in this folder (S/rebuild-ui).

## Files
- `mine/ui/` goes to `src/ui/rebuild/`, `mine/scene/` to `src/scene/rebuild/`. `snap/` is a frozen copy of the project with them in place.
- `wire.py <project root>` makes the small edits to `src/ui/Hud.tsx` and `src/scene/CameraRig.tsx` (agreed with their owner). It stops with an error if the places have changed.
- `sync.sh`: fresh copy of the live source, my files on top, served at http://127.0.0.1:36811 (stopped now). Use this, not `snap.sh` alone, which would delete my files from `snap`.
- `walk.mjs out WxH steps ...`: a picture of each step. `use.mjs out WxH`: real use, from opening to closing. `sheet.py`, `strip.py`: contact sheets.

## Done
- Desktop walk of all 135 steps (1280x800) and a phone check of 25 steps (390x844): every picture looked at, no console errors apart from three.js's own Clock notice. The directions of the blue marks agree with DIRECTIONS in the pictures I compared.
- Type check clean and the rebuild and data tests pass in `snap`.
- The coordinator's changes: numbered, tickable parts with "Show one part at a time"; plain grey for parts that stay; VIN line only on pages with figures; direction marks in the picture, paler when read from a drawing; conflicts at their step.

## Changed after those pictures, so not seen yet
- Driveshaft bar hidden in steps before the driveshafts come off (1, 2, 5, 10, 128, 132, 134, 135).
- Differential seals travel a shorter way (60, 64).
- Number lines end on the part itself (9, 129). Phone step 19 already shows this.
- Whole driveshaft shown in the driveshaft steps, with the parts concerned lit (115 to 120).
- On a phone, face labels in steps with many parts appear only when that part has its turn (40, 41).

## Not tested at all
`use.mjs` never got a browser. So untested in a browser: opening by the button, keys, the Parts, Measure, shim and More pages, ticks and readings after a reload, tapping a part, printing, and **whether closing puts the car back exactly and costs no speed**. The screen lock (wake lock) is untested too. The logic behind limits, saved notes and order has unit tests.

## Next, in this order
1. `bash sync.sh`, then `npx tsc --noEmit` and `npx vitest run src/ui/rebuild src/data` in `snap`.
2. `node use.mjs u1 1280x800; node use.mjs u2 390x844`. Closing must report "objects as before" and "state as before".
3. `node walk.mjs d3 1280x800 1,9,60,64,116,129 ph2 390x844 9,40,41,60`, and look at the pictures.
4. Go live: copy `mine/ui` and `mine/scene` to the project, run `python3 wire.py <project root>`, then type check and all tests there. Never restart 5199. Look at it once on 5199.
5. Later: the full phone walk, and a short walk after any further gearbox shape changes. No positions, step numbers or counts are stored in my code.

How to open it once live: the "Rebuild gearbox" button (on a phone it is under Options), or add `?rebuild=1` to the address.
