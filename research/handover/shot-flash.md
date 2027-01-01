# Flashes while panning (user report, 31 Dec 2026, about 19:12)

Work folder: /tmp/claude-1000/s/755234418129/scratchpad/shot-flash. Pictures there: blank.png (before, flash, after), d.png (bright pixels).

## Fault 1: an empty canvas for one frame. Proven
- Automatic quality changed the level from inside the drawing loop. The levels have different limits on the pixel ratio (`DPR` in quality.ts), so on a sharp screen the canvas is resized, which empties it. React does that after the frame's picture was drawn, and the browser shows the empty canvas until the next frame. Window resizing does the same.
- The same change also made the floor's reflection vanish and the background brighter in one frame, on every screen.
- Fix (fix.py: quality.ts, Effects.tsx): `meter` judges the speed only while the view rests; `Pace` lays the last picture over the canvas during a change and fades it out; `Redraw` draws again in the same tick after any change of size; no second climb after one that failed; the level is remembered for this visit only (sessionStorage, `jazz-quality-found`), not on phones, where the first level decides which shapes are fetched.

- Live since 20:08:14. Empty frames shown, old version against new: ratio 2 6 / 0, ratio 1 3 / 0 (window resizing), ratio 3 at phone size not measured on the old / 0.

## Fault 1b: a black patch in the floor's reflection on the first view. Proven, live since 21:42:16
- Source: TURNED in surface.ts. Where the brush marks have no direction, anisotropyT and B stayed zero, and three then works out 0 times infinity for a light behind the surface: 15 invalid pixels in the raw reflection. drei's blur spreads them before ScenePass can see them. White before 20:08, black after, because the guard of fault 1 wrote black.
- Fix: any direction across the normal there; the guard takes the nearest good pixel instead of black.
- normals.ts (fault 2) does not cure this one. Test: black.mjs, reads the raw reflection. Test browsers get High unless the address says ?quality=phone.

- Testing trap: a copy to the live dev server reloads open pages; an empty test picture right after one is not a fault.

## Fault 2: pixels that are not a number. Proven, live since 22:42:57 (normals.ts)
- Three normalises `vNormal`. Where a corner has no normal, or they cancel out inside a face, that divides by zero. On High and Medium the guard in ScenePass already replaced such a pixel; on Low and phone it is drawn black.
- Fix: src/scene/fx/normals.ts, imported by Effects.tsx before the first shader is built. It takes the direction of the face there. Keep the derivatives outside the condition: inside it they are undefined, and the first version added 1,520 bad pixels per plate.
- Proof on plates with broken normals, real page and lights, bad pixels per plate without / with it. High: 630,800 / 0; Low and phone (black pixels): 629,280 / 0. Cancelling normals: 0 / 0. 300 pictures along one path on High: 2 / 0.
- It does NOT cure over-bright pixels (fault 3). Frame time NOT measured.
- Gap: body/lamps/ruby.ts normalises vNormal itself, so it is not covered. No fault seen there.
- Undo: take out the import line. Backup: backup-normals-224257 in the work folder.

### How to measure its frame time
- Two versions that differ only in the import line, each on its own port, plus a third that repeats the first: the difference between the two identical ones is the noise. Quiet machine, one browser, High, 1200x760 and a larger size.
- Use the card's own timer (EXT_disjoint_timer_query_webgl2), as in ab/ab4.mjs, with the versions in turns, not one after the other. Frame times at load 35 were useless: identical versions differed by up to 4.8 ms.
- Check the renderer string first. With --use-angle=gl-egl the test browser reported the RTX 3080, not swiftshader. A phone's card is not covered by any of this.
- What it adds: two derivatives, a cross product, a dot product and a comparison per lit pixel.

## Fault 3: single white dots in the cabin, up to 3,110 bright (ordinary: about 1.3). Proven, live since 22:52:04
- Source: FormPlastic in interior/dash/plastic.ts, seen on the slats of the centre vents (SLAT_FORM). The slats have triangles about 115 px long and 0.01 px wide. At their edge the corner colour is carried far outside its range (0.05 to 1), also below zero. It is multiplied in twice, and `min(1.0, vColor.r)` had no lower limit: twice negative is bright. The light is the cabin's window light, worked out in surface.ts, not one of the lamps.
- How often: 26 dots in 21 of 300 random camera positions in the cabin, about one picture in 14. They also show in still views.
- Cure 1: `clamp(vColor.r, 0.0, 1.0)`. 0 dots at the same 300 positions. It costs one more comparison at most, on those plastics only.
- Pictures with and without it, six cabin views on High, Medium and phone and the open boot on High: the same apart from the dots and specks. Frame time not measured. Undo: put min(1.0, vColor.r) back. Backup: backup-clamp-225204 in the work folder.
- It is the only line in src that multiplies by vColor a second time. The others (three's own color_fragment) do it once: below zero gives a dark dot.

### For next time
- Cure 2, not live: `centroid varying vec4 vColor;` in three's color_pars_vertex and color_pars_fragment, for every material. Also 0 dots at the same 300 positions, and it gives the slat's own colour where cure 1 leaves a dark pixel. It reaches every material with corner colours, so it needs pictures of the whole car on every level. Version: folder b in the work folder.
- The slivers in the slats' own shape: merge or drop them where the slats are built.
- centre/Cluster.tsx (line 113), glowing dial faces: corner colours with no upper limit at all, in a material that adds light. No fault seen, not tested.
- The net: opaque_fragment in every material turns an invalid result into a plain colour and caps at 12, with the last cap in ScenePass from 60 to 12 (fixB.py). Only a safety belt: pictures were clean, frame time not measured.
- Reflection fade: `cover()` hides a drop of level, but the case of a pan starting straight after the drop has not been looked at on top of the new floor (fade.mjs, MOVE=1).

## Tools (work folder; browsers go through the shared queue)
- plant.mjs, plantbr.mjs <port>: plates with broken normals on High. plantlean.mjs <port> low|phone: the same on the levels that draw straight to the screen.
- count2.mjs <port> high <seed> <pictures>: invalid and over-bright pixels along a repeatable path.
- bright2.mjs <port> <seed> <pictures> <view>: finds an over-bright pixel and names its part, material and triangles by switching things off.
- cure.mjs <name> <port> <pictures>: dots at the same cabin positions. dashviews.mjs <level> <name> <port>: six cabin views with the clock frozen.
- livewait.mjs <name> 5199: loads the live page undisturbed and lists errors.
- run.mjs with probe.js: counts bad pixels in each float target on every frame. Fast turns give false alarms: look at the pictures.
- proof.mjs, pale.py: the page at its own speed; counts emptied canvases that reach the screen.
- black.mjs: the raw reflection.
- after.mjs <name> <port>: vents and open boot after an undisturbed load.
- Is live still? `find -newermt '-2 minutes'` fails in the interactive shell here with an error that looks like quiet. Use `/usr/bin/find ... -cmin -2`.
