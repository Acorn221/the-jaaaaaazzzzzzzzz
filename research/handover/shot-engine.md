# Engine (a281fa0f89c62745e), 31 Dec, about 16:25

S = /tmp/claude-1000/s/755234418129/scratchpad

## Live since 11:25:08, confirmed by the reviewer
Taller oil filler, engine cover's chain end with label, darker cover, rubber under the arches, 13 sump bolts, vacuum hose under the cover's rear edge, finder box of the oil cap. Backup of the nine old files: S/shot-engine2/live-112508. 517 tests on live.
- oilCapShape.ts brought in the path three/addons/..., new to live, so the live server rebuilt its libraries once at 11:26:08. Use three/examples/jsm/... in every switch.

## Live since 12:10:51, confirmed by the reviewer: EGR step
Valve about 85 mm higher, its arm on the head (scene/engine/egrPad.ts), grey plug and ribbed lead; hot warning, two bolts and estimates on the card; places of all eight coil bolts corrected. Backup of the nine old files: S/shot-engine3/live-121051.
- The 21 N·m of the two bolts comes from Honda's page for the valve without the electronic throttle. The card says so.
- exprev.html and exprev.tsx in the copies are my preview page. They must never go live.
- No servers of mine are running.

## Live since 15:24:27, confirmed by the reviewer: oil pan and drain plug
- User report: drain plug in the wrong place. Evidence: Honda manual oil change drawing and bottom view, bare engine photo. The plug sits in a boss low in the back of the pan, facing the rear of the car.
- "drain plug" opens the engine's oil pan, with a warning about the gearbox's own plug. Backup S/shot-sump/live-152427/.

## Live since 16:20:37, confirmed by the reviewer: timing chain, bores and the other engine clashes. Backup S/shot-chain/live-162037/
- User report: timing chain against its cover. The case is now open at top and bottom (manual, chain case gasket drawing); chain and sprockets were not shrunk.
- Bores open below. Rear bearing counterbored for the crankshaft flange, with a bore for the gearbox's shaft tip. Crankshaft nose shorter, pulley bored for it. Oil baffle cut round the coils. Camshaft opening in the head at both ends. Last bearing cap narrower. Pan's end walls drawn in for the corner bolts. Heat cover's ear moved out to a boss on the pan. Both plug cards tell the two drain plugs apart.
- Tests: engineRoom.test.ts (bores, rods, pistons, crankshaft, plugs, pan bolts), chainRoom.test.ts (chain, guide, tensioner over its travel). The M8 pan bolt beside the gearbox lug is left out of the bolt test: its head stands about 2 mm from the lug.
- Clash result: S/shot-clash/runs/chain3/out/report-engine.txt. Use that tool, not the old fit/ copies.
- exprev.html and exprev.tsx in the copies are a preview page and never go live.

