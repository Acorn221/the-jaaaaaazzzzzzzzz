# Handover: suspension and brakes (a566248cd07c71898), paused on the coordinator's request

Work folder (T): /tmp/claude-1000/s/755234418129/scratchpad/shot-susp

## Done and live
- Wheel 6J x 15 ET53, hubs, discs, calipers, hoses (02:44): `chassis/wheel/geo.ts`, `chassis/corner/geo.ts`. Full run after going live: tsc clean, 269/269.
- Arch liner: splash sheet inner face at z 0.461 (`SPLASH_Z` in `chassis/geo.ts`), rail cover 0.3 mm off the rail from about x 1.40 to 1.52 (`Chassis.tsx`). Before, the tyre went 5.5 mm through the sheet and 0.8 mm into the cover at full lock.
- `chassis/corner/kin.test.ts`: real full lock everywhere; in the rail test also tread blocks and splash sheet. Edited again after 02:44: tyre to rail limit back to 1 mm, now measured to the rail as drawn (7 mm corners), plus a new limit of 10 mm at ride height. This file passes 10/10 and tsc is clean; the FULL suite was stopped before it finished after this last edit.
- Backups: T/before-live3 (state before 02:44; `kin.test.v2.ts` there = the 02:44 test file).
- a5e77b4648f477aa0 has moved the fixings markers. Card notes for brakes and wheel are in parts.ts (coordinator).

## Open: tyre to rail at full lock and 70 mm bump
Tightest at x 1.449, y 0.412, tyre radius 277, half width 80; outer wheel. Gap to the rail as drawn: 14.0 at ride height, 8.5 at 30 bump, 4.9 at 50, 3.1 at 60, 1.3 at 70.

| Input | Value | Source | Error | Worth at 70 bump |
|---|---|---|---|---|
| Lock, outer wheel | 34 deg | Honda, "reference"; inner 38 +-2 | about +-1.5 deg (inferred) | 3.9 mm per deg |
| Bump travel | 70 mm | NONE found | unknown | 1.6 to 1.8 mm per 10 mm |
| Rail outer face | 485 mm | scaled off chart LEAD90; a1968 agrees | +-3 | 3.0 |
| Rail lower corner | 7 mm drawn | chart suggests 12 (inference; hole c4 rules out a flange) | - | +0.6 with 12 |
| Tyre section | 185 drawn | listings mostly 7.6 in (about 193) on a 6 in rim | - | -2.3 at 194 |
| Steering axis (ball joint z 0.662) | photo | +-10 to 12 | 1.5 per 10 mm |
| Camber | 0 | Honda | +-1 deg | about 1 |
| Track | 1440 | Honda | not stated | 1 per mm each side |
| Toe in bump | 0.06 in | Honda says slight toe-out, no figure | - | helps a little |

- Weakest: bump travel (no source), then lock angle (biggest effect). No single wrong figure found.
- With the corrections that have some evidence (corner 12, section 194, plan angle 34): 13.4 at ride height, 0.8 at 60, -1.2 at 70. So better sourcing makes it tighter, not looser.
- Cross-check, Honda's 14 inch set-up (175 tyre, track 1455, outer 36 deg) in the same model: 18.9 at ride height, 4.8 at 70. Same order, so nothing grossly wrong.
- Not decided: draw the tyre at its real 193 mm section? It changes the look and costs about 2 mm here.

Card text wanted (wheel), add: "At full steering lock with the suspension fully compressed, the model leaves only about 1 mm between tyre and side rail. A real car should have more. Honda's suspension travel is not published, so this is unresolved."
Card text wanted (brakeF), add: "The 3 mm gap between caliper and spokes follows from estimated shapes."

- a1968 was told yes to the 12 mm corner in rail.ts. When live: change `c = 0.007` in the rail test in kin.test.ts to 0.012.
- a324 was told the inputs stay and the wall can go ahead.

## Ready, not live: anti-roll bar link, 300 mm
Search only, nothing drawn. 3626 positions, results in T/l8/l.txt, script T/axis/zl.test.ts. Best: LINK_TOP (1.25, 0.5825, 0.55), LINK_LOW (1.3095, 0.29, 0.52): 28.6 mm clear (caliper pins) over +-70 travel and full lock. Next best: (1.24, 0.5825, 0.54) / (1.3036, 0.29, 0.52), 28.5.
The best one is near the edge of Honda's 2001 picture (top 1.23, 0.57, 0.525; bottom 1.33, 0.29, 0.523; +-20). Ball centres at 300 apart is my reading of "300 long".
Still to do: reroute barArm to the new end and check it, link bracket on the strut, rod 10 mm, picture against the photo.

## Not started
- Rear beam about 40 mm forward, spring seats: with a1968 (rails, seats), a281 (exhaust heights), a324 (brace, handbrake cable); rerun cable.test.ts.
- Bolt and bracket against a1968's subframe pad when it is live. Lower steering joint: afe4 will say.
- Ball joint x (photo 1.256, caster gives 1.220).

## Running
Nothing. All my servers, browsers and test runs are stopped. Copies in T (l7, l8, live7, dist*) can be deleted, except T/l8/l.txt, T/axis, T/before-live*.

