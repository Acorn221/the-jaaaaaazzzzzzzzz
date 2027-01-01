# Body steel (frame) handover, 31 December 2026, about 16:45 (paused by the coordinator)

F = /tmp/claude-1000/s/755234418129/scratchpad/frame, L = /home/acorn221/projects/experiments/engine_model/src/scene

## Front end: live since 15:50 (34 files, backup in F/t2/bak-live/before.tar)
- L/bay/nose.ts holds all steel ahead of the strut towers; Nose.tsx draws it in the bay, frame/Frame.tsx in the frame view (shape set 'nose'). Sources are at the top of nose.ts, numbers in research/frame.md, "Front end".
- L/body/stay.ts: bonnet stay. Its test checks 61 bonnet angles.
- Camera solve: F/t2/ba4.py (four photos), result ba4.json; stay.py reads a point from two of them.
- Checks: F/t2/go3.sh (types, dump, clash of the copy F/t2/j; server on 5377 must run), F/t2/pics.mjs and pics2.mjs (pictures; pics2 can hold the bonnet half open).
- STRIKER_X in bay/front.ts must stay a one-line `export const`: perf/bake/plugin.mjs reads it.
- Judged, waiting for a source: upper rail's section and slope, lamp support panel's depth, beam depth, last 90 mm of the rail's underside (12 mm above the chart).

## Small switch: live since 16:28:04, confirmed by the reviewer
Splash shield clear of subframe and oil pan; cards for bonnet stay, headlight adjuster, radiator cap, bonnet catch. Full tests on live: 54 files, 657 passed. Backup F/t2/bak-small/before.tar, script F/t2/switch2.sh (one use, finished).
- L/../ui/find/cards.mjs opens every card and lists those that never find their part. Run it after every step that moves parts: `. F/t2/pw.sh; node src/ui/find/cards.mjs [port] [phone|high]`.
- Phone run (399 cards, copy before the engine step): only bonnetCatch stuck, since mended. The High run and lost.mjs have NOT been run.

## Next switch, in the copy F/v/src (not live, not reviewed)
Base is F/live-v, a snapshot of live after 16:28; live still equalled it at 16:42. Three files differ:
- scene/chassis/corner/geo.ts: seat under the anti-roll bar clamp (`clampSeat`). Its size is an estimate. Seen in pictures, fills the gap. Clash check not run.
- scene/frame/paint.ts: steel inside the cabin is lit like the rest (`outside: true`). Dark patches on roof bows, floor and housings are gone.
- scene/frame/side.ts: skin direction averaged along the windscreen pillar (`even`), and bend lines carried right round the small window. The fold is clean, see F/t2/zoom7.png (left live, right copy).
Pictures: F/t2/pair6.png (left live, right copy). Its two pillar rows show an earlier, coarser version of side.ts; bows and clamp rows are current. New v_q1.png and v_q2.png are current.

Open on it, in this order:
1. ONE TEST FAILS: frame.test.ts "keeps to its triangle budget", 68,383 per side against 66,000. The limit is this file's own. Coarser versions that fit it (F/t2/keep/side12.ts passes) show creases in the paint above the small window. Proposal: raise it to 69,000 and say so to the reviewer and the performance agent. Not done, not agreed.
2. Sharp glare lines above the small window and one small notch at its front edge: as on live, not mended.
3. Clash check, full tests, new picture pairs, then to the reviewer; copy only on their go. Types are clean; the other 39 frame tests pass. Chassis tests passed with the seat, before the last changes to side.ts.
Start its server: in F/v, `npm exec vite -- --config vite.my.config.ts --port 5379 --strictPort --host 127.0.0.1`. Pictures: F/t2/pics3.mjs with views6.json. Side tests that dump the pillar: F/t2/x/x2.test.ts, x3.test.ts (copy into src, remove after).

## After that
1. cards.mjs at High, `node S/ux-build/lost.mjs <port> high phone`; list of stuck cards with their files to the coordinator.
2. Roof rail: ready in F/v; path, seal edge and the four steps are in research/frame.md. The doors agent (a9338080112f5fd3c) does all four parts; only the coordinator starts it.
3. The whole frame view against Honda's body drawings and photos of bare shells: list what is missing or guessed.
4. Hidden clashes, listed only: bonnet rubber stop into the bonnet 7.5 mm at (1.714, .727, .433); rail ends into the bumper's black plates 5 to 7.5; front steel through the wing's inner face 4.9 at (1.000, .918, .704); arch liner through the bumper strip 9.
5. Search: "radiator" opens the radiator cap; "coolant reservoir" opens no card.
InCar.tsx and Jamb in Body.tsx belong to the performance agent. Body.tsx, body/Front.tsx, geo/body.ts, ScenePass.ts and bay/nose.ts are the lamps agent's for now.

