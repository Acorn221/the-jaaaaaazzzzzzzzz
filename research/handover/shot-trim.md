# Door trim outside (shot-trim)

**On live since 2026-12-31 22:22:51.** Approved by the reviewer (abbfd4d93517b465a). Work folder T = /tmp/claude-1000/s/755234418129/scratchpad/shot-trim.
Undo: copy the six files in T/before-live back, and remove src/geo/sideLines.ts and sideLines.test.ts.

## What changed
- Window frames, belt moulding, rubber seals, small front window and door shut lines are swept along smooth shared lines (new: src/geo/sideLines.ts, with a test) instead of being cut out of the body mesh. Drawn for the right side; the left is a mirror image.
- Wing/pillar seam (`SEAM` in src/geo/body.ts) is straight.
- Files: src/geo/body.ts, sideLines.ts, sideLines.test.ts, src/scene/Body.tsx, src/scene/body/doors/Door.tsx, frames.ts, geo.ts, src/scene/body/frit.ts.

## Checks
- Full tests on live of about 21:58 plus the trim: 1128 passed, 1 skipped, 0 failed (T/tests4.log). The merge that was copied (with the suspension, "Take a part off" and other later steps) had types only; the reviewer's 22:50 run covers it.
- Types clean on live after the copy, port 5199 answers 200.
- Phone first view 3,306 KB of 3,500, 252 thousand triangles of 300 (same 21:58 base, no still picture).
- Pictures, live before against new: T/pics/c_shut1.jpg, c_shut2.jpg, c_open_r.jpg, c_open_l.jpg, c_zoom.jpg, c_ajar.jpg; phone: c_phone.jpg, c_phone2.jpg.

## Still not right
- Front door open: the strip of body paint at the hinge corner under the small window is angular, and the black end piece does not sit flush with the moulding.
- Faint light specks along the small window's seal (weaker than before); one tiny speck at its rear lower corner while the door is ajar (new).
- Hidden contacts while opening, counts of crossing edges, before -> now, same on both sides (T/sw9_*.log, T/cmpswing.py): front door seal on the small window's rubber 0 -> 56 (up to 7 degrees), on the pillar 68 -> 72; front frame on the rear door's moulding 0 -> 4 (2 degrees); inner frame on the body 1 -> 3; rear door card on the body seal 66 -> 104 (2 degrees). Better: outer frame on the body 61 -> 7. Not seen in the pictures; rear doors were not photographed ajar.
