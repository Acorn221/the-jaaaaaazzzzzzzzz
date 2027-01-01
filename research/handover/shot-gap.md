# Front of the body: state (lamps agent, 31 December, 21:25)
S = /tmp/claude-1000/s/755234418129/scratchpad (temporary folder). Levels: measured = through a fitted photo camera; judged = by eye.

## Live
| Time | What | Backup |
|---|---|---|
| 15:50:33 | Body gaps, first part | |
| 17:41:04 | Shut lines and bonnet | S/shot-gap/backup-live-174104 |
| 18:29:41 | Crash bar can be picked; bolts freed from the sheet | S/shot-gap/backup-live-182941 |
| 21:23:15 | Strap beside the lamps, lamp bolt, washer cap's place, lower crossmember, bumper beam, sill joint and strip, bumper pocket, two cards. 15 files | S/shot-gap/backup-live-212315 |
| 21:40:14 | Washer cap's colour, one value in scene/bay/Bay.tsx (`washer`) | S/shot-gap/backup-live-214014 |

To take a step off again: remove only its own lines, never put whole old files back, because other steps have changed the same files since. The 21:23 step's own lines: `diff -r S/shot-gap/live_merge26 S/shot-gap/merge26`.

Checks of the 21:23 step: full tests passed on live as of 20:46 (that run printed 2621, but it counted two older copies of the source as well; about a third of that is real); 667 for the touched areas on live as of 21:08; types clean on live. Sizes, measured by the wiring agent on live with this step in it: 3,377 KB for the phone's first view, 262 thousand triangles. Clash run S/shot-clash/runs/shot-gap, on live as of 20:33, with a slightly steeper pocket than the final one. Not checked: clashes with the wheel and corner parts that went live after 20:33.

## Open
Small items are in TODO.md: F1 (washer cap's rim and point), F2, F7, F11, F12. The big one is F3:
- Condenser parts: sizes, part numbers and photos in research/front-homework.md, section 5. By its measured size the drier (passenger's side, z -0.366 to -0.403) runs into our frame upright (x 1.70 to 1.791, z 0.372 to 0.436). Solve that first.
- Scene/fx/ScenePass.ts from 17:41: a quiet timing run was to decide whether it stays (limit 0.5 ms on High, nothing on phones). The file has been changed by others since, so do not put the old one back.
- Bonnet's rear corners touch the wing edge by about 5 mm for a moment while closing (F6).
- Dashboard's end plate, 11.9 mm: what touches it is the hidden dark strip behind the shut lines (`seals` in geo/body.ts), not the wing's painted skin.
- Small, hidden, from earlier runs: plates through the lower opening's rim 7.5 left and 4.4 right; strip above the grille in the top blade 7.5; windscreen cover's own pieces 8.1.

## Where things are in the code
- geo/body.ts: `POCKET`, `crease`, `pocket` (bumper pocket); `SILL`, `sillJoint` (sill). A pressed line needs one more scored line about 0.8 mm outside it on each side, or its tilt spreads over the large triangles beside it as pale patches.
- scene/bay/nose.ts: `PLAN` (strap edges), `radiatorFrame` (crossmember is `cross`), `bumperBeam`. Keep about 4 mm from the ABS unit.
- scene/bay/Nose.tsx: the crossmember is drawn twice, black behind the bumper and in dull body colour once the bumper is off.
- Lamp bolt: scene/body/lamps/mounts.ts, its mark in data/fixings/outside.ts. Boxes for the finder in ui/find/boxes.ts.
- Anything fixed to the bumper cover in scene/body/Front.tsx belongs inside the group with userData.on = 'bumper-cover', or it stays hanging when the cover fades.

## Tools in S/shot-gap
- `rebase.py BASE MINE OUT`: puts my changes on a fresh copy of live. `golive.py BASE NEW [go]`: guarded copy with backup; stops if live has moved in one of the files.
- `pocket.mjs`, `corner.mjs`, `steel19.mjs`: pictures. Wait at least 3 s after a pick before a picture.
- Photos and cameras: research/photos-front; real pocket: S/shot-ext/cmp0/fl_front.side.png.
