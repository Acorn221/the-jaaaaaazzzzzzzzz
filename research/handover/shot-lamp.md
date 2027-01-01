# Lamps: handover (paused 2026-12-31, about 02:58)

Folder: /tmp/claude-1000/s/755234418129/scratchpad/shot-lamp

## Done and live
- New rear lamps (geo.ts, index.tsx, maps.ts, ruby.ts in src/scene/body/lamps), together with the corrected cut-out in src/geo/body.ts. Accepted by the coordinator.
- Rear fog switch and card text (other agent's files).
- Nothing half-made in the project: the live lamp files equal `before2/`.
- a2b00510aa9b4b1bc was asked for a full live test run and a look beside the photos; no answer seen yet.

## Ready, NOT live and NOT YET SEEN: headlamp rebuild
Files: `lampv4/` (same as `app/src/scene/body/lamps`). tsc clean, lamp pattern test passes, it builds (`app/dist`; `dist0` is the build before it).
No picture of it has been taken, clearances and triangles are not measured, the full tests have not been run. Do not copy it in before that.

What was found
- The SE has the chrome lamp (SE07_front, p5, cat06_SE_front). fl_front, fl2_front, S06_front and p7 show the smoky lamp: use them only for the main bowl, which looks the same.
- New reference: 2008 Jazz 1.4 i-DSI SE, `web/ph2.jpg` from https://www.pistonheads.com/buy/listing/19312971 . Its camera is solved (lens outline within about 3 px) and is `ph2` in `tail/cams.json`. Enlarged: `ref3.png`, `bowls.png`.
- Our live main bowl is 15 to 23 px (about 25 to 40 mm) too far from the grille in all three photos: `seat()` pushes it back 46 mm from its measured place.
- Honda's drawing (docs-parts/hondapartsnow/v/headlight.png) does not show where the bulb sits in the bowl.
- The bulb socket in SE07_front, fl_front and S06_front fits a LEVEL axis about 95 mm deep, not one tilted with the rim. That gives the 30 % shift the coordinator saw.
- The toothed ring is the ribbed side wall between the mirror and the slanted rim: wide towards the grille and below, almost nothing on the outer side.
- The silver chamber stops about 8 to 10 mm short of the lens edge, inside a plain grey border.

What the new files do
- Main bowl at x 1.612, y .718, z .600, R .086, pitch .38, level mirror F 27 mm, depth 97 mm (worst photo error about 6.6 px, was 23; within 6 % of round). Indicator x 1.774, y .672, z .492, R .032.
- `reflector()` and `sweep()` replace the old bowl and `flutedRing`; `mainNormals` gives a mostly plain mirror with broad facets; `chamberMaps` has no drawn lines, two soft steps and a ledge; grey border by vertex colour.
- Fainter bulb and socket, fainter indicator bulb (`amberFront`), softer tube.

## Open
1. Black edge: cause NOT found yet. The paint test (`paint.js`: seal green, lip yellow, housing red, black body parts magenta) never got a browser. Trimming the seal from 2.8 to 1.9 mm changed little, so suspect the housing's side or the body's gap.
2. Look at the headlamp from the front and side, by day and with lights on, beside SE07_front, p5 and ph2; then refine.
3. The housing is now deeper behind the bowl: measure clearance to the bay, inner wing and bonnet (`run3.sh`).
4. Triangles: new mirror 8,960 and wall 1,280 per side. Live lamps total about 70,000 of 80,000, so recount, and thin the mirror if needed.
5. Rear lamps: satin chrome rings instead of matt plastic (`band` in index.tsx); remove the pale strip along the bottom of the red. Not started.

## How to go on
- Sync the live project into `app/` without `src/scene/body/lamps`, then `(cd app && npx vite build --emptyOutDir)` and `bash serve.sh`.
- All pictures in one browser run: `ONLY=ph2,SE07_front,p5 FRONT_ST=1 PAINT="$(cat paint.js)" node tail.mjs hl` (the FRONT_ST and PAINT parts are untested).
- `tail.py` has no `ph2` pair yet: ('shot-lamp/web/ph2.jpg', (625,365,855,515)).
- Stop only own processes, by id: `srv.pid`, `fit/vite.pid`.
