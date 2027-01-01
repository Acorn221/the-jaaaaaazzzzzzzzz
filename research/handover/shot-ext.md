# Handover: exterior detail agent (adebf8398a30e7f52), paused 03:01

Project: `/home/acorn221/projects/experiments/engine_model`
This folder: `/tmp/claude-1000/s/755234418129/scratchpad/shot-ext`
None of my processes are running. No live file is half-edited.

## Done and live
- **Wheel** (`src/scene/chassis/wheel/geo.ts`, live 02:44, put in by a566248cd07c71898): window shape, fillets, soft hollow, no tyre-edge teeth, 6J x 15 offset 53, thinner spokes. Photo pair from before the 6J change: `pair-wheel.png`. After it: `../shot-susp/pics/spokes-pair2.png`.
  Estimated: hub face height, roll depth, hollow depth, spoke thickness, tread and cut depths.
- **Boot sill trim** (`LoadLip` in `src/scene/body/Boot.tsx`, live 02:12): level front edge, ramps, wedge-sided striker well, small striker foot. Photo comparison: `sill3.png` (trim alone, without the body).
- Last full check, 02:48 on the live code: `tsc` clean, 269 of 269 tests passed.

## Ready, NOT live: tailgate lid (`src/scene/body/gate.ts`)
- `python3 lid.py PATH_TO_gate.ts` applies it. It expects the live file of 01:06 (copy: `../bak/gate.land.ts`) and stops if the text differs.
- What it does: the lid's lower land takes its depth from `openingAt`, so it meets the seal with either opening. It also moves the strut and shelf slightly and lowers the edge cushions 3 mm.
- Measured in private copies `opA` (live opening) and `opB` (smoother opening), lid shut: within 0.8 mm of the seal from the sill up to about y 1.0. Sixteen lid angles: no new contact with flange, roof or side trims. No inner part comes through the skin.
- Not done: no picture of it yet, no full test run with it, and `tsc` only checked for `gate.ts` in `opA`.
- Still wrong in it: the strut overlaps the lid's inner panel by 0.8 mm when shut (1.2 mm live).

**Order:** `lid.py` must be live before, or together with, a2b00510aa9b4b1bc's smoother opening (`../shot-body/open.py`). With that opening and today's lid, places on the sides that touch the seal now would stand up to about 13 mm off it. The sill trim fits that opening without an edit (0.5 to 1.9 mm from the seal).

## Open
1. **Lid does not reach the seal from about y 1.0 upwards and across the top** (10 to 27 mm off, live and in the copies). My earlier "seal pressed when shut" was wrong: that check only proved contact somewhere. Struts and hinges leave no room there. It needs strut position and opening depth looked at together; the opening's depth is only good to about 30 mm.
2. Strut overlap: 1.2 mm live, 0.8 mm with `lid.py`.
3. Dark notch at the lower end of the boot seal, seen by a2b00510aa9b4b1bc: cause not found.
4. Joint between the sill trim and a36921474d229e859's corner trims at z 0.352: they were asked to check it; no answer yet. They were also asked to check that their trims follow `openingAt`.
5. Driver's wiper pivot, `COWL.pivots[0]` in `src/scene/body/marks.ts`, 1.334 to 1.308: I agreed that a06eb74d3c6d3455f makes this edit with their linkage. `marks.ts` was last changed 01:12, so it is not in yet. They were asked to check the textured patch (about 1 mm from the boss), the whole sweep and the parked arm, and to send pictures.

## Tools here
- `press.mjs ROOT TAG`: seal to lid distance all round, lid shut (0 = sill, 180 = roof)
- `ROOT=... TAG=... node clash3.mjs`: 16 lid angles; `poke3.mjs`: inner parts through the skin
- `lip.mjs`: sill trim alone; `wheel.mjs`: wheel alone; `one9.mjs`: views in the full app
- Delete old pictures before rendering: failed renders leave the old ones in place.
