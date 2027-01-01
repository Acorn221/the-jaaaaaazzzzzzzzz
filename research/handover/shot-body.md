# Handover, body shape agent (a2b00510aa9b4b1bc), 31 Dec, about 03:00
Nothing half-made is in the live files. My server (5877) and queued jobs are stopped.

## Live
- 02:06 fuel flap (opens by click, touch, part finder). 02:19 tail lamp cut-out and bumper seam.
- 02:44 src/geo/body.ts: clean reflections at handle cups, fuel flap and arch lips (rim.py, rag.py). tsc clean, 268/268 tests on the merged source. Checked by stripes drawn from the mesh, NOT yet seen in the browser; a627520a9f600cd8e was asked to shoot it. Backup from before: body.prerag.ts.

## Ready, not live
- Tailgate opening without the kink: `python3 open.py ROOT` (body.ts only). Goes live in ONE step with adebf8398a30e7f52's gate.ts (lid inner panel follows openingAt); without it the shut lid stands up to 13 mm off the seal. a36921474d229e859 and adebf8398a30e7f52 have checked the corrected version against their trims and seal: fine.
  To do before: tsc and all tests on the merged source (only the first version was run through all tests), a new picture from cameras A10 and dl2 (fl11.sh does it; needs the server on 5877 from copy2). opn/p_right.jpg shows the FIRST version, which had a bend at the lower corner. Look for the small dark notch where the seal's end meets the sill trim; tell adebf8398a30e7f52 if it is still there. Pairs go to the review agent abbfd4d93517b465a.
- Arch lip ripple: `python3 arc.py ROOT` (body.ts, on top of the live version). Mesh lines along the arch; stripes in z6.png are nearly smooth, a few faint specks are left. tsc and tests NOT run. It costs 38,000 more triangles over all panels (345,000 to 382,000), so weigh that against a faint ripple first; fewer lines may do.

## Withdrawn
- Lower body 10 mm down: reason at the top of LOWER-BODY.md. The coordinator agreed that it stays. Nothing went live.

## Open
- Painted top edge of the front bumper under the bonnet (z +-0.45, from the grille's top edge back to x = noseX(0.655, z) - 0.05). Send its height as a function of z to aca5182e7ef6b3c42 BEFORE it goes live; their four clips change with it.
- Headlining: a9905a51143cdc547 (took over from a36921474d229e859) will send an exported field; then cut `inner.shell` (Body.tsx:65) in the same step as their moulding. I promised not to change `inner` or its 15 mm tailgate margin meanwhile.
- Faint patches round the handles from 2.8 m: not explained; perhaps the simplified distance meshes.
- Not seen in a picture: x-ray view of the fuel filler (he.png was never taken).
- Own look at the new tail lamps' edge beside the photos; the coordinator says it looks right.

## Tools here
nrm.sh / zeb.sh COPY (normals and stripes without a browser), same.py and same2.py (same reading in photo and render), fcmp.mjs (browser pictures; it IGNORES camera roll, side08 needs turning by 0.29 degrees), opn/shoot.mjs + pair.py (boot cameras).
