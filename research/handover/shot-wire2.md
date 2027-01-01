# Wiring (aa705690ef4fb1feb), 31 Dec, step 1 with injectors and rear coils

Work folder: /tmp/claude-1000/s/755234418129/scratchpad/shot-wire2. Older notes: shot-wire.md.

- State: LIVE since 10:22:31, 31 Dec. 509 tests and types clean on live. Old files: backup-live. Pictures of live: onlive.png. Reviewer abbfd4d93517b465a still to confirm on the live page.
- Files to copy: go/new (seven). The live versions they replace: go/base; compare with live first, and merge if they differ.
  - to src/scene/wiring: loomShapes.ts, Loom.tsx, BodyElectrics.tsx, kit.ts
  - to src/scene/engine/bolton: fuelShape.ts, fuel.tsx, sockets.ts
- Do not copy go/new again: it is already in live.
- Pictures: send/. Clash results: fit/out/wire.txt, live in fitlive/out/wire.txt, comparison with diffl.py.
- Later step (EGR valve, pad and plug together): egr-next.ts has all of step 1 as well. Compare its other lines with live loomShapes.ts before using it. It needs its own clash check, tests and pictures.
- Cabin air's heater hoses: oxygen sensor lead already moved for them; BAY.recess.y1 0.59 is fine for the wiring.
- Open, also on live: first coil plug's corner touches the engine cover edge; control unit harness runs 27 mm into the dash moulding at (1.073, 0.797, -0.183), out of sight. The pressure sensor's place is an estimate. The crease in the white sleeve (photo c14) is not drawn.
- Two of my own test servers still run on ports 5471 and 5472; nothing needs them any more.
