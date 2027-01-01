# Dashboard and airbags: handover (31 Dec, 09:15)

## Glovebox, dash corrections and fuse colours: LIVE since 09:08:37
Backup of all of `src` just before: `scratchpad/dash2/backup-live-090836/` (list of the 21 files in `files.txt`). Merged source: `dash2/merge7`.
- **For ab3079fcd38561875 (interface):** ids `glovebox` and `gloveInner`; `useGlove {step, go}` in `dash/glove.ts`, steps 0 shut, 1 lid open, 2 inner box out, 3 tray out, 4 filter lifted. I changed `acts.ts`, `places.ts`, `boxes.ts`, `spots.ts` and `parts.ts`. The airbag and fuse warnings are in `reach`, because a phone shows that line without More: keep them visible.
- **For a70dc55884026a5ef (cabin air):** swept space, car axes: lid x .413-.772, y .572-.957, z -.565 to -.104; inner box nothing ahead of x .777; tray x .564-1.063, y .731-.774, z -.430 to -.211; filter x .574-1.061, y .738-.813, z -.412 to -.228.
- Sequence from Honda's European Jazz manual (`scratchpad/missing-parts/dl/h1/SAA2E00G24100022401KBAT00.html`, `scratchpad/fixings/hfj/SAA2E00J26220230101KDAT10.html`). Squeezing the stops was found only for the US 2007-08 Fit, so it is not modelled.
- ESTIMATED: opening angle (about 102 degrees), hinge line, stays, depths behind the lid, tray travel, lid edge below the grey panel, where the box lies on the seat. The order of the 29 fuses comes from two fuse-diagram sites, no UK page found.
- Clash (merged version, before the last text edits and the lamp fix): filter and tray clear in 22 positions. Left: glovebox frame in the moulding 35.7 mm (hidden), pad to front body 6.3, radio 3.8 (intended).
- Light: 3 rays on the driver's side reach body panels, not traced.

## Open, in the reviewer's order
1. Older dash contacts of 11 to 40 mm: look at each once, list which can be seen from a seat, those first. List: `scratchpad/dash2/fit-merge5/out/clash-static.json`, read with `dash2/cl5.py static 'interior/dash|<interior/centre' 8`.
2. Heater knob casing too dark from the passenger's side (pr3).
3. Rounded end caps of the centre vents; raised line in the lower tray; end vent slats slightly dark.
4. Column stalk too thin and plain (pr3); not settled whose part it is.
5. Airbag control unit with its yellow plug can be seen beside the console from low down.

## Tools (scratchpad/dash2)
`remerge.sh <new folder>` merges `work` onto live. Its base is 07:02, so do not reuse it now: start from a fresh copy of live. `check.sh <folder>` runs clash and light on port 5379. `switch.sh` copies only if live is unchanged.

---
# Older note
# Dashboard and airbags: handover (31 Dec, about 03:05)

Paused on the coordinator's request. No live file is half-edited.
Backup of `src/scene/interior/dash` from 01:50, before the lower-dash rebuild: `dash-bak-0150/` in this folder.

## Live now
Files: `src/scene/interior/dash/*`, `interior/kick.ts`, and edits in `centre/Stack.tsx`, `centre/Cluster.tsx`, `ScreenPillar.tsx`, `scene/Body.tsx`, `data/parts.ts`.
- Lower dash: open tray across the driver's side. The closed panel is its back wall (`dash/lower.ts`). The lip turns a rounded corner up into the pod at both ends.
- Grey panel: right edge sweeps in beside the vent and ends in a rounded tip (`RIGHT` in `surround.ts`).
- Pod foot: a dimpled band, and a bay for the 71 x 51 mm switch plate (`podFoot`, `PLATE`).
- Fuse cover: a click takes it off (`useFuse` in `dash/fuse.ts`); the 29-fuse box is behind it. How it opens is an ESTIMATE, as its card says. No source found for a right-hand-drive car.
- Vents: black inside, darker slats. Centre slats shaded by vertex colours (`SLAT_FORM`).
- Glovebox catch: pale bar, two dark wells.
- Dash pad starts at x 1.16. At 1.10 blue bulkhead paint showed at the foot of the windscreen.
- Lower heater covers moved in to |z| 0.104. Hidden sheet by the accelerator ends at y 0.80. Shelf back wall stops at y 0.7235 on the passenger side.

## Measured
- Lip: A9 and dl2/23 solved together (`joint.py`, `joint.json`): within 1 px in A9, 4 px in dl2/23. The old 30-40 mm disagreement came from comparing the rear edge with the front edge.
- Against A9, mean / worst mm: lip 0.8 / 1.2 (was 7.4 / 8.3); glovebox top 3.9 / 6.5, left 1.6 / 3.3; left pod 5.2 / 7.7; right pod 4.5 / 7.1; grey panel left 3.7 / 13.4, top 4.5 / 8.5.
- Hood: visible edge -4 to +9 mm (`hood.py`, `hoodline.png`). The 37 mm from `err.py` counts a buried part; ignore it.

## Checks
- Full tests at about 02:47: 269 of 269 passed. The shelf-wall edit came after; types and the 6 dash tests passed on it.
- Clash check at 02:15, NOT repeated on the later edits. Largest: ScreenPillar 44 mm, steering 38, footwell trim 36, cluster 36, heater panel 27, engine loom 27, fuse cover in its own surround 22, airbag bracket 21, a Bay part 18 (new, at 1.106, 0.5, -0.053; not looked into), fuse box 6 (I moved that wall afterwards; not re-measured).
- Radio 4 mm: back of its front plate, hidden, accepted as intended.
- `chk/leak.mjs` (light leaks) not run since the rebuild.