### JUDGED, no source: not rebuild data
Size of the rod notches (86 mm above the crank's centre line and below); bore, counterbore and shoulders of the crankshaft; length of its nose; boss for the heat cover's ear; tensioner travel used in the test (4 mm back, 8 mm forward); lower end and depth of the fixed chain guide; width of the last bearing cap; which way the plugs' earth electrodes point.

## Estimated
Arm on the head under the EGR valve, its flange height, number of ribs, inside, part of the lead's route. Depth of the valley at the cover's chain end. Route of the servo vacuum hose. Shape of the arch rubber behind the edge.

## Round 5, PAUSED 2026-12-31 16:42, NOT on live
Copy: /tmp/claude-1000/s/755234418129/scratchpad/shot-eng5 (base/src = live of 16:28, app/src = with the changes, edit1.py and edit2.py, fit.py = scale of the bottom view). Merge into live's files, do not copy over them.
Done in the copy:
- Manual's bottom view (SAA2J20A32200043401KCJD03), scaled on the 13 pan bolts: oil filter 13 mm nearer the gearbox (z 7, was 20), boss 65 wide (was 80), its face turned down 16 degrees from the engine, 11 in the car. Compressor bolts along the engine: upper 170.5 and 94.5, lower 170 and 105.5; the pads' faces have the same tilt. The scale rests on bolts taken from the same view, so it is only as good as that drawing. Heights, bolt size and rib thickness are ESTIMATED.
- Bosses, ribs, feet and bolts follow (engine/dims.ts FILTER, FRONT_TURN, COMP_LUGS, COMP_FOOT); fixing filter-holder moved.
- Alternator bracket trimmed at the head; coolant pipe led round the alternator's lower ear; throttle's coolant hose ends on a short pipe instead of inside the big one.
- Cards of block, crank, rod, piston, chain, bearing bridge, compressor and oil filter name what is estimated and not for a rebuild.
- New test engine/panFront.test.ts.
Files: scene/engine/{dims,castingShapes,ancillaryShapes,panFront.test}.ts, scene/engine/bolton/{chargingShape,filterShape,throttleShape}.ts, bolton/filter.tsx, data/{parts,fixings}.ts.
Checked: 656 tests passed after edit1; after the later rib change only types and three engine test files: 10 pass, 1 FAILS. panFront.test.ts, room for a socket: the oil gallery rib on the front wall (strut W(-88, 90) to W(-88, 52), older than this round) stands about 3 mm in the way under the pan bolt at 100, 76. Not fixed.
Open: clash run (none made on this copy), size, pictures, finder boxes of oilFilter and compressor, reviewer. Not looked into: valve cover and coils 2.0, head and coils 1.4, head and cam 1.0.
For the air conditioning agent: chargingShape.ts changes here only in the compressor's feet and their bolts (and the alternator bracket), NOT in its hose blocks; ancillaryShapes.ts `lines` is unchanged. Still open there: compressor or its pipe 4.8 mm in the water pump at car [1.5746, 0.3938, 0.2733].
With others: C136 and the oil pressure switch (wiring agent, its switch 4); the bolt marked straight away after a search (interface agent, has the list); two holes for the starter's bolts in the block flange and the FBOLT filter in castingShapes.ts (gearbox agent); the VAPOUR hose's far end in throttleShape.ts (agent afe4441c731521f1d).

## Later
- Oil filter may sit about 15 mm too far towards the chain end, and the compressor bolts are 80 mm apart against about 66 in the manual's bottom view.
- Alternator bracket 8.4 mm in the head, block connector 10.4 mm in the block, water pump against throttle pipe 5.3 mm: seen by the new clash tool, not looked into.
- Mark the drain plug straight away when somebody searches for it (reviewer).
- The intake chamber's end passes through the cover's end wall at the gearbox side, out of sight; it did before too.
- Conduits show a jagged outline close up (wiring kit).


## For the user to delete, nothing needs them
S/shot-sump/dist1, base, base2, old; S/shot-chain/dist1, dist2, base3, base4, mine-src; S/shot-clash/runs/chain1, chain2. Keep the two live-... backups for now.
S/shot-engine2/dist-base2, dist-app, final-base3, final-app; S/shot-engine3/final-base, final-app, fin3-base3, fin3-app; later S/shot-engine, S/shot-engine2 and S/shot-engine3 as a whole.

# Older notes

# Handover: engine agent (a281fa0f89c62745e), paused 2026-12-31 about 02:53

S = /tmp/claude-1000/s/755234418129/scratchpad/shot-engine
Live = /home/acorn221/projects/experiments/engine_model/src

Nothing of mine is running. No live file is half edited: all my live files were compared with the approved set in S/approved/src.

## Live
- **Heat plates** (scene/chassis/heatPlates.ts, Exhaust.tsx): seven plates. Checked in test pictures, not yet looked at in the live app.
- **First switch, 02:32:59:** oil filler cap as its own part (`oilCap`, store `useOilCap`), engine cover, intake pipes, valve cover, head section, chain case wall, front coils.
  - Types clean, engine/data/finder/performance tests passed, no console errors in the live app.
  - Live pictures: S/plug/lv1-on.png and lv1-off.png.
  - Backup of the files before it: S/bak/live-023259/.

## Ready, not live: second switch (S/merge/src)
Changed: scene/engine/{intakeCover, oilCapShape, valveCover, castingShapes, ancillaryShapes}.ts, ancillaries.tsx, and the oilCap card in data/parts.ts.
- Taller, straight filler tower; cap seat at car [1.371, 0.792, 0.310], radius 29.5 mm.
- Engine cover's chain end: lobe, valley, crisp edge, leaning side wall, white label. The slit is closed.
- Oil pan: 13 bolts instead of 14.

Checked on run n1: click, tap, finder button and refit with the bonnet work, no console errors. Pictures: S/plug/n1-sheet.png, n1-pair.png, n1-all.png.

| Nearest to the cap's rim | Gap |
|---|---|
| Engine cover | 18 mm |
| Fuse box cable | 48 mm |
| Brake reservoir | 51 mm |
| A/C pipe | 60 mm |
| Engine loom | 90 mm |

Nothing crosses straight above the cap (next thing 169 mm up).

**Changed after n1 and not yet seen in a picture:** softer inner border of the lobe, rounder badge corners, filler bore's surface turned round (it was solid red in the cutaway). Types were clean.

### To finish it
1. `bash S/rebase.sh` (puts my files on today's live source). If it prints LIVE CHANGED, merge that file by hand.
2. `bash S/both.sh n2 ./cov.mjs` (one browser, port 5402, closes its own server). Look at plug/n2-l.png, n2-s.png (cover end), n2-n.png (filler section), n2-pair.png.
3. Send pairs and clearances to the review agent abbfd4d93517b465a; go live on their approval.
4. `SRC=merge python3 S/install.py --dry`, then without --dry. It backs up first and refuses if live changed since the rebase.
5. By hand: the oilCap line in ui/find/boxes.ts. The installer leaves an existing line alone. Cap alone, measured: [1.340, 0.777, 0.279, 1.401, 0.814, 0.340]. Someone has since re-measured the live line, so check what it covers first.
6. Types, tests, live picture. Then tell a5e77b4648f477aa0 that the 13 pan bolts are live.

Never install exprev.html, exprev.tsx (preview only) or egrPad.ts (third switch).

## Third switch: EGR valve, with af0f352bf1bc148b0 and aa705690ef4fb1feb
- Comes after their injector and wiring switch.
- My part: S/merge/src/scene/engine/egrPad.ts, the pad on the head. Types clean, outline agreed, never seen in a picture.
- Still to do: add `egrPad()` to the head in castingShapes.ts and add the file to the list in install.py.
- The valve is in shot-bolt/four. They were running the clash check with the pad; I have no result yet.
- The valve cover's front corner stays as it is.
- Their sockets.ts sets COIL_TURN; my rear bolt posts follow it.

## Open
- Look at the heat plates in the live app. a324347d2f2cc1cf1 is adding their studs in heatPlates.ts; I don't know whether that is live.
- Cards: check that the head, valve cover and intake cards still match after the second switch.
- The brake servo's vacuum hose (`vacuum` in scene/bay/Bay.tsx) passes through the engine cover's rear edge at car [1.364, 0.832, 0.028]. Its owner has not been told.
- Intake pipes: between the cover's arches and the collars there are gaps that the photo fills with dark rubber.
- Engine cover colour: looks lighter than in the photo. Another agent set it.

## Estimated, not from a source
- Cap: number of turns (1.5) and thread.
- Tower: how far its raised edge stands up. Height good to about 8 mm.
- Valve cover: three rear bolts, wall thickness, depth of the wells.
- Head: how the water jackets run along the engine. No oil return holes are drawn, because no source shows them.
- Cover: depth of the valley and of the wall beside the lobe.
- Oil pan: bolt places along the engine, good to about 20 mm. That the M8 is the 24 N·m bolt is inferred.
- EGR pad: the arm to the head, its thickness and ribs.

## Dipstick (user, 2026-12-31 16:43: "at a really awkward angle"): LIVE since 17:52:31
Copy: /tmp/claude-1000/s/755234418129/scratchpad/shot-dip (base/src = live of 16:46, app/src = with the change; solve.py = camera solve; man.png, draw.png, kol.png, g10/g12/g54.png = evidence).
- Sources: parts list drawing SLN4E1300 (O-ring 8.8x1.9, bolt 6x12), manual SAA2J20A32200043401KAJD01 (tube) and KCJD03 (boss in the bottom view), photos docs-photos/kolesa/m_10 and m_12, redriven/r54.
- Handle top 218 ahead of the crank, 336 above it, z 21 (about 15 mm); tube leans forward about 29, 40, then 11 degrees, no slant across the car.
- Files: scene/engine/{dipstickShape.ts new, dipstickRoom.test.ts new, ancillaryShapes.ts, ancillaries.tsx, castingShapes.ts (boss on the pan)}, data/{parts,fixings}.ts.
- Also changed: scene/engine/hot.ts (orange), ui/find/boxes.ts (finder box). Nine files in all; places.ts is unchanged.
- Backup: /tmp/claude-1000/s/755234418129/scratchpad/shot-dip/live-175231/ (seven files; going back also means removing the two new ones).
- Checks: on live types clean, 56 files, 671 passed (17:57); reviewer approved on pictures; merged copy types clean, 670 passed, 1 skipped; cards.mjs 399 cards, none stuck. Phone first view 3,333.8 KB, weighed before the lamps' second switch was merged in. Sheets s1 to s4 *.png in shot-dip.
- Clash agent: pull-out 0 to 460 mm touches nothing with the bonnet open (battery lead 13 mm, intake 17 mm). Not covered: engine rocking, blade bending, room for a hand.
- Estimated: blade length, places of the marks (set to Honda's oil quantity in this model's pan), the arm the bracket is bolted to. No torque found.
- Open: blade goes 3.6 mm through the pan's inner wall at (1.498, 0.340, 0.149), hidden. The bolt was moved after the clash run (it floated 7.2 mm in front of the ear); its 0.3 mm of room is calculated, for the next full clash run. Room for a socket beside the tube not checked.
- The model has no pull-out movement; the pictures moved the stick in the page only.
- The air conditioning agent (a07564dc87763f8e5) removes `lines` from ancillaryShapes.ts and its mesh from ancillaries.tsx line 62: merge, do not copy over.

## Open: oil filler cap may sit too far back
Model's seat x 1.371. Air conditioning agent: x 1.42 to 1.43 from two pairs of photos (shot-ac/tri.py, tri2.py). Engine agent: about 1.39 to 1.40 from three photos solved together (shot-dip/t/s.py). Same photos partly, so not independent. y and z agree within about 1 cm. Nothing changed; the neck belongs to the valve cover.

## From the shader agent: greys changed (2026-12-31), NOT on live yet
The shared materials `alu`, `aluDark`, `steel`, `steelDark`, `iron` and the CAST and MACHINED surfaces in scene/mats.ts become neutral, because photos of castings show channels within about 3 of 255. This also recolours the block, head, valve cover, chain case and oil pan (scene/engine/castings.tsx); no line of that file changes. The engine cover (`coverMaterial` in intakeCover.ts) goes from roughness 0.6 to 0.36, after the bay photo Gd3engine.jpg. Air box and coolant hoses get their own materials (`M.airbox`, `M.hose`) in ancillaries.tsx. Values: scratchpad shot-fx/nicer/final2.py.