## Older notes (03:00): live then
- Painted door openings, installed by a9338080112f5fd3c about 02:45, approved by the reviewer (abbfd4d93517b465a). `F/mine` equals live except frame.test.ts, where live counts. Edit live files from now on; never run switch.py again.
- Rear wheel housings and damper towers (rear.ts, housing.test.ts), wall at z 0.608.
- After the openings went in: tsc clean, 268 of 269 tests passed. The one failure was a 30 s timeout in "builds a body with the published outside dimensions"; not rerun alone.

## Ready, not live
1. `F/house3/` (rear.ts, housing.test.ts): answers two faults the reviewer found from the wheel side.
   - Tower mouth rounded, 12 mm (estimate). Wall z 0.6075, press 1.5 mm.
   - Outer housing reaches to 8.5 mm from the skin behind the bumper, to close slits of daylight. Cause inferred from the code (bumper edge folds 13 mm, body 24), not traced in a picture.
   - Also needs one line in L/Lower.tsx (owner a324347d2f2cc1cf1): `k === 'housing' || k === 'damperBox' ? M.dark`. Not agreed with them yet.
   - Checked: housing and lower tests, 21 pass. tsc and all frame tests ran on the version just before the last 0.5 mm change: tsc clean, one roll test failed at 0.7 mm, which that change fixed. Trim clearance (4 mm least at the housing, tower 8 mm or more) was also measured before it.
   - NOT seen in a picture. Reviewer wants, sent straight to them: [-1.1,0.35,1.7] to [-1.22,0.42,0.75] and [-0.6,0.25,1.35] to [-1.25,0.5,0.7].
2. `F/rails/`: front rail correction and subframe seats (new part frSubPad). Tests passed in my copy.
   - Wait for a324's floor with hole j to be live.
   - Its geo.ts, Frame.tsx, items.ts and rail.test.ts are older than live: redo those edits on the live files, do not copy them.
   - ui/find/boxes.ts needs `frSubPad: [0.909, 0.216, 0.373, 1.212, 0.384, 0.477, 1],`
   - Still to add, asked for by a566248cd07c71898: corner radius 12 mm instead of 7 ahead of the axle (inference: a second chart line 12 to 13 mm inside each edge, and hole c4 leaves no room for a flange), and "plus or minus 3 mm" for that stretch in the rail.ts header.
   - When live, tell a566 (their kin.test.ts has 7 mm written in) and a324.

## Open, in order
1. Blue slivers low on the far side through the rear opening (reviewer's view q18), and a thin blue strip at the rear edge of the rear door card with the car shut (x about -1.05, y .65 to .85). Not traced. `F/runD.sh` dumps the live scene with RL open and with all shut; `F/tools/idview.py` (never run yet) then names the painted surfaces in part of a view. a933 has the rear seal and the wiring boot.
2. Look at live pictures of pillar top, rear jamb, quarter crop, and the closed car. Measure that FrameInCar draws nothing with the doors shut.
3. Roof rail, windscreen pillar, bows and headers in the normal car: held back until the lining and pillar trims cover them. a9905a51143cdc547 has my edge points and bow heights (`F/roof.out`) and will send a lining function. Agreed: lining stops 3 mm inboard of my flange, under the seal lip.
4. Rear quarter, tailgate ring, boot side.
5. Rear rail and floor heights (underside 189, floor 229); ride.ts CHART_BASE note; hole j marked disputed.
6. EVIDENCE.md: the housing row still says wall z 0.612.
7. First-click delay of 0.2 to 0.6 s; cost of the closed car.
8. Not yet told: a2b00510aa9b4b1bc (door liner region, steel is live), aecda6308b9a0d914 (openings are live), aa7d1c13147ef739d (green sliver behind the dash's right end).

Dropped: the 10 mm lower door bottoms and sill. a2b withdrew it; keep DOOR 0.303, FOOT.y 0.331, SILL.skirt 0.214.

## Restart
Test server: in `F/w`, `npx vite --port 5377 --strictPort --host 127.0.0.1`. `F/w` and `F/h` hold live source as of about 02:48 plus house3 and the Lower.tsx line; refresh both from live first.