## Evening of 31 Dec 2026: rear axle and front liner, in S/shot-susp/n2 = n1 merged three ways onto live of 19:41 (n2-live-src). NOT on live
Written; the 6 tests in rear.test.ts and cable.test.ts pass. So do arch.test.ts (strut and spring at least 8 mm clear of the liner over full lock and travel) and lines.test.ts. Open: clash run `susp-n1` (reads n2), pictures from the app, merge again onto the then current live and with the ABS agent's step 2 (never copy Pipes.tsx whole: only the `cables` line is mine), full tests, build, reviewer.
- Beam (geo.ts `section`, `channel`, `beamEnd`): channel open at the top with the weight inside (DRAWING 22501); outline from photos 28 and 30, drawn over photo 30 it agrees at front, rear, both ends, holes and weld line (over30.py). EST: wall height, sheet 3 mm, droop 13.4 degrees, the weight's size and place.
- Its ends belong to the arms; the middle twists between the two arm angles (`twistBeam`).
- Arm's nose follows the bracket's slant, bracket open to the rear, bush sleeve 34.8 mm radius (EST) for 3.2 mm to the rail.
- Caliper's hose end (`union`) slides with the caliper body. The hose itself does not follow (up to 0.8 x PAD.gap).
- Handbrake cable: FLEX_L 0.335, other direction at the floor clip, last fixed points in Pipes.tsx; clips unchanged. Handbrake agent told.
- Front liner cut open round the strut (`STRUT_GAP`, EST outline; PHOTO omec a_04 to a_14 show steel there).
Least room over -70/+65 mm: right arm to exhaust joint 8, pipe 9.7; middle to filler neck 13; arms to rails 3.2 mm.
Wanted: fixings marks for the weight's two 6 mm nuts under the beam; rearBeam card: weight sits in the channel.

20:50 state. S/shot-susp/n3 = n2 combined with the ABS agent's newest copy (shot-abs/m of 20:43): types clean, 34 related tests pass; ABS lead 4.3 mm or more from the arm, its channel still seated. Use n3's way (word-level merge, wmerge.py, and Corners.tsx by its few edits) once the ABS step is live; if mine goes first, n2 merges onto live of 20:47 without conflicts.
Pictures of n2 seen (pics/n2sheet.png, no console errors): beam right from below. Front arch: nothing open behind the strut (hole.py, 286 rays), but the tower there is clean body colour where the photo shows dull beige-grey steel (engine bay's material, not changed).
Clash comparison queued on shot/clash.lock, then run.sh's own two places; result: S/shot-clash/runs/susp-n1/out/report-chassis.txt

Order (coordinator, about 20:52): suspension goes live AFTER the ABS step, as n3. If ABS is not live by 22:15: alone, as n2, and tell a9a4dbb7cfefd80ab, who then merges onto it. Right before the full tests take ABS's newest files again (spots.ts is changing). Full tests once only, on the copy that goes live: flock S/shot/heavy.lock.lane3 timeout 1500. Strut tower colour: on the TODO list.

21:10. Coordinator: ABS step 2 live since 21:04; the gap must not show body colour. **S/shot-susp/n4** = everything on live of 21:04 (n4-live-src), replaces n2 and n3. If the arch is not right by 22:15: put liner.ts, arch.test.ts, bay/{Bay.tsx, panels.ts, bay.test.ts} back to live's and send the rest.
- bay/panels.ts `wingSkin`: inner wings, towers and the part of the bulkhead only the wheel sees, all faces turned to the bay; Bay.tsx draws that one mesh by side, front in paint, back in matt steel (EST shades). Engine bay agent's material, allowed by the coordinator: tell the reviewer.
- liner gap trimmed to x 1.118-1.2925; strut 8.5 mm, spring 9.4 mm clear.
- Performance agent aecda6308b9a0d914 also changes Corners.tsx (subframe) and src/perf: whoever has the reviewer's go first copies first and tells the other.

21:55. **S/shot-susp/n5** = live of 21:39 (n5-live-src) + my 11 files (mine.txt); replaces n4. Full tests 21:26 passed (944), related tests on n5 passed (161). Open: clash check susp-n4 (clash5.log; its shapes are n5's), build + phone pictures (build5.log, pics10.log), reviewer's go. Copy with `bash S/shot-susp/golive.sh` (dry run), then `golive.sh go`; it backs up and stops if one of my files changed on live or after 23:30.

**22:25. LIVE since 22:20:49** (11 files, S/shot-susp/mine.txt; copy = S/shot-susp/n8; backup S/shot-susp/live-before-222049). Seen on the live page: arch as approved (pics/L9sheet.png). Full tests on live: the reviewer's 22:50 run.
Left over: B1, B2, B4, B6, B7, B15 in TODO.md; paint streaks on the arch lip; wheel side of the inner wing is drawn as a second mesh on the same shape, cost on phones not measured. Wanted from others: marks for the weight's two 6 mm nuts under the beam; `rearBeam` card line that the weight sits inside the channel (parts.ts). The click step renames wing-bay-side / wing-wheel-side to inner-wing.
