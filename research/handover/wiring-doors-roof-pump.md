# Wiring: rear doors, roof, pump plug (wiring agent aa705690ef4fb1feb)
Written 31 Dec 2026, 22:43. W = /tmp/claude-1000/s/755234418129/scratchpad/show-wiring (scratch, may be cleared). Longer notes: W/NOTES.md.

## Live
- Front door wiring since 22:25:46. Backup W/backup-live-222546/src, undo with W/step12.patch.
- Engine lead ends since 22:36:00: the thin wire that ended in mid-air by the air filter was ours, as were three others. Backup W/backup-live-223600/src, undo with W/step14.patch. Not yet seen on live in a browser.

## Drafts, NOT live
### 1. Rear doors and roof: rear-door-roof-draft.patch (11 files, against live of 22:33; still applied without conflict at 22:43)
Working copy W/w20. Types clean, 478 related tests pass (wiring, wiring cards, fault finder, search). Pictures W/pics/r21, no page errors.
Drawn, all routes "Estimated" with the red line:
| Drawn | Basis | Guessed |
|---|---|---|
| Rear door loom, both sides | American car's harness outline: sleeve, then four plugs, one low in front, two in the middle, one high at the back | the way inside the door |
| Window motor plug | Honda rear regulator drawing: plug just below the motor. UK parts list has rear motors and switches | exact spot |
| Lock lead and plug | Honda rear door parts drawing, shown only for the double locking version; not known for this car | that this car has it, way, spot |
| Speaker lead, 2 pins | Honda manual: a 2-pin plug in all four doors | way, which side of the speaker |
| Switch plug | Honda rear panel page: plug behind the grip | way |
| Roof run between the two lamps, two plugs | Honda manual: places of the lamps, car without sunroof | the whole run and the plugs |
Not drawn: the roof harness's way down a windscreen pillar (side unknown on right-hand drive); the 10-pin join at the foot of the centre pillar; door-opening switches; aerial lead. The high brake lamp's lead in the tailgate is already live.
Touches (rear door): plastic sheet, and the trim's hidden edge at x -0.70 to -0.72, y 0.78. Nearest others: inner steel 0.7 mm, sheet's glue 1.9 mm, lock rods 2.3 mm, glass 5.2 mm or more. The lead starts inside the motor and the lock on purpose. Roof run: 4.8 mm or more from the lining.
Before live: merge, whole-car clash run, full tests, sizes, phone pictures, review.

### 2. Plug on the fuel pump: pump-plug-draft.patch (rearShapes.ts only; apply AFTER column-pump-draft.patch)
Working copy W/w21. Types clean, 80 tests pass (chassis, wiring, wiring cards, fault finder), incl. lines.test.ts that failed before. No picture taken.
- Place read from Honda's drawing SAA2E07A20326428301KBAD04 a second time, on its own: +33 forward, +16 right of the pump's centre, scaled on the 140 mm ring. The controls agent had +32, +15; used: +32, +15 (car x 0.224, z 0.015). About 5 mm; direction in the car about 15 degrees.
- Lead now runs along the floor at z +0.034 (was -0.052), grommet at x 0.279, clear to the right of the feed.
- Gaps: feed 14.6 mm, its fitting 13.4, lock ring 1.4, tank 7.4, floor 4.1 above the plug, console and handbrake more than 16. Floor crossing 1.2 where the lead leaves it. Nothing touches.
- Still wrong: Honda's drawing (KBAD02) takes the lead through a round cover over the pump, held by four screws, and its grommet looks to be behind the middle of the cover. The model has no such cover; the grommet's place stays estimated. Cover and grommet belong in the same step as the pump top.
- Vapour line gaps (0.4 and 0.7 mm) in the other draft are untouched and still block it.

## Photos that would settle most
1. Rear door with trim and plastic sheet off: whole inside, each plug, the sleeve's end.
2. Foot of the centre pillar with its cover off: the rear door's plug.
3. Both windscreen pillars with covers off, or the front edge of the roof lining pulled down: which side the roof wires use.
4. Top of the fuel pump under the console, cover on and cover off.

## 23:53: my look at pump-step.patch
**YES** to the path and to how the lead is written in rearShapes.ts. It replaces pump-plug-draft.patch (section 2 above, whose lane at z +0.034 ran through the feet of the gear lever's housing): do not apply that one any more.
- Path: over the cover, clip, grommet behind the middle, forward to the plug at (+32, +15): agrees with KBAD02 and KBAD04 as I read them. Lane z +0.002 between the housing's feet agreed. The way stays "Estimated".
- Written right: the picked line stays within 3.4 mm of the drawn lead, so inside the lead's own width or just beside it; colours and the 5 wires unchanged. Tightest bends 4.8 mm in the grommet and 4.4 mm before the plug (lead 4 mm thick): tight but hidden under the cover.
- Gaps measured: feed and vapour lines 4.9 mm, pump's ends 3.0, feed's fitting 3.5, lock ring 1.4, tank 7.4.

Two small corrections in rearShapes.ts, proven in my copy, please take them in:
1. `lid(286, 22), lid(272, 33)` -> `lid(286, 22, 3), lid(272, 33, 3.2)`: the lead cuts the cover's step at (0.276, 0.360, 0.031) and touches the clip.
2. `lid(186, 9, 3), lid(166, 2.5, 3)` -> `lid(186, 9, 3.4), lid(166, 2.5, 3.6)`: it cuts the grommet's rubber at x 0.17 to 0.18.
After both, only the passage through the grommet still meets (x 0.148 to 0.154): rubber and, hidden under it, the cover's steel. pumpCover.ts, not my file; harmless to look at.

**YES**, it goes together with rear-door-roof-draft.patch: live of 23:51, then pump-step.patch, then rear-door-roof-draft.patch, no conflict. Types clean; 58 tests pass (wiring, wiring cards, fault finder, lines.test.ts); with the two corrections types clean and 28 pass (wiring, lines.test.ts, incl. the carpet margin). No whole-car clash run and no full tests of the two together. Copy: W/w22 (with the corrections).
