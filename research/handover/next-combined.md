# Ready patches tried together (31 December 2026, 23:53 to 23:57)

**Result: all ten fit together. Types clean, full tests 1287 passed, 1 skipped, 0 failed (84 files).** Nothing was put on live.

Copy: `/tmp/claude-1000/s/755234418129/scratchpad/audit-cards/combined` (temporary folder, can be cleared). Base: live as copied at 23:53:13, checked equal to live; last change there 22:56:20.
The exact patch files used: `/tmp/claude-1000/s/755234418129/scratchpad/audit-cards/combined-patches`. Log: `/tmp/claude-1000/s/755234418129/scratchpad/audit-cards/final/combined.log`.

## Order and folder

Run `patch -p1` in the folder named here.

| # | Patch | Saved | Folder | Fit |
|---|---|---|---|---|
| 1 | ux-cards | 23:52:36 | src | clean |
| 2 | counts | 23:44:27 | src | clean, one piece found 28 lines lower because ux-cards comes first |
| 3 | counts-docs | 23:44:27 | project | clean |
| 4 | steering-joint | 22:59:42 | project | clean |
| 5 | axle-weight-nuts | 23:13:10 | src | clean |
| 6 | tailgate-hinge-text | 23:15:03 | src | clean |
| 7 | pump-step (with both corrections in rearShapes.ts) | 23:53:09 | project | clean |
| 8 | rear-door-roof-draft | 22:41:42 | project | clean |
| 9 | bonnet-hinge | 23:47:56 | src | clean |
| 10 | shot-takeoff-next | 23:51:34 | project | clean |

If a patch is saved again after the time above, try it again: this result is only for these versions.

## Left out on purpose

shot-perf-early-copies, shot-takeoff-regulator, dash-notch-draft, shot-fx-gentler-lamps, column-pump-draft, pump-plug-draft (replaced by pump-step).

## Production build of the combined copy (23:57:46 to 23:59:53)

Within all limits. The size test that was skipped passes on this build (4 of 4 in budget.test.ts).

| First view | All ten patches | Release on 5200 | Limit |
|---|---|---|---|
| Phone, KB | 3,336 + 31 loading picture = 3,367 | 3,355 | 3,500 |
| Phone, triangles | 253,500 | 252,800 | 300,000 |
| Full, KB | 5,779 + 31 loading picture = 5,811 | 5,808 | 7,500 |

The build makes no loading pictures of its own (release.mjs does), so their size is taken from the release. Everything together: phone 12,660 KB, full 19,399 KB, without them.

**Pictures at ?quality=phone**, the same five from the release on 5200 (top row) and from this build (bottom row): `/tmp/claude-1000/s/755234418129/scratchpad/audit-cards/pics/both.jpg`; single ones in `/tmp/claude-1000/s/755234418129/scratchpad/audit-cards/pics/combined`. No page errors, console errors or failed downloads.

- First view, cabin with wiring, gearbox: no visible change.
- Bonnet open from the front: it opens much further, as bonnet-hinge intends (about 85 degrees, was 49).
- Front bumper card: a change of 0.05% of the picture, at the scuttle and bonnet.

## Clash run (1 January 2027, 00:17 to 00:28)

**Result: nothing new that shows, and nothing that needs a fix before these go in.** Live and the combined copy were read and compared the same way, from 0.6 mm.

Positions: whole car at rest, springs up and down, steering left and right, bonnet opening to fully open, all doors and the tailgate opening (14 positions); bonnet opening and closing in fine steps (39); wiring view on, everything shut.

**New or worse, not intended**

| Pair | Combined, mm | Live, mm | Seen? | Patch |
|---|---|---|---|---|
| Electric steering housing's clamp, rack gaiter | 12.6 | 9.7 | hidden | steering-joint |
| Electric steering housing, steel part of the rack (x 1.129, y 0.307, z 0.211) | 9.4 | 8.1 | hidden | steering-joint |
| Bonnet hinge, body half, through the wing's inner sheet, both sides (x 1.155, y 0.912, z 0.635) | 7.0 | 6.5 with the old hinge | hidden: behind the arm and the scuttle's end, not seen in close pictures with the bonnet open | bonnet-hinge |
| Pump: hose boss on the lid, lock ring (x 0.178, z -0.045) | 3.2 | none | hidden under the cover | pump-step |
| Bonnet frame, rear seal | 2.9 | 1.2 | hidden, only while shut; the seal is pressed here | bonnet-hinge |
| Bonnet frame, black strip under its rear edge | 2.9 | 2.3 | hidden, only while shut or nearly shut | bonnet-hinge |
| Bonnet frame, black body part at the rear corners (x 1.222, z 0.652) | 1.8 | none | hidden, only seen in the fine steps | bonnet-hinge |
| Tank's vent hose, rim of the valve beside it | 1.7 | none | hidden | pump-step |
| Wiper frame's rubber foot, sloping shelf | 1.2 | none | hidden | bonnet-hinge |
| Bonnet frame against two of its own parts | 0.8 and 0.6 | none | hidden | bonnet-hinge |
| Fuel line, bulkhead mat (x 1.136, y 0.684, z 0.200) | 0.6 | none | hidden | pump-step |

**New, intended**

- pump-step: lines in their clip (6.0) and connectors (4.0, 3.9), cover screws through the floor (3.9), lead through the cover's grommet (5.3, wiring view), grommet on the cover (1.4), vent hose on its joint (0.8).
- steering-joint: grommet on the floor sheet (1.2).
- bonnet-hinge: pin in its eye (5.5), bolt through the wiper frame's foot (4.0).
- rear-door-roof-draft: leads at the trim's hidden edge (6.2; front doors on live 5.8), through the plastic sheet (3.9; front 2.4), into the window motor (2.8). The roof run touches nothing in the roof.

**Better:** 12 pairs gone, 14 smaller. Gone: the pump lead through the gear lever housing, and the old scuttle and hinge covers in the way of the bonnet. Smaller: bonnet stay against the bonnet, 11.5 to 6.0; steering housing against the rack's end, 26.5 to 20.1.

**Same:** the filler hose by the spare wheel tray reads 9.4 (live 7.0), and the wiper frame's rubbers 11.1 (10.8). The hose lies where it did, within 1.3 mm; the reading depends on how the tube is divided.

Full lists: `/tmp/claude-1000/s/755234418129/scratchpad/shot-hand/clash/runs/live/out` and `/tmp/claude-1000/s/755234418129/scratchpad/shot-hand/clash/runs/comb/out` (temporary folder). To repeat the comparison, in `/tmp/claude-1000/s/755234418129/scratchpad/shot-hand/clash`: `python3 diff.py whole` or `python3 diff.py swing`.

## Not checked

- Only five pictures at phone size, in a desktop browser. Not seen: a wide screen, High, the gearbox rebuild, and close up: the bonnet hinges, pump, rear door and roof wiring.
- Clash run below: not the take-off views, seats, glovebox, handbrake travel or half-open windows; rear doors only in three positions.
- Fitting and passing tests is not the reviewer's approval of each patch.


## The reviewer's four points on shot-takeoff-next (1 January, 00:44)

`shot-takeoff-next-fixes.patch` goes on top of all ten patches, inside `src` with `patch -p1`. Types clean, 17 take-off tests pass. Not looked at by the reviewer, no full test run.
- In: wiper and cover steps seen from the front, the rubber seal comes off in its step, the clip sentence, and "Already off" says "front 4 coils".
- Open: in the coils' last step the lifted rear coils are still hidden behind the edge of the scuttle. They need to come up and forwards, or the view has to move (`coils`, step `rear`, in data/takeoff/parts.ts).
