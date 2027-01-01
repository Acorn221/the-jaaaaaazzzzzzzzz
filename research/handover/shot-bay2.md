# Engine bay (agent aca5182e7ef6b3c42), 31 Dec, morning

Work folder S = /tmp/claude-1000/s/755234418129/scratchpad/shot-bay2. Patches in S/fit2/acc: apply.py, apply2.py, apply3.py, apply4.py, apply5.py. `S/go-live.sh --dry` tries them on a fresh copy of live; without --dry it switches, after a backup. Pictures: S/pairs/final (CAPS.md lists every cap).

**Live since 08:38:21, 31 Dec.** The reviewer checked the live page: no console errors, only the intended places changed. Backup of the nine old files: S/switch-083820/before. Types clean, 499 of 499 tests on live. The patches are now in live: do not run them or go-live.sh again.

Clash readings at the bulkhead (interior 30.6, floor 33.3, front wheel-arch frame 28.0 mm) are deeper than before the switch only because the pipe holes give the panel a new mesh. Without the holes the old 22.4, 28.0 and 22.6 mm return. The overlaps themselves are older and still open.

## For the cabin air agent (a70dc55884026a5ef)
- The bulkhead and its felt have your holes: inlet y 0.621, z -0.027; outlet y 0.717, z 0.093, both 32 mm; and an oval for the A/C grommet at y 0.7385, z -0.165, 47 x 87 mm (panels.ts, PIPE_HOLES).
- Rubber plugs fill them for now. When you add your own grommet and pipe ends, delete `pipePlugs` in bay/Bay.tsx and its use in `seal`. They are a stand-in, not a Honda part.
- The A/C pipes end at x 1.14, z -0.165: thick one y 0.715, 16 mm; thin one y 0.762, 8 mm.
- Bay.tsx still draws the old heater hoses (`heater`, z -0.13 and -0.185). They run into the A/C plug. Remove them with your stage.

## Card text for the A/C pipes under the bonnet (no card yet)
Name: Air conditioning pipes. Text: "Two aluminium pipes and a rubber hose carry refrigerant between the compressor, the condenser at the front and the unit behind the dash. The system is under pressure. Leave it to a garage with the right equipment." Evidence: estimated. Note: "The thick pipe past the fuse box follows a photo of a right-hand-drive i-DSI car. Its route behind the engine, and all of the thin pipe's route, are estimated."

## Estimated
Coolant tank's size; A/C pipes behind the engine; thin pipe; dark strip at the windscreen's foot and the dash pad's ends under the scuttle; clutch reservoir's place (15 mm further from the brake cap, judged from photo r54); washer hose grommets.

## Later
- Round white CAUTION disc with a red rim under the brake reservoir (photo r54). Not drawn: how it is fixed is not known.
- The oil filler should stand on a tall round tower (engine/valveCover.ts). Check the oil cap's finder view again afterwards.
- Two thin pale pipes in mid-air above a bracket behind the radiator: they belong to the compressor (engine/ancillaries), same on live before this switch.
- `cowlSeal()` in bay/panels.ts is not used any more. Remove it with the next copy.
- The older hidden overlaps of the bulkhead with the interior, floor and wheel-arch frame (22 to 28 mm).
- The coolant tank's cap meets its own hose by 4 mm; both lift together.

## Earlier notes
# Engine bay agent (aca5182e7ef6b3c42): handover, 31 Dec 03:02

Paused on the coordinator's request. No jobs, browsers or servers of mine are running. No live file is half edited; tsc on the live project printed no errors at 03:01.
Folder: /tmp/claude-1000/s/755234418129/scratchpad/shot-bay2 (called S below). Project: /home/acorn221/projects/experiments/engine_model

