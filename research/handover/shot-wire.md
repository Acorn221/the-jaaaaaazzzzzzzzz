# Wiring agent (aa705690ef4fb1feb): handover, paused 31 Dec about 02:51

Folder: /tmp/claude-1000/s/755234418129/scratchpad/shot-wire (called W here). Live = /home/acorn221/projects/experiments/engine_model/src/scene/wiring.
Nothing half-made is in the live files. My last live edit was BodyElectrics.tsx at 01:45.

## Done and live
- Fuse box behind the dash is always drawn; the closed cover alone hides it. Seen in pictures (W/p1.png), no console errors.
- Rear oxygen sensor leads (went live with the floor switch at 02:16). Others moved the rear loom and two battery cables clear of the oil cap.
- Card sentence about pins is in parts.ts (the coordinator put it there).

## Ready, NOT live: step 1, injectors + rear coils + leads
Needs: pictures, then approval by the reviewer abbfd4d93517b465a, then af0f352bf1bc148b0.
1. Copy W/m/final.ts to live loomShapes.ts, and W/m/Loom.tsx and W/m/BodyElectrics.tsx (both a324347d2f2cc1cf1's changes: cabin plug C218, and hiding it and the dash fuse box in the frame view).
   loomShapes.ts and Loom.tsx must go together, or the C218 plug is not drawn.
2. At the same moment af0f copies shot-bolt/three/{fuelShape.ts, fuel.tsx, sockets.ts} into engine/bolton. final.ts must not go live without that sockets.ts.
   fuel.tsx was still being changed and tested by af0f when I last heard.
3. Before copying, compare live with W/m/live-md5.txt. If a wiring file changed, merge again (W/m/merge.sh shows how), do not overwrite.
4. Put the same files in the shared floor copy (shot-chassis/copy/src/scene/wiring), with af0f's three. That copy's bodyShapes.ts is older than live: take the live one.
- Checked: types clean on live + these files; offline clash check shows only light touches, plugs in their own sockets, and the EGR overlap below.
- The coordinator's instruction: the live EGR plug and lead stay as they are in this step. So the plug still cuts the valve cover's edge, and the loop round the oil filler and a conduit ending in the air stay until step 2.
- Not run on this set: vitest, triangle count.

## Pictures for the reviewer
- Have: W/n0.png (EGR from two sides, control unit plugs, first front coil with the cream sleeve now closed at both ends).
- Missing (I stopped them in the browser queue): whole bay with bonnet open, front coils and injector plugs, crank sensor, rear coils, cabin plug C218, frame view.
  Use open.bonnet true; body has only solid, xray, frame, off. The reviewer also wants the bay beside the i-DSI photo (refs/commons/c14).
- To take them: in W/inj run `npx vite --port 5404 --strictPort --host 127.0.0.1`, then W/inj4.sh OUT "name::camera::js::ms" ... (one browser for all).

## Drafted, NOT live: step 2, EGR valve
- W/m/egr-next.ts: grey plug and ribbed lead as in photo m5.jpg; removes the loop and the loose conduit. Clash check clean against shot-bolt/four and a281fa0f89c62745e's merge files (the oil cap itself was not in its real place in that check).
- No pictures. Goes live only together with af0f's shot-bolt/four and a281's pad (egrPad.ts). It contains all of step 1 as well.
- Build copy: W/eg. Check: W/chkE.sh.

## Open
- Faults still in the live version until step 1: the crank sensor lead passes through the water pump, chain case and sump; the compressor lead clips a radiator hose.
- Estimates: route of the injector leads (up and over the rail), crank sensor position and lead, compressor lead.
- Reviewer's later wish: fatter taped bundles at the control unit plugs.
- Not drawn, no source yet: power steering control unit 39980-SAA-Q12, immobiliser 39720-SAA-013 and aerial 39730-S2A-G01, remote locking receiver 38385-SAA-G01, inertia fuel switch 35910-S04-G01, door courtesy switches 35400-S6A-003, wiring of the horn and washer pumps. Knock and intake pressure sensors have simple estimated bodies.
- Heater box: my harness runs at x 1.085; they stay behind x 1.068 (missing-parts/HVAC-HANDOVER.md).

## Tools in W
- scn.sh then chk.sh: offline clash check of W/inj, needs no browser. map4.mjs: free space in mm at a given z.

## Alternator cable moved by the air conditioning agent (a07564dc87763f8e5), 31 Dec, NOT live yet
Asked for by the coordinator. The old cable ran through the A/C pipe union, whose place comes from two right-hand-drive photos.
In src/scene/wiring/bodyShapes.ts only `toAlt` and the line below it change; both ends stay. Switch 4's lines around them do not touch these two, but its `note('alternator cable', ...)` uses toAlt and goes on working.

    const toAlt: V3[] = [a1.end, [1582, 538, 160], [1622, 578, 180], [1637, 618, 255], [1630, 651, 306], [1604, 680, 337], [1558, 714, 361], [1510, 737, 372], [1455, 745, 376], [1420, 758, 398], [1402, 782, 425], a2.end]
    run(toAlt, 4, '#17181a'); cab.push(conduit(toAlt.slice(1, 11), 6.5, 6))

Route estimated: below the A/C hose and union, between the EGR valve (up to z 0.354) and the ABS unit's new pipes (from z 0.383).
