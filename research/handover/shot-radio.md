# Handover: radio, heater, instruments, hazard button (paused 2026-12-31)

## Done
- Hazard button: `hazard` in src/store.ts, one blink clock in src/sim/blink.ts, read by body/lamps/index.tsx, body/mirrors/Mirror.tsx and centre/Cluster.tsx. Test: src/sim/blink.test.ts.
- Volume knob skirt is neutral grey (#575757).
- Real-click hazard test passed 10 of 10, day and night, on 30 Dec at 23:15. That was BEFORE the dash agent moved and scaled the panel.
- On the current files (31 Dec): type check clean, 5 of 5 blink tests pass. The other test files were not run.
- No half-made edits in live files. No live file was changed on 31 Dec by this agent.

## Ready to run (folder shot-radio)
- `bash again.sh > again.log`: mouse and touch click tests, hazard test, pictures from the A2 angle. Logs ag-*.log. It runs two browsers at once; for a light load run the four lines one at a time.
- ui.mjs and hz.mjs now use the new anchor `scale` and the new dial depth (z 0.002, estimated from Stack.tsx). These changes have never been run.
- ui.mjs now also presses the hazard button, by mouse and by touch.

## Open
- The repeat runs gave NO results: the first try of both the mouse and touch tests ended after its 600 s limit with empty logs, probably still queued for a browser slot (cause not confirmed). The second try was stopped for this pause.
- All pictures in shot-radio (a2-*, ui-*, hz-*) show the old panel.
- To look at in new pictures: the gap round the radio plate, and the vent slat shading (dash agent's SLAT_FORM and DEEP, not yet seen in a picture by it).
- Dash and radio overlap 4 mm at x 0.524, y 0.882, z -0.069, out of sight. The dash agent says the coordinator accepts it if the visible gap is right. Do not move anything.
- Never tested by touch: hazard button, trip knob (covered by the page tabs).
