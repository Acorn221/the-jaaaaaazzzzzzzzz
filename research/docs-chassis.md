# Chassis figures: Honda Jazz Mk1 GD1 1.4 i-DSI, UK, facelift, model year 2008

Levels: **Honda** = Honda document. **Parts** = parts maker or parts shop listing. **Inferred** = worked out here, with the method given.
No owner measurement was found for any figure. "Snippet" = seen only in search results, the page itself was not readable.
The Honda workshop manual covers earlier cars (2002 on), not 2008. Model lines are under `/home/acorn221/projects/experiments/engine_model/src/`; `kin.ts` and `geo.ts` mean `scene/chassis/corner/`.
Model axes: x forward, y up, z right, mm here. The front hub is x 1225, y 282.

Source short names:
- MAN = http://www.hondafitjazz.com/manual/A00/HTML/ ; FB11, FB16, FB17 = https://www.honda.co.jp/factbook/auto/fit/200106/11.html (16.html, 17.html): Japanese Fit GD1 1.3 CVT, June 2001
- C247 = https://carparts247.co.uk/ ; OE pages are C247 `oe-part-number/<number>.html`, which pool many brands
- WIN = https://www.winparts.co.uk/ ; page numbers (p...) are listed at the end
- BREMBO = https://www.bremboparts.com/europe/en/catalogue/honda-jazz-ii-gd-ge3-ge2-1-3-idsi-gd1/000016317-1 (listed as 1.3 iDSi GD1, 61 kW, 03/2002 to 07/2008)

## Later correction: rack fore/aft

The linkage agent (a566248cd07c71898) reports a photo reading that puts the rack at x about 1063 +-12, and says x 1120 fails that photo and hits the gearbox and rear mount.
That conflicts with the x 1120 inferred below from Honda's 200 px picture. Prefer the photo; do not use x 1120. I have not checked the photo reading myself. The photographed car is an automatic.
The "about 30 mm" of rail clearance below goes with x 1120, so it no longer applies. Their rod length of 346 mm agrees with the 345 to 370 below.

## 1. Steering

| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Rack axis, fore/aft | x about 1120 (runs 1114 to 1131; allow +-20) | Japanese GD1 2001, RHD | FB11, picture 11_p01.gif | Inferred: camera fitted to a 200 px CAD picture, about 7 mm per pixel | 1070, EST, kin.ts:32 | Yes, about 50 further forward |
| Rack axis, height | y about 327 (320 to 336), hub +38 to +52 | as above | as above | Inferred | 335, kin.ts:32 | No, within error |
| Bellows, outer end | z about 380 | as above | as above | Inferred | Inner ball is put at 380, kin.ts:32 | The model has the ball where the bellows END is |
| Rack end (inner rod) length | 230 to 232.7 overall; 210 to 212 ball centre to tip | 53010/53011-SAA-J01, Jazz II | WIN p1411712, p1411711; https://shop.rolling.hu/catalog-item/SCHAEFFLER/passenger-cars-joints/8001 | Parts, several makers | - | see next rows |
| Track rod end | 179 ball centre to end, 196 overall (one brand 177) | 53540-SAA-003 | C247 oe 53540saa003; WIN p1584734 | Parts | - | - |
| Track rod, ball to ball | about 345 to 370 | as above | 210 + 179 less 20 to 45 of thread | Inferred; the thread engagement is assumed | about 270 (RACK to TIE, kin.ts:32) | Yes, 75 to 100 short |
| Outer joint height | y about 300 to 320 if x is 1115 to 1140 and z 645 | Japanese GD1 2001 | FB11 picture | Inferred, WEAK: joint is hidden behind the strut | [1115, 320, 645], kin.ts:32 | Not shown to differ |
| Toe with travel | Near linear both ways: toe-out in bump, slight toe-in in rebound; gearbox set as low as possible. Graph has no scale | Japanese GD1 2001 | FB11 text and 11_p04.gif | Honda | Same sign both ways: +0.69 deg at +50, +0.51 at -50 (`shot-rack/bump.txt`) | Yes, wrong shape |
| Lock, 185/55 R15 | inner 38 +-2 deg, outer 34 (reference) | Europe, 2002 on | MAN 00/SAA2E00000000000000NDAT04.HTML | Honda | mean 36, data/spec.ts:60; 38 and 34 stated at :143 | No |
| Lock, 175/65 R14 | inner 41, outer 36 | as above | as above; FB16 confirms the settings differ by wheel size | Honda | - | Not this car |
| Ratio, turns | 14.49:1, 2.83 | "Except KT" | MAN 9K/SAA2E9K000000000000NBAT00.HTML | Honda | same, spec.ts:142 | No |
| Rack travel | about +-61 for a 100 mm steering arm (43 per turn) | - | ratio and turns above | Inferred; arm length unknown | table searched to +-85, kin.ts:124 | - |
| Turning circle | 4.9 m radius on 15 inch, 4.7 on 14 | Japanese GD1 2001 | FB17 | Honda | - | - |

