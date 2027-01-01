# Cabin air (src/scene/hvac)
Stage 2 live 2026-12-31 10:37:16. Work copy, scripts and backup: /tmp/claude-1000/s/755234418129/scratchpad/hvac2 (backup/103716/src, files.txt = the 20 files).
- Edits in other owners' files: dash/build.ts (three holes in the sound pad, EST), dash/Airbags.tsx (route of the yellow lead, EST), bay/layout.ts (BAY.recess.y1 0.67 -> 0.59), bay/Bay.tsx (pipe plugs and stand-in hoses removed), find lists, data/fixings.ts.
- Flaps, levers and cables follow `heat` in interior/centre/controls.ts.
- Blower scroll starts at the outlet's front corner (blower.ts); a test in hvac.test.ts keeps the fan free.
- Triangle limit of the unit: 100,000, nearly used up.
- UK parts, every line: research/cabin_air_parts.csv.
- Contacts left (mm), all joints or seats: sensor in fins 22.9, foot ducts on case 14.2, rear duct through carpet 9.9, A/C joint in bay 6.3, hose union in head 4.6, A/C bolts in valve 4.3, lever spindles 3.5 and 3.0, end vents 3.4, evaporator duct 3.4, intake collar 3.2.
- Stage 3 live 2026-12-31 11:43:58, confirmed by the reviewer. Backup of src before it: /tmp/claude-1000/s/755234418129/scratchpad/hvac2/backup/114358/src (files.txt = the 15 files).
- Air diagram: scene/hvac/air.ts (paths by setting), AirWay.tsx (one instanced mesh, mounted only while on), airShow.ts (on/off), button and colour line in ui/find/acts.ts and Card.tsx. Goes off on Close, another card, Drive, gearbox rebuild. Outlets follow the knob symbols; the way through the casing is EST. Speed on a slow phone not measured.
- Pollen filter job: data/jobs/pollenFilter.ts, data only, in the interface agent's format. No screen shows it yet.
- dash/build.ts PIPES and pipeCovers: dark covers over the pad's holes until the heater unit is loaded.
- Air slider (centre/Stack.tsx): fresh air stops short of the slot's right end, as in two photos. The left stop was moved to -0.023 m, EST, no photo of it.
- FindScene.tsx: the tank part reads "Fuel pipes" when the thing looked for is at the front of the car, because the tank's pipes run up the bulkhead.
- Test copies: set cacheDir in the vite config AND the vitest config, and do not run a release build against live's node_modules (it writes to node_modules/.cache/shapes).
- Open: which seal is 79191 and which 79108; what the real slider does at the left; wiring visible from below through the gap between knob casing and centre panel (dash files, picture /tmp/claude-1000/s/755234418129/scratchpad/review/live_f1.png).