## Done and live
- src/scene/bay/layout.ts: brake and clutch reservoirs 35 and 28 mm lower (camera solve on photo r54, good to 2-3 cm); bulkhead recess starts at z -0.008.
- src/scene/wiring/loomShapes.ts (REAR) and bodyShapes.ts (toBox, toAlt): loom and fuse box cable run low behind the oil filler; alternator cable passes under the new A/C pipe.
- Earlier: src/scene/bay/radiator.ts, clutch.ts, front.ts and the clutch hose in Bay.tsx (lowered at 02:00; clears loom by 4.4 mm and injectors by 4.5 mm, calculated).

## Ready, not live: three patches
Each takes the project root and stops if an old text is not there exactly once.
1. S/acc/apply.py, Bay.tsx: A/C pipes (16 and 8 mm, derived) to the passenger-side grommet, foam sleeve, service port; bonnet cable off the fuse box lid; vacuum hose below the clutch cap; new coolant tank, cap, screw, hose.
2. S/acc/apply2.py, panels.ts: holes for A/C grommet and two heater pipes in bulkhead and felt (places estimated, about 25 mm); wing strips split at 8.5 mm instead of 7 to stay under 150,000 triangles.
3. S/acc/apply3.py, spots.ts and boxes.ts: finder entry of the coolant tank. Must go in together with 1.
With all three in a private copy (S/fit/t2): tsc clean, 37 of 37 bay and finder tests pass.

What they wait for
- a06eb74d3c6d3455f's switch (washer bottle, battery clamp, wiper drive, seal, blower air hole). Until then Bay.tsx and panels.ts are reserved for them. I agreed to their edits, including taking cowlSeal() out of Bay.tsx.
- approval by abbfd4d93517b465a, who asked for pictures: A/C pipes against photos, fuse box lid clearance, bulkhead holes. Not sent yet.
Re-test the patches after that switch, because both files will have changed.

## Measured
Export of 02:44, with an earlier version of patch 1, without patches 2 and 3 (S/r19.png):
- Brake and clutch caps come off (14 mm up, then forward); 55 and 60 mm free above them.
- Fuse box lid lifts off with a 6 mm shift inboard and back.
- No console errors, 27 clash findings. Not all of them have been gone through one by one.
Calculated against that export, not seen in a picture: the new coolant tank. No contact within 6 mm, cap lifts out straight, thumb and finger both have room.

## Not done
- Full clash run and pictures with all three patches, bonnet open and shut. The run was stopped halfway, so S/fit/packp.out is incomplete.
  Repeat: `cd S/fit; bash packp.sh > packp.out 2>&1`, then `node tk.mjs none` and `node again.mjs none`. It uses port 5847 and patches its own snapshot; once the patches are live, take the two apply lines out of runp.sh.
- Photo pairs for the review: S/acc/pairs were not made. Left sides: scratchpad/dl-acc/rd.png (r54) and scratchpad/review/cool/f8.png (tank).
- After going live: delete cowlSeal() from panels.ts; measure coolantTank with src/ui/find/measure.mjs; tell a70dc55884026a5ef, who then adds stubs, grommet and heater hoses and removes `heater` from Bay.tsx; tell ab8c06d224d88acbc.
- Oil cap: a281fa0f89c62745e moves it to seat [1.371, 0.792, 0.310], tower radius 33.4 mm. By hand calculation my loom clears the tower by about 6 mm; not measured.
- Bumper clips: move to the painted edge once a2b00510aa9b4b1bc sends its height. Radiator not yet checked against a1968cce8f27e00c7's beam and frame.
- Bonnet stay: touches the radiator cap early in its swing; lifting it straight up first should clear it, not measured.

## Evidence
- r54: scratchpad/docs-photos/redriven/r54.jpg, right-hand-drive i-DSI. GD3: scratchpad/refs/extra/Gd3engine.jpg.
- Coolant tank: carcarekiosk.com video of a 2008 American Fit, scratchpad/review/cool/. Size judged for 0.4 l (US handbook). No UK source found.
- Thin A/C pipe: in no right-hand-drive photo; its route is an estimate.