Rail clash: `scene/frame/rail.ts` puts the rail underside at about y 339 for x 1070 and y 368 for x 1120, so moving the rack forward gains about 30 mm.

## 2. Travel, struts and dampers

| Figure | Value (open / closed / stroke) | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Front strut | 534 / 356 / 178, rod 20 | Names 1.4 iDSI GD1 | Monroe G7275, C247 monroe-121522075.html | Parts | no limit found; rod 20 | Limit missing |
| Front strut | 536 / 358 / 178, tube 45 | Jazz II | TRW JGM1053T, C247 trw-209344.html | Parts | tube 51, geo.ts:161 | Tube 6 larger |
| Front strut | 538 / 358 / 180, tube 45 | Jazz II | Magneti Marelli 357099070200, C247 | Parts | - | - |
| Front strut | 535 / 352 / 183 | Japanese GD1, 10/2003 to 09/2007 | Roadsafe, https://totalengines.com.au/Part/Honda/FIT/GD/Shocks-and-Struts/Roadsafe/145972/Shock-Strut.aspx | Parts | - | - |
| Front bump stop | 92 to 93 long, 50 wide | 51722-SAA-G01/G02/E01 | C247 oe 51722saag01; Blue Print ADBP800028, WIN p1240864 | Parts | 55, geo.ts:168 | Yes |
| Rear damper | 510 / 348 / 162, rod 12.4 | Names 1.4 iDSI | Monroe 23968, C247 monroe-121520271.html | Parts | 445 at rest (computed from kin.ts), rod 12.4 | Rest length fits |
| Rear damper | 517 / 337 / 180, rod 14 | Jazz II | TRW JGT1008T, C247 | Parts | - | - |
| Rear damper | 517 / 334 / 183 | Jazz II | Magneti Marelli 357099070000, C247 | Parts | - | - |
| Rear wheel travel limit | rebound about 60 to 65; bump at most about 85 to 90 before the bump stop is counted | - | Monroe lengths put into the model's rear geometry | Inferred; assumes lengths are eye to top mount | no clamp found | Limit missing |
| Rear stroke | about 20 % more than the Honda Logo, no millimetres | Japanese GD1 2001 | FB11 | Honda | - | - |

The makers do not state where they measure from. Use strokes, not absolute lengths, at the front.

## 3. Springs

| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Front spring | 308 free, 150 outside, 12.25 to 12.3 wire, 4.4 turns | 51401-SAA-E51/E61/G01; Monroe names the 1.4 | Monroe SP3359, WIN p239903; Blue Print, https://spareto.com/products/blue-print-coil-spring/adh288343 | Parts, six makers | 152 outside, 12.2 wire, 4.6 turns, loaded 166, geo.ts:166 | Sizes agree; loaded length in doubt |
| Front rate | about 25 N/mm with 3.4 working turns; about 19 with 4.4 | from sizes above | G = 79 GPa | Inferred | "Not published", spec.ts | - |
| Front loaded length | near 190 at 25 N/mm; near 150 to 165 at 19 | - | corner load about 3 kN, assumed | Inferred, WEAK | 166 | Undecided |
| Rear spring | 276 free, 119 outside, 12.5 wire | 52441-SAA-N11 | C247 oe 52441saan11 (14 brands) | Parts | same, kin.ts:55 | No |
| Rear spring | 270 free, 119 to 120 outside, 12.5 wire | 52441-SAA-J02 | C247 oe 52441saaj02 (10 brands) | Parts | - | 6 shorter |
| Lowering springs, front / rear | 27.5 / 59 N/mm (Tein); 29 / 55 (Swift) | US GD3 1.5, NOT stock | heeltoeauto.com and swiftsprings.com, snippets | Parts | rear about 59 | Plausibility check only |

