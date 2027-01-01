# Doors: handover (paused on the coordinator's request)

## Live (src/)
- Task A: doors open to 70 degrees front, 68 rear (hinges.ts, doors/fittings.ts, doors/steel.ts).
- Door opening switch, complete, 24 files, together with the frame agent's painted steel. Approved by the review agent from pictures; not yet checked by anyone on the live page.
  - body seal, pillar cover, labels, buffers, plugs (doors/weather.ts, doors/Marks.tsx), strikers and hinge bolts in zinc, painted fold (Body.tsx `jamb`)
  - rear card's straight front edge, inner lever, switch tray, speaker dish, tapered window frame end, drain holes read from SIDE
  - handle bowl rings are in geo/body.ts, put in by its owner
- Old versions: before-openings/ (new files: new-files.txt). Restoring them would undo later edits by others: diff first.

## Ready to look at, NOT live: mine2/ (4 files, base in mine2.base/)
- weather.ts, Doors.tsx, fabric.ts: the seal springs back to a fat bulb, groove and lip as its door opens (morph), with a satin sheen. For the review agent's point 1.
- fittings.ts: pleated wiring boot with a cup on the door. Point 3.
- Types clean. Geometry check clean of new metal contacts. No picture seen yet.
- Next: `bash stage2.sh` (copy of live + mine2, types, server on 5243), `node v2/pics.mjs v2/seal.json v2/n1`, compare with critic-cabin/dl2/18 and 21, then `bash install.sh` (dry run, stops if live changed) and `bash install.sh go`. Stop the 5243 server after.

## Open
- Live page: pictures and overlap check never ran (browser queue). `URL=http://127.0.0.1:5199 node v2/pics.mjs v2/pairs2.json v2/live q21,q18,foot,shut`, then `node v2/l_clash.mjs`. The task A live check is also still missing.
- Browser swing check (v2/f_swing.mjs R and L) not repeated since the seal and new card edges; the Node check (v2/full2.ts) was.
- Blue specks by the front lock knob and behind the armrest; low on the far side (the frame agent offered to take that one).
- Item 32: pocket length and card grain were not changed. Item 18: rockers have dots only, no AUTO mark. Neither these nor items 11 and 25 have been reviewed as pairs.
- Item 21: faint patches in a long-lens picture from 2.8 m, taken before the extra ring at 0.675, not explained.
- Seal touches the front door's steel at one spot by the upper hinge (x .77, y .81), first 17 degrees.
- Full tests before the switch: 267 of 269; one time limit (passes alone), one list of others' parts, since added by them. The 78 related tests passed on the installed files.
- Perf agent not told: new always-drawn meshes body-seal and pillar-cover on each side; new builders doorSeal and jambMarks.

## Turn 3, 2026-12-31 09:22 to 10:30 (doors agent a9338080112f5fd3c)
State: finished files wait in shot-door/turn3/ready (6 files, sums.txt). NOT live until the reviewer clears them. Base snapshot: shot-door/turn3/base2.
- Seal: springs back as its door opens (morph shape, component Weather in body/Doors.tsx). The earlier unreleased version stopped the page drawing: a mesh needs updateMorphTargets() after React gives it its shape.
- Pressed seal now reaches the door (1 mm) and the trim's edge; door steel by the upper hinge no longer touched at any angle.
- Causes of the blue: bulb held short of the door and trim; steel dished by the window behind the pane; front frame foot 4 mm deep; pillar cover ended below the moulding; window strip 7 mm off the card.
- Trim outlines moved out by up to 8 mm low down (within the 10 mm reading error).
- Roof flange seal: not started. frame/InCar.tsx still holds back the roof rail and windscreen pillar; frame.md lists no finished files for them.
- Left: a thin blue line low beside the folded rear seat; blue at the foot of the centre pillar x -.38 to -.17, y .26 to .30, z .64 to .73 (floor or sill, not a door part).
- EST: lean of the bulb (14 mm at most), depth of the frame foot, boot pleats.

### Update 11:07: LIVE since 10:59:40
- Seven files (the six above and perf/builders.ts). Backup: shot-door/turn3/before-live. The "NOT live" line above is out of date.
- Seal split in two: doorSeal (shut, first view, 44 KB, 37 on phones) and doorSealOpen (203 KB, fetched when a door first moves).
- Types clean, 515 of 515 tests on live. Swing of all four doors clean of steel on steel, run on the identical merge.
- Later: blue by the lock knob seen from above; step where the cloth ends under the window strip; black squiggle above the lower front hinge pin; thin blue line beside the folded rear seat; door frame against black trim by the mirror up to 11 degrees; roof flange seal.

### Roof seal: what it needs (message from the frame agent a1968cce8f27e00c7, not checked by me)
- The painted roof rail is ready: outer.roofRail in scene/frame/geo.ts, not shown in the normal car yet. research/frame.md, last section: edge points for the seal every 60 mm (right side), what is sourced or estimated, four steps to show the rail.
- Go live together: rail, seal along the roof, removal of the wide black strip in interior/ScreenPillar.tsx, and the lining edge, which ends 5 to 10 mm short in places (lining is not a door file).
- Keep outer.aPillar hidden: its inner edge is crumpled.
- Not started. Needs a turn from the coordinator.
