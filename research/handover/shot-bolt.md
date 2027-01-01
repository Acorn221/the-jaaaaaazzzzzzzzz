# Handover: engine bolt-ons (af0f352bf1bc148b0), paused 31 Dec 2026, about 03:00

All paths are under /tmp/claude-1000/s/755234418129/scratchpad unless they start with src/. Positions are upright powertrain mm.
No half-made edits in the live files. All my processes are stopped. Nothing is committed.

## Done and live
- 01:24 Electronic throttle, coolant hoses, pedal sensor with cable, purge valve, blanking cap (with the wiring agent's files).
- 01:31 Dull cast finish on the throttle body, two purge valve hoses (routes and ends EST).
- 02:33 ignitionShape.ts (new coil shapes and bolt places), copied by a281fa0f89c62745e with their cover. COIL_TURN is 0 in the live sockets.ts, so the rear coils are not turned yet.
- Last console check of the live page: about 02:04, clean in solid, cutaway, glass and off. I have not repeated it since the 02:33 switch.

## Ready, not live: step 1, injectors, rear coils, wiring
- Mine: shot-bolt/three/{fuelShape.ts, fuel.tsx, sockets.ts} -> src/scene/engine/bolton/. Compare with live first. ignitionShape.ts there is already live.
- What changes: injector sockets face outwards; rail blocks slimmer; rear coils turned 33 degrees; compressor clutch socket 3 mm lower; injector positions sent to the graphics card only when one opens or shuts.
- Tested on the live tree of about 02:40: types clean, 267 of 268 tests pass. The failure is not mine: find.test.ts "knows where every part is" (bonnetStay, undertray, catalyst) fails on live too.
- Clash check clean together with the cover agent's files and the wiring of about 02:25.
- Waiting for: aa705690ef4fb1feb's "final", which needs their pictures and abbfd4d93517b465a's approval.
- Order: I copy my three, aa copies loomShapes.ts, Loom.tsx, BodyElectrics.tsx at once, then types, tests, console check in each casing mode. aa puts the same files in the shared copy for the floor switch.
- SOCKET.egr keeps its old value in this step (coordinator's wish).

## Built, not finished: step 2, EGR valve
- Finding: the live valve is about 90 mm too low. Solved from m5.jpg (a281's camera, shot-engine/plug/cam-m5.json) and m4.jpg: axis (98, 206), ring y 415, cap top y 443, socket level, 7 degrees off straight back. About 10 mm uncertain in height, 5 sideways. Flange height (330 to 339) and 16 ribs EST.
- Mine: shot-bolt/four/{fuelShape.ts, sockets.ts, fuel.tsx} (contains step 1). Overlays: shot-bolt/over3.png (before the flange got its third corner), flange2.png (flange outline). Scripts: egr1.py to egr3.py, over3.py, flange.py, f2.py.
- Pad: a281fa0f89c62745e, shot-engine/merge/src/scene/engine/egrPad.ts. I asked them to add the third corner (124.7, 180.8), radius 4. My test copy has it.
- Lead: aa705690ef4fb1feb, shot-wire/m/egr-next.ts.
- The valve cover's corner is right and stays.
- Open: clash check of valve, pad, cover, coil 1, loom and engine cover (I stopped it before it gave a result); a picture in the app; review by abbfd4d93517b465a. Valve, pad and lead go live together, after step 1.
- To repeat the check: shot-bolt/etb is prepared with everything mounted. Run `bash etb5.sh` in shot-bolt (needs a browser slot), then in efit `node gapx.mjs egr .`.

## Not started
- Silver pipe low at the front beside the compressor shows flat facets (shot-wire/j3.png, bottom right). Find the owner (I saw no A/C hose in chargingShape.ts at a quick look; Bay.tsx or ancillaryShapes.ts are likely), more sides and smooth normals, check the pipes near it.
- Compressor's end bolt touches the oil filter at about (124, -82, 53); compressor body touches the water pump housing at about (152, 16, 146), maybe its mounting. Settle from a photo or drawing.
- Lower torque rod mount: listed for the exact car (parts page B-47, nos. 8 to 10), not compared with the model.
- Pictures go to abbfd4d93517b465a.

## Estimates
- Throttle: bore 50, outlet 56, motor, gears, stays. Pedal sensor: place, right-hand-drive shape, cable route, clamps. Coolant and purge hose routes and ends.
- Coils: body sizes, rear connector direction; bolts good to about 5 mm. Injector connectors: place and angle.
