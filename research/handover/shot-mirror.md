# Door mirror indicators (user: "the wing mirror indicator cutouts are wrong")

Working folder: S/shot-mirror/lens (S = /tmp/claude-1000/s/755234418129/scratchpad). Status lines are at the end.

## What was wrong (measured)
Honda's close-up (S/refs/img/cat06_mirror.jpg) has a page seam at x 851 where 24 px are printed twice; `rect.py` takes them out (honda.png). `cam2.py` fits a camera to the outline of head and foot: 45 degrees outboard of straight ahead, 7 degrees above, 4.8 m away, outline 5 px (0.8 mm) mean. `map.py` and `unwrap.py` lay the lens flat on our shell.
- From the same angle our lens reached 9 mm too far in and ended in a thin point. The real end is blunt with a bowed upper edge. The lower edge is level (y 1.0228), the upper one level at y 1.0463 from 40 mm outwards. In the picture it only looks as if it rises, because of the angle.
- Ours had no end behind the outer tip and ran into the rim. The real one stops at z 0.900, about 9 mm short of the rim (two photos from behind, about 3 mm).
- The soft line below the lens is real: y 1.018, about 7 mm wide. Ours was at 1.012 and much softer.
- The line near the top edge in Honda's picture looks like a studio reflection. Not modelled.

## What it is now
- mirrors/repeater.ts: outline as height over length along the head, 0 at the inner tip, 179.5 mm at the rear end.
- mirrors/geo.ts: `repeater()` cuts the painted cap, adds the dark seat 0.7 mm down and the lens: 0.45 mm gap, bevel, face 0.3 mm above the paint. Head outline and 1878 mm width unchanged; the face moved by at most 1.2 mm for the shoulder line.
- mirrors/pattern.ts: facets 2.1 mm, fluted borders, silver reflector, bulb, drawn into three small textures at run time (1536 px, 768 px on phone and low). Flat, not modelled in depth. Colours are paler than in Honda's picture, whose backdrop is orange; photos of cars show the lens nearly clear.
- Blink: emission #ff7400 at 0.85 and colour #c8741a while lit. Higher values turn salmon pink through the neutral tone mapping.
- mirrors/mirror.test.ts: width, outline, gap, rear end.

## Sources
Honda's catalogue close-up; photos already in S/refs and S/photos; Wikimedia Commons: "Honda Fit W 1300 4WD" (side, best), "Honda Jazz 2007 (26058046970)" (rear, different mirror housing colour). eBay and Newegg refuse automated reading and were left alone. Honda's part numbers for the lamp, from seller listings only: 34300-SAA-013 and 34350-SAA-013 (not checked, not on the card).

## Open
- The lens behind the outer end: a sharp photo from behind would settle its height and the upright lines.
- Our head outline differs from Honda's by up to 2 mm (upper inner corner, lower outer corner). Left as it was, on purpose.

## Status
- 20:37:29 live, reviewer approved. Backup: S/shot-mirror/lens/backup-live-203729/src. Types clean, 400 related tests pass. Full tests run afterwards on S/shot-mirror/lens/app (identical to that live version), log full2.log. Copy script: golive.sh.
- Do NOT put the backup back whole: later steps (fixings 20:43, wording 20:44) changed live since, also src/ui/find/spots.ts. To undo the mirrors, take back only src/scene/body/mirrors/{geo.ts,Mirror.tsx}, remove repeater.ts, pattern.ts, mirror.test.ts there, and the one `mirrors:` line in spots.ts. Tell the reviewer first.
- Live page checked by me and the reviewer: no console errors, left and right blink separately. Phone build looked at: the lens outline is slightly angular close up, because phone shapes are thinned to 1 mm.

## Full tests, 20:55

Run on a copy identical to live of 20:37:29, src/perf included: 859 passed, 1 skipped. Two files (`src/ui/numbers/extra.test.ts` and `numbers.test.ts`) could not load because the copy had no `research` files. With those files added, both ran and all 21 tests passed. Steps copied to live after 20:37:29 are not covered by this run.