## 4. Arms, bar, hub

| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Anti-roll bar link | 300 long, rod 10, M10x1.25 | 51320-SAA-003/J01 | C247 oe 51320saa003 (most brands; others 303 to 320) | Parts | about 160, kin.ts:34; rod 9.6 | Yes, nearly half |
| Link ends | top about (1230, 570, 525), bottom about (1330, 290, 523), +-20 | Japanese GD1 2001 | FB11 picture | Inferred; the ends come out about 300 apart, matching the part | (1258, 520, 556) and (1295, 365, 536), kin.ts:34 | Bottom about 75 too high |
| Front bar diameter | 22 from Oct 2003 (18 to Nov 2002, 21 between), as bush bore | Japanese GD1 | https://durable.parts/catalog/JAPAN/2005/HONDA/FIT/GD1 | Parts, one source | 21, EST, geo.ts:314 | 1 small |
| Lower arm, bush to ball | 290 | 51350-SAA-E01 | CTR CQ0065R, C247 oe 51350saae01; photo scaling gives 288 | Parts, plus inferred | 300 sideways, kin.ts:28-30 | About 10 long |
| Ball fore/aft | 5 to 28 BEHIND the front bush | aftermarket arm | Febi 32420 photo scaled on its bushes | Inferred | 9.5 ahead | Possibly |
| Lower arm rear bush | 61.3 outside x 50 | 51350-SAA-E01 | ABS 210760, C247 | Parts | 51 x 34, geo.ts:186 | Yes |
| Lower arm front bush | 39 outside x 46 | as above | as above | Parts | 40 x 46, geo.ts:186 | No |
| Front wheel bearing | 38 x 73 x 40 | Jazz II | SKF VKBA 6825, FAG 713 6178 40 | Parts | not compared | - |
| Rear hub | flange 134, bore 28, spigot 62.5, M12x1.5 | 42200-SAA-E03 | C247 oe 42200saae03 | Parts | not compared | - |
| Subframe bolts | front pair 59 behind the axle line, 70 above base; rear pair 246 behind, 22 below base | body repair chart | Honda chart LEAD90/LEAD91, already in the project | Honda | used | No |

## 5. Alignment, wheels, ride height

| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Front camber, caster, toe | 0 +-1 deg, 2 deg 10' +-1, 0 +-3 mm | Europe, 2002 on | MAN NDAT04 | Honda | spec.ts:144 | No |
| Rear camber, toe | -1 deg, in 2 +-2 mm | as above | MAN NDAT04, NBAT00 | Honda | spec.ts:144 | No |
| Track, 15 inch | 1440 / 1430 | "Except KT"; same in Japan | MAN NBAT00; FB17 | Honda | same, spec.ts:53 | No |
| Ground clearance | 140 (Europe); 150 (Japan 2001) | - | MAN NBAT00; FB17 | Honda | 140, spec.ts:134 | No |
| Rim, 15 inch | 6J | Japan 2001 option; US 2007 | FB16; https://hondanews.com/en-US/honda-automobiles/releases/release-512adb5632d6b800c4b349004c34c037-2007-honda-fit-chassis | Honda | 5.5 inch assumed, wheel/geo.ts:24 | Yes |
| Offset, 15 inch | ET53 | "2002-2008 Jazz", 6J, 4x100 | https://www.ebay.ie/itm/196228763604, snippet | Parts, one seller | 45, EST, wheel/geo.ts:23 | Yes, 8 mm |

Support for ET53: Honda's track is 7.5 mm per side narrower on 15 inch than on 14 inch (1455 to 1440).

## 6. Brakes

| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Front disc | 258 x 21, min 19, from 01/2004 (240 x 21 to 12/2003) | GD1 1.3/1.4 | BREMBO | Parts | 258 x 21, spec.ts:56 | No |
| Rear disc | 239 x 9, min 8 | GD1 | BREMBO | Parts | same, spec.ts:56 | No |
| Front caliper piston | 51 | 45018-SAA-900, 21 mm disc | C247 oe 45018saa900 (49 of 49 brands) | Parts | 54, geo.ts:144 | Yes |
| Rear caliper piston | 30 | 43018-SAA-J50 | C247 oe 43018saaj50 (42 of 49 brands); BREMBO F 28 102 | Parts, two sources | body only, EST | - |
| Rear caliper mounting holes | 110 apart | 43018-SAA-J50 | C247 (10 of 10 brands) | Parts | pins 100 apart, geo.ts rear carrier | Check |
| Master cylinder, servo | 22.2 with a 9 inch servo | Europe 2004 1.4 LS CVT | https://www.amayama.com/en/genuine-catalogs/epc/honda-europe/jazz/2004_CVT/20354/steering/B__2400 (snippet); C247 oe 46100saag61 | Parts | servo about 208 across, Bay.tsx:79 | Check |
| Handbrake cables, rear discs | right 1695, left 1634 overall | 47510 / 47560-SAA-J53 | C247 oe pages (23 of 25 brands on the left) | Parts | sheaths 1504 / 1443, Pipes.tsx:58 | No: each is 191 less, which fits sheath against overall |
| Front hose | 545 to 550 (others 495 to 555) | 01464-SAA-G00 | C247 oe 01464saag00 | Parts | 547, hose.ts:5 | No |
| Rear hose | 333 to 335 (one brand 300) | 01468-SAA-G00 | C247 oe 01468saag00 | Parts | not compared | - |

## Conflicts

1. Front strut: European and Japanese listings give a 178 to 183 stroke. KYB 333474 for the US 1.5 gives 463 / 319 / 145 (snippet), and Sachs 313 586 carries the type code "30/20X150A", which looks like 150. Gabriel G52283, also US 1.5, gives 529 / 352 / 177 (snippet).
2. Front spring under the same Honda number: 308 x 150 x 12.25 (six makers) against 389 x 116 x 11.75 (KYB RA2789, Ashika) and 300 x 171 x 13.5 (Spidan 55477).
3. Rear spring: 276 or 270 free, by Honda number. Which one a UK 2008 car has is not known.
4. Rear damper: 162 (Monroe, KYB) against 180 to 183 (TRW, Magneti Marelli). US KYB 343487: 520 / 366 / 155 (https://partshawk.com/honda-fit-rear-shock-absorber-kyb-343487.html).
5. Rack end thread: M16x1 (13 of 14 brands) against M18x1.5 (Schaeffler, FAI).
6. Master cylinder: 20.6 (46100-SAA-013), 22.2 (46100-SAA-G61), 23 (Brembo C 28 007).
7. Front bar: 22 from the bush bore; Cusco's 24 mm bar is quoted as 128 % of standard (snippet), which works out near 22.6.
8. Honda's Japanese text says toe is linear with travel; the model's curve is a parabola.

## Not found

- Published rack height or position, rack length, rack travel, steering arm length or joint height.
- Published wheel travel in millimetres, front or rear, or its bump/rebound split.
- Honda's spring rates, scrub radius, kingpin angle.
- A subframe drawing with dimensions, or a knuckle photo beside a known size.
- Rear bump stop size, rear anti-roll bar size, wheel offset from Honda.
- Any Honda chassis document specific to the UK 2008 car.

Looked in: Honda manual copy above, Honda Japan 2001 press pages, Honda US 2007 press release, parts sites above, web searches for owner measurements and coilover data.

Not readable, and not worked round: autodoc.co.uk, onlinecarparts.co.uk (febest-11405022.html), jegs.com (KYB 333474), heeltoeauto.com, azmotorfactors.co.uk, Honda Japan's 2004 and 2005 press pages (all refused); swiftsprings.com, partcatalog.com, speedscience.co.nz, simplycarparts.co.uk, web.archive.org (rate limited); topgear.com, masuma.com, dynaparts.fr (page gone).

## Page addresses

WIN pages: exact addresses are in `shops/idx.txt` beside this file. Saved copies are in `shops/`, `oe/`, `manual/` and `factbook/`. The camera fit is `tools/cam.py` and its sensitivity runs `tools/sens.py`.
