# Details behind TODO.md

Written 31 December 2026, 23:05, by reading only: nothing was built, tested or opened in a browser for this list. Numbers are those of `/TODO.md` (they changed since the 19:10 draft).

- **S** = `/tmp/claude-1000/s/755234418129/scratchpad`; **L** = `/home/acorn221/projects/experiments/engine_model/src`; **H** = `research/handover`.
- Car axes in metres: x forward, y up, z to the car's right.
- "(source read)" = looked up in the live source at 23:00. The rest comes from `H/00-NEXT.md` and the handover files.

**All of section 1 was copied to `/home/acorn221/projects/experiments/engine_model-saved/keep` in the night of 31 December.** Places below are given in S; the copy has the same folder names.

**Ten finished patches go together** (1,287 tests, no failures): order in `next-combined.md`, verdicts in `pre-review.md`. The combined source is in `audit-cards/combined`.

**Rules for the next session's agents:** one tool call per step (several at once, or a command together with opening a picture, hung agents five times); pictures as JPG under 500 KB; no command over 2 minutes; restore only own lines, never whole old files; don't restart port 5199.

## 1. KEEP: work that exists only in the temporary folder

Sizes in MB without node_modules, dist and caches. A restart can wipe all of S.

### Drafts not live
| Path in S | MB | What it is | TODO |
|---|---|---|---|
| shot-perf/*.py, *.sh, *.mjs | 2 | the new loading design as scripts, order `stepO stepF stepF2 stepF3 stepF4 stepG`; also `stepP3`, `stepP4` (steel on phones), stepT/U/V (areas), stepH (trial: inner groups wait) | 1, F1, S1, 9 |
| shot-perf/live4b | 12 | built copy that passed the cuts | 1 |
| gbx/w4, gbx/ev | 11 + 65 | gearbox clashes and its merge tools. Only the agent's own files in w4 count | 3 |
| shot-takeoff/z, next, c, w, tools | 6 + 7 + 7 + 6 + small | "Take a part off"; `next` = jobs being prepared until about 00:10 | 4 |
| ux-build/p2, c1, c1-base | 5 + 6 + 6 | 24 loose-piece cards: `p2` older draft, `c1` the new patch in progress until 00:10 | 5 |
| shot-numbers/notes | 1 | notes on part numbers | 6 |
| shot-hand/p1, pumplive, pumponly.patch | 6 + 6 + small | column and pump. The patches are also in H; `pumplive` is in progress until 00:15 | 7 |
| show-wiring/w20, w21, NOTES.md, pics/r21 | 6 + 6 + 1 + small | rear doors, roof, pump plug. The patches are also in H | 8 |
| shot-fx/nicer: r6, keep-bc, paint.mjs, mask.mjs, p1stat.py | 5 + about 1 | paint light variants and how they were measured; whole folder 1,115 | 10 |
| fixings/d1, p9, tools, one | 6 + 34 + 3 + 128 | next batch of marks (`d1` is the newest folder beside pictures and tools), merge tools | C1 |
| shot-eng5 | 17 | front of the engine | N1 |
| frame/v, live-v | 5 + 5 | body shell step | F4 |
| shot-susp/l8, axis | 4 + 1 | search for the anti-roll bar link, `l8/l.txt` | B4 |

### Already safe in the project
`H/column-pump-draft.patch`, `H/pump-plug-draft.patch`, `H/rear-door-roof-draft.patch`, `H/shot-fx-gentler-lamps.patch` and `.jpg`.

### Tools and sources
- shot-clash/tool (1): the clash tool. review/VERDICTS.md and its scripts (whole folder 3,117). shot-dip (102): evidence for dipstick and oil cap. shot-perf/v is large and only pictures: skip.
- Sources, not all easy to fetch twice: docs-photos 49, docs-parts 73, docs-chassis 56, docs-gearbox 5, docs-engine 39, docs-ecu 28, docs-cabin 39, docs-body 112, docs-fitting 99, refs 150, refs-gaps 89, critic-cabin 180, critic-finish 209, missing-parts, man 40, front-homework 40, takeoff-facts 11, audit-numbers 4 (sizes mostly from 19:10).
- Leave out `node_modules`, `.vite`, `dist*` and `*cache`. Some folders link to another folder's `node_modules`; run `npm install` in a copy that has to run.

### Backups of live before tonight's steps
In S, named in each handover. Never put whole old files back: later steps changed the same files. Take out only a step's own lines.

## 2. Next up
1. **Loading.** `H/shot-perf.md`, "The step for live next time". `mklG.sh NEW` puts it on today's live, `buildG.sh NEW BUILD` builds, `cutLive.sh` and `cutLong.sh` cut the line. Never put the version without `stepG` live: it failed the cut and sent about 7 requests a second. Smaller first view: 3,111 KB against 3,358 for live of 21:04. Not covered: late code of wiring, rebuild and fault finder panels; Firefox and Safari.
2. **Split pins.** Settled: two at the gearbox, one at the gear lever (clips 2 + 1, washers 4 + 1). Put in `H/ux-cards.patch`, then `H/counts.patch`, then `H/counts-docs.patch` from the project folder. The model draws two (L/scene/Gearbox.tsx:229, 231); the third at the lever still has to be drawn.
3. **Gearbox clashes.** `H/gbx.md` "Open, in this order". Not on live (source read: `clear.test.ts`, `pose.ts`, `bite.ts` are missing there). Live's items.ts, rebuild.ts and Driveshafts.tsx have changed since: keep live's lines.
4. **Take off.** `LATER` in L/data/takeoff/parts.ts holds coils, windscreen cover, wiper motor. A service worker must never run on 5199. Open facts: end of `research/takeoff-facts.md`.
5. **Loose pieces.** `NO_CARD` in `L/scene/find/clicks.test.ts`. Move the cards over, don't copy the folder.
6. **Part numbers.** Cable clip 54357-SF1-003 is held back: its second source is a Honda City. The shims 41441-PL3-A000 and -A00 differ between lists. Checked: 25 of the most ordered, 16 confirmed, 9 on one source, none wrong (`research/numbers-check.md`).
7. **Pump and column.** Order in `H/handbrake-canister.md`, last lines: plug, pump top with both lines over the tank and vent valve together, joint 10 mm to the left with its hole, then the notch with a finished edge. Apply `column-pump-draft.patch` before `pump-plug-draft.patch`. The vapour line has only 0.4 mm to the floor.
8. **Rear doors and roof.** Before live: merge, clash run, full tests, sizes, phone pictures, review.
9. **Phone start.** Ready-made copies (+1,161 KB) and holding hidden parts back (3 to 14%) were both a no. `H/shot-perf-early-copies.patch` is the answer: reviewer approved the code (`H/pre-review.md`, section 6). Put it in after the loading step (`live4b`), unchanged.
10. **Lamps.** `patch -p1` in the project folder. Only High was photographed. Look at the windscreen with the bonnet open and at the arches. The whole car gets about a tenth darker.

## 3. By area

### Gearbox and engine
- G2: `research/gearbox-audit.md` A1 items 2 to 4. G3: `H/gbx.md` "Open" 3. G4: `research/docs-rebuild.md` rows 238 to 254. G5: `research/workflows.md`, workflow D.
- N1: `panFront.test.ts` fails: rib W(-88, 90) to W(-88, 52) is 3 mm in the way of the pan bolt at (100, 76). None of it is on live (source read). `H/shot-engine.md`, round 5.
- N2: L/scene/engine/bolton/fuel.tsx. N3: `H/shot-bolt.md`, parts page B-47. N4: (1.498, 0.340, 0.149).

### Clips and tools
- C1: rear axle weight, 6 x 1.0 mm, 9.8 N·m, about (-0.942, 0.239, -0.201) and (-0.942, 0.239, -0.039), pointing down.
- R2: the four pairs are in `H/shot-numbers.md`, "Where pages disagree". Four more conflicts with live rows were found in `research/numbers-torques.md`; check there.
- R4: `H/fixings.md`, "Tools for the round 6 marks". 21 mm spanner at the dash's passenger end.

### Wiring and faults
- W1: `research/docs-wiring.md` section 16. W3: `H/shot-abs.md`. W4, W9: `H/shot-fault.md`. W5 to W8: `H/shot-ageing.md` "Later".

### Body
- F1: `stepP3.py`, `stepP4.py`; not on live (source read). F2: drier at z -0.366 to -0.403 runs into the frame upright, x 1.70 to 1.791, z 0.372 to 0.436; `H/shot-gap.md`.
- F3: `H/frame.md` "After that" 2 and the end of `research/frame.md`; strip in L/scene/interior/ScreenPillar.tsx. F4: S/frame/v/src/scene/frame/side.ts, function `even`; its triangle limit has to go from 66,000 to 69,000.
- F5, F10: `H/shot-trim.md`. F6: `H/fixings.md`. F7, F12: `H/clashes.md` section 5. F8: `H/shot-body2.md`. F9: `H/shot-gap.md`.

### Under the bonnet
- E1: seat at x 1.371; two solves gave 1.42 to 1.43 and 1.39 to 1.40, partly from the same photos. The neck is in engine/valveCover.ts.
- E3: throttle cable (1.11, 0.80, 0.40); wiper spindle (1.175, 0.994, 0.596). E4: `H/shot-ac.md`.

### Brakes, steering, suspension
- B1 to B3: `H/shot-susp.md`, end. B4: LINK_TOP (1.25, 0.5825, 0.55), LINK_LOW (1.3095, 0.29, 0.52); live kin.ts:39 has the old points (source read). B5: table in `H/shot-susp.md`. B6: (-1.670, 0.414, -0.470). B7: 50210-SAA-000 and 50211-SAA-000.

### Cabin
- K1: (-0.026, 0.331, 0.310). K2: `H/handbrake-canister.md`. K3: `H/shot-dash.md`. K4: `H/bootside.md`. K5: `H/shot-seat.md`. K6: `H/hvac.md`.

### Interface, looks, speed
- I1 to I3: `H/ux-find.md`. I6, I7: `research/workflows.md` sections 4 and 6. I8: "less motion" is read in AirWay.tsx, Stage.tsx, Rebuild.tsx and TakeOff.tsx, not in CameraRig.tsx (source read). I9: `MISSING` in L/ui/find/spots.ts:164.
- I12: `H/00-NEXT.md`, 23:02:02.
- I10, B13: `gbLowerPlate` in items.ts:157 is called "Clutch cover" (source read).
- L1, L2: `H/shot-fx.md`. L3: `DPR.phone` in fx/quality.ts, `SEAM_GAP` in geo/body.ts. L5: `H/shot-flash.md`; colour taken at the centre of each pixel, and the thin triangles (`SLAT_FORM`, dash/plastic.ts).
- S1 to S5: `H/shot-perf.md`.

### Dist
At 23:00 `dist/site` pointed to `v-20261231172447`. A release after that moves it. `v-20261231155900` was used by the comparison page on port 5376: stop that first.

## 4. Not settled by reading
G2; K4; L4; whether F6 to F10, N2, N3, E2, E3 and K1 to K6 still look the same after tonight's steps (carried over, not looked at again).