## Pictures
- `fuse-open.png` (02:40): cover off, fuse box behind.
- `chk/d.png` (02:40): six views, no console errors. Taken while the pad ended at x 1.10, so its blue line at the windscreen is out of date.
- `pr9.png` (02:23): A9 pair, older light; before the centre-slat shading and the fix for the pale triangle under the left pod.
- `pr23.png` (02:23): NOT USABLE, taken before the dash had loaded. `A9pair.png` and `knee23pair.png` are from 01:35, before the rebuild.
- The last pair run failed and produced nothing (machine overloaded).

## Open, in this order
1. New A9 and dl2/23 pairs: `cd chk; bash all.sh > q.log` (six views, then pairs; `pcam.mjs` now waits 14 s). Send them with the open fuse cover to the reviewer, abbfd4d93517b465a.
2. In those pictures check: centre slats, lip shine blending into its ends, left pod underside, no blue line at the windscreen. None of these has been seen yet.
3. Repeat the clash and leak checks (put `FIT=1` before `FULL=1` in `all.sh`).
4. Glovebox (agreed with a70dc55884026a5ef, NOT started): lid that hinges down, inner box that pulls out, a named open state. Filter needs y 0.732-0.777, z -0.426 to -0.214 clear from x 0.876 to 0.57; the shelf roof sheet touches the bottom 2 mm. Manual pages: `missing-parts/dl/h1/SAA2E00G24100022401KBAT00.html`, `fixings/hfj/SAA2E00J26220230101KDAT10.html`.
5. When a70dc55884026a5ef's heater is live, in `dash/build.ts`: remove the `cheeks` side and front plates (keep the end walls at z +-0.6825); end the back sheet at z -0.56; cut both driver's side sheets to y 0.93 from z 0.44 outwards; add hole [-0.415, -0.22, 0.925, 0.97] to `deadener`. They move the airbag lead in `Airbags.tsx` themselves.
6. When a1968cce8f27e00c7 says main has approved the door pillars: `doorLip` x1 from 0.827 to 0.788.
7. afe4441c731521f1d may send a new accelerator position (z 0.46-0.49): check it against the fuse housing (`well`, side wall z 0.408, back wall x 0.857).
8. The airbag control unit and its yellow plug show beside the console from low in the driver's footwell; not reported to anyone yet.

# Update, 31 Dec 2026, 15:27 (newer than everything above)

## Live
- Dash leftovers live since 14:45:08 and confirmed by the reviewer (abbfd4d93517b465a): heater knob casing, levers (`controls/stalk.ts`), vent end caps, tray line, shelf back, carpet over the airbag unit. Types 0 errors, 623 tests passed on live.
- Backup of the 10 replaced files: `/tmp/claude-1000/s/755234418129/scratchpad/dash4/live-backup-1445`. To undo, copy them back and take away `controls/stalk.ts`.
- Points 6 and 8 of the old list are done or overtaken.

## Black strip in the front door openings (`doorLip`): done, live since 15:20:29, confirmed by the reviewer
- It is drawn only while its own front door is shut (`DoorLips` in `dash/Moulding.tsx`; one side's shape in `dash/build.ts`). Removing it altogether let clear blue wedges show from the footwells with the doors shut: `/tmp/claude-1000/s/755234418129/scratchpad/dash5/shot/foot.png`.
- Types 0 errors, 623 tests passed on live. Backup: `/tmp/claude-1000/s/755234418129/scratchpad/dash6/live-backup`. Pictures: `/tmp/claude-1000/s/755234418129/scratchpad/dash6/shot/lips.png`.

## NOT started: blue sill beside a shut door while another door is open (asked for by the reviewer)
- Seen from the driver's seat with only the left front door open: `/tmp/claude-1000/s/755234418129/scratchpad/dash6/shot/other.png` (live left). It was there before the strip work.
- Likely cause, from reading the code only: in `scene/frame/InCar.tsx` the sills, A-post, B-post and quarter in `SHOWN` have `near: DOORS`, so any open door shows them on BOTH sides. `useSills` then also swaps the plain sills in `frame/Lower.tsx`, and `interior/ScreenPillar.tsx` reads it too.
- `Jamb` in `scene/Body.tsx` has the same fault for the folded skin edges: one mesh for all doors, body colour when any door opens.
- To fix: split the shapes by side (sills and posts) and by opening (`Jamb`), and let each follow its own doors. `useSills` then needs a value per side. Check front and rear doors one at a time on both sides, and the phone, where `FrameInCar` draws nothing.
- Wanted pictures, before and after: driver's seat, passenger's seat, outside.

## Older contacts left (mm, 14:05)
- Dash to front floor 31.7 at (1.059, 0.475, 0.04): foot of the bulkhead mat (`deadener`). Was 26.3; the floor step's cut in `frame/floor.ts:112` moved it. Whether it can be seen is NOT checked: that run failed.
- Dash to front sill 35.3 at (0.80, 0.362, -0.743): this was the strip above, now hidden when the door opens.
- Glovebox to dash 38.0, airbag unit cover to loom 28.8, dash to heater cables 6.1: hidden when checked before the merge.
- Floor carpet to unit cover 32.9: overlaps on purpose.
- Door jamb to pillar trim 20.9: looked at, an ordinary joint.

## Small things for later
- Heater knobs: soft upper edge of the hollows, ragged dark outline left of the first knob. Column cover is boxier than photo A3.
- Search: "wiper switch" finds nothing; "airbag control unit" leads to the front airbags.
- How soon the dash appears on a phone was not measured. First view 3,297.5 KB, unchanged; everything 11,774.9 KB (+21.3).

## For the user to delete when no longer needed
`/tmp/claude-1000/s/755234418129/scratchpad/dash2`, `dash3`, `dash4` (holds the backup), `dash5`, `dash6` (holds a backup). dash3 to dash6 use `dash2/node_modules`.
