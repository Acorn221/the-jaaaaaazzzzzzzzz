# Boot trims: handover, 31 Dec 2026, 03:02 (agent a36921474d229e859)
Paths without a leading / are below /tmp/claude-1000/s/755234418129/scratchpad/bootside/. "Copy" = ../headlining/car (my private project copy, no server running).

## Live and done
- Boot switch, live 02:21: interior/boot/{geo.ts,Boot.tsx,boot.test.ts}, `export` on FormPlastic (interior/dash/plastic.ts), belt anchor (Shell.tsx line 53), a77's seat set, a1968's housings (frame/rear.ts, housing.test.ts; a1968 has changed rear.ts since). Old files: backup_live/. My set: switch/.
- Checked after the switch: types clean, 264 of 264 tests with a 60 s limit. Clash check on the 02:23 state (fit2/out/report.txt): my trims touch no housing, tower, hose, striker or live rear door flange.
- Review agent abbfd4d93517b465a: boot trims GOOD, both sides (../review/live_boot*.png).
- No half-made edit of mine in live files.

## Ready, not live
- a2b's smoother tailgate opening, corrected version (../shot-body/open.py, opening.new.txt): fits my seal and trims, I told a2b it can go live. My parts follow openingAt, nothing of mine has to go with it. Boot tests were run with the earlier version only. The copy currently CONTAINS this opening in src/geo/body.ts.

## Open, in this order
1. Left trim: ridge as a crisp fold from the top outer corner to the lamp face, between nearly flat faces; second fold near the floor. Tighten radii: form() blurs 6 passes on a 4 mm grid; the lines are in L and left(). Best photo: c13zoom.jpg (also shows the pocket with its arched roof).
2. Right trim: flat top of the tower, square front lower corner, small swelling with a step near the floor (R, right()).
3. Lamp lens: patterned clear plastic with the bulb's glow behind it (lens in Boot.tsx).
4. Black wedge at the sill's corner: the `corner` sheet in sideTrim(); joins adebf's sill trim at z 0.352. adebf's new sill (live 02:12) kept its ends; nobody has looked at the joint yet.
5. Overlaps near the roof, not settled:
   - light quarter trim with the painted tailgate band, tool says 28 mm at (-1.499, 1.392, -0.337); my own scan finds one touching triangle at (-1.496, 1.381, -0.303).
   - 9 mm where ScreenPillar meets my dark part, at (-1.024, 1.243, 0.576) and (-1.027, 1.232, -0.581). Which of my parts is not established; doorSeal() runs up that edge.
   - Visibility from inside or through the glass NOT checked. Settle with a9905a51143cdc547 (headliner). They have not been told about the 9 mm one.
6. Gap between seat and trim (about 55 mm): the photos say the SEAT BACK is too narrow, not my trim. Carpet edge at |z| 0.649 to 0.654 at y 0.72 (0.63 if the back stands 40 mm further back); model 0.595. The black plate belongs on the seat's rear face, not on the wall. Evidence: gap.jpg, c13zoom.jpg, gapn.py. a77fabd6e4ce3e677 has all of this; no answer yet. My pad round the striker (z 0.652) could then become flush.
7. a06eb74d3c6d3455f will make the floor board lift, in board() and Boot.tsx; they have the clearances. Merge, do not overwrite.

## Waiting on others
- a1968: pale sharp-edged damper tower seen from the wheel side, slits of daylight at the bumper edge, two pictures for the reviewer.
- Side views' camera: my joint solve puts it 100 mm further back than a77's; would move seats and hinge 80 to 90 mm rearwards, 40 mm up. Needs a known dimension in the same photo. Nobody is acting on it.

## Tools
- go.sh NAME: starts the copy's server on 5288, shoots from the photo cameras, makes p_left/p_right/p_l09.jpg. STOP the server afterwards.
- quick.sh OUT.jpg: tests plus offline picture without a browser (needs zz.test.ts here).
- fit2/run.sh 5: clash check on live with long waits, port 5297. pick.py OLDREPORT (run in fit2/out): only the switched parts. opn2.sh: trims against the body.
- Headlining: handed to a9905a51143cdc547, notes in ../headlining/.
