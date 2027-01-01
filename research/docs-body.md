# Honda Jazz GD body, frame, floor and exterior: figures found

Target car: UK Jazz 1.4 i-DSI, GD1, RHD, facelift, 2008. No document found is for exactly that car; every row names its own car.
Heights are above the ground in mm. In the model the road is at y = 0.007, so *height = (y - 0.007) x 1000*. Paths are under `/home/acorn221/projects/experiments/engine_model/src/`.

Levels: **Honda** = Honda document; **Lab** = test laboratory; **Parts** = parts maker or seller listing; **Inferred** = worked out here from the sources named.

Sources
- **S-side**: NHTSA test 5669, side NCAP, MGA Research, 11 May 2006. https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v05600/v05669R001.pdf
- **S-front**: NHTSA test 5664, frontal NCAP, 9 May 2006. https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v05600/v05664R001.pdf
- **S-photo**: photos of 5664, https://nrd-static.nhtsa.dot.gov/photos/vehdb/v00000/v05600/v05664P0NN.jpg (NN = photo number; 5669 alike)
- **S-EU**: Honda Europe press release "Jazz 02", 6 Jan 2002. https://hondanews.eu/eu/et/cars/media/pressreleases/34284/jazz-02
- **S-JP**: Honda Japan Fit press information, June 2001. https://www.honda.co.jp/factbook/auto/fit/200106/18.html (page number NN.html)
- **S-CA**: Honda Canada 2007 Fit specifications. https://hondanews.ca/en-CA/releases/release-8fc82b627f7df171158b476616051908-2007-fit-specifications
- **S-IIHS**: https://www.iihs.org/ratings/vehicle/honda/fit-4-door-wagon/2007

Cars: **US07** = 2007 Fit Sport, US market, LHD, 1.5, built 3/06, 195/55R15 tyres and longer bumpers. **EU02** = European launch Jazz, LHD/RHD not stated, 3830 long. **JP01** = Japanese launch Fit, 3830 long. By nominal tyre size the US07 stands about 5 mm higher than the UK car on 185/55R15 (inferred).

## 1. Base line of the frame repair chart

**Its printed height was not found.** Four indirect checks. All use the US07 car, and the first, second and fourth depend on an unknown: Data sheet 15 does not say whether its heights are for the car as delivered or loaded for the test (the front stands 13-17 mm lower loaded, the rear about 35-40 mm).

| Check | Base above ground if "as delivered" | If "as tested" | Level |
|---|---|---|---|
| Strut fixing height 855 (S-side sheet 15) minus chart b 592, itself only scaled off the drawing. Any nut or plate measured on top lowers this | 263 or less | 279 or less | Inferred |
| Sill bottom 180 (same sheet), and flat sill underside found 45-60 below the base (photo fit, next line). Assumes 180 is the flat underside, not the pinch flange | 225-240 | 250-268 | Inferred |
| Photo fit on S-photo 26, 28, 30, 64, chart points as control: gives heights relative to the base only, not above ground | - | - | Inferred |
| Bumper beam 400 to 525: compatible with the rail end at chart a (+166) and mount c4 (+289) for a base of about 235, but the sheet does not say the beam is level with the rail. Weak | about 235 | about 250 | Inferred |

Model: `CHART_BASE = 0.24` (scene/chassis/ride.ts:24) = 233 above the road. **Verdict: consistent, not confirmed.** Spread is about 225 to 268; if it is wrong it is more likely too low than too high. Do not move it on this evidence. A tape measurement from the ground to hole j (x 0.525, z +-0.505, 63 below the base) on a real car settles it.

## 2. Frame and floor

| Figure | Value | Car | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Chart points g, e, h, j, n, v seen on the real car | plan positions fit within about 10 mm | US07 | S-photo 26, 28, 30 | Inferred | frame/layout.ts CHART | Agrees. The points were also the fit's starting control, so this is a consistency check |
| Chart hole m (x -0.21, z +-0.3685) | possible holes sit 16-36 mm further in | US07 | S-photo 28 | Inferred | same | Open: may be the wrong holes |
| Sill underside: flat steel strip with round white plugs, z about +-0.68 | x = 0.42, 0.31, 0.14, -0.10, -0.27, -0.39, -0.50 (+-10 mm) | US07 | S-photo 28, 30, 64 | Inferred | no plugs seen in `SILL`, frame/layout.ts:44 | Check, probably missing |
| Height of that strip relative to base | -45 to -60 between x 0.31 and -0.39 (+-15); about -83 at x 0.42 and -40 at -0.50, where the fit may bow | US07 | same | Inferred | `floor` 0.226 = -14; `low` 0.196 = -44 | **Yes: flat floor about 30-45 mm lower** |
| Sill bottom / top | 180 / 345 | US07 | S-side sheet 15 | Lab, load state not stated | pinch bottom 189, floor 219, top 318 | Top 27 mm higher in the lab figure |
| Pinch weld at rear wheel well | 149 | US07 | S-side sheet 6 | Lab, load state not stated | 189 | 40 as printed; about 4 if measured loaded |
| Sill height at front wheel / door front / B post / rear wheel | 157 / 150 / 158 / 156 | US07 Sport with side skirts | S-side sheet 6 | Lab, load state not stated | - | Skirts: do not copy to a UK car without them |
| Sill top, side view | 223 | US07 loaded for test | S-side sheet 7 | Lab, "as tested" stated | - | Different point from sheet 15's 345 |
| Front axle to A pillar; A to B; B to rear axle; B to C | 345; 1120; 984; 645 | US07 | S-side sheet 15 | Lab | puts A at x 0.88, B at -0.24, C at -0.885; door seam -0.225 to -0.246 | B agrees; first three sum to 2449 |
| Longitudinals: spacing, width, top height | 840, 35, 370 | US07 | S-side sheet 15 | Lab | chart a pair is 913 apart | Conflict, see below |
| Strut fixing width | 1075 | US07 | S-side sheet 15 | Lab | 1092 (chart) | 17; keep Honda's chart |
| Bumper beam bottom / top | 400 / 525 (125 tall) | US07 | S-side sheet 15 | Lab | `BEAM` 0.405-0.5 (frame/ends.ts:60) = 398 / 493, 95 tall | Top 32 lower in model; US beam may differ |
| Engine bottom / top | 190 / 885 | US07, 1.5 VTEC, **not** the i-DSI | S-side sheet 15 | Lab | - | Not transferable |
| Floor behind the seats, sheet or covering not stated | 462; load bay length 1740 | EU02 | S-EU | Honda | boot board 0.451 = 444 (interior/boot/geo.ts:14) | Model 18 lower |
| Load floor | 470 high, 1720 long | JP01, FF | S-JP 07 | Honda | same | Model 26 lower |
| Extra stiffening: front panel, larger gussets, steering hanger beam as structure, C pillar, tailgate opening as a full box | pictures and text | EU02, JP01 | S-EU; S-JP 12, 13 | Honda | frame/ends.ts, side.ts | Compare by eye |
| Body bending / torsion stiffness | 210 % / 116 % of the Honda Logo | JP01 | S-JP 12 | Honda | - | - |
| Bare floor and toe board: a raised strip up the toe board, pressed ribs, sealed cross seam, black damping sheet on the flat floor | picture | US07, left side | S-photo 42 | Lab | chassis/geo.ts, frame/floor.ts | Compare by eye |

Real underside photographs, listed until now as not found: S-photo **26** front, **28** middle, **30** rear, **64** whole car after the crash. Local copies: `/tmp/claude-1000/s/755234418129/scratchpad/docs-body/nhtsa/t5664/ph/v5664_NN.jpg`. LHD car with the 1.5 exhaust. 5669 photo 36 shows a rear door opening with seal, striker and hinge-side door edge.

## 3. Doors, openings, glass and exterior

| Figure | Value | Car | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Door opening angle | front about 70 deg, 3 stages; rear almost 70 deg, 2 stages | EU02 (JP01 also about 70) | S-EU; S-JP 06, 15 | Honda | 1 rad = 57.3 deg, both (body/hinges.ts:6) | **Yes, 13 deg** |
| Front door front edge to rear door rear edge | 733 + 1223 = 1956 | US07 | S-side sheet 6 | Lab, height of measurement not stated | about 1945 (geo/body.ts SIDE) | 11 |
| "Door opening width": upper / lower | left 854 / 828, right 855 / 833 | US07 | S-front sheet 13 | Lab; upper is "inside window jam" | not compared | - |
| Front window opening | 494 | US07 | S-side sheet 6 | Lab, where measured not clear | - | - |
| Roof rail bottom / top | 1370 / 1450 | US07 | S-side sheet 15 | Lab, load state not stated | not compared | - |
| Window sill / window top | 910 / 1413 | US07 loaded | S-side sheet 7 | Lab, "as tested" | not compared | Add about 25 for unloaded |
| Windscreen angle | 27.7 deg | US07 | S-front | Lab | not compared | - |
| Windscreen edge length | 2074 a side, 4148 total; lower edge 1325; A 1137, D 843 | US07 | S-front sheet 8 | Lab; read the figure before using the letters | - | - |
| Tailgate loading lip | 600, unladen | EU02 | S-EU | Honda | opening edge y 0.605 = 598 (geo/body.ts OPENING) | Agrees |
| Front overhang | 715 (rear then 665) | EU02, 3830 | S-EU | Honda; rear inferred | 719 / 677 at 3845 | Agrees; sum of the extra length is 16 |
| Bonnet leading edge | 675 | US07 | S-side sheet 15 | Lab | not compared | US nose differs |
| Wheel arch lips LF/RF/LR/RR, as delivered | 632/635/629/636 and 644/649/637/645 | US07, two cars | S-side, S-front | Lab | 658 front, 638 rear | Front 9-26 higher in the model, rear agrees |
| Cabin length x width x height | 1835 x 1385 x 1280 | JP01 | S-JP 18 | Honda | - | - |
| Track F / R | 1440 / 1430 on 185/55R15; 1460 / 1445 on 175/65R14 | EU02 | S-EU | Honda | check the wheels fitted | - |
| Ground clearance | 150 | EU02, JP01 | S-EU, S-JP 18 | Honda | 140 (data/spec.ts, manual) | Conflict |
| Turning circle at wheel | 9.4 m (14 in), 9.8 m (15 in) | EU02 | S-EU | Honda | - | - |
| Tailgate strut | 414-415 long, 160 stroke, 22 body, 10 rod, 500-510 N | GD, listings | Monroe ML5911, Mapco 91279, from search snippets only; maker page https://www.mapco.com/en/carparts/42849/mapco-91279-2-daempfer-heckklappe/ did not show the figures | Parts | 414 / 160 / 22 / 10 (body/Boot.tsx:81) | Agrees; force is new |
| Wiper blades | 525 + 375 front, 350 rear | GD 2002-08 listing | https://www.oximo.pl/en/wiper/honda-jazz-ii-gd-hatchback-2002-03-01-mt-0/ | Parts | 530 + 355 (body/Wipers.tsx:90) | Other listings 510-530 and 355-380; keep |
| Frontal offset crash: footwell / A pillar movement | 7-11 cm / 1 cm | US07 | S-IIHS | Lab | - | Shows the cell stays intact |

## 4. Conflicts

1. **Load state of the NHTSA heights.** Pinch weld 149 (sheet 6) and sill bottom 180 (sheet 15) differ by 31. That is either flange depth in one state, or the same edge measured loaded and unloaded. A rough scaling of side photo 5664-08 suggests a loaded car, but its arch lips came out 10-50 below every printed arch height, so it settles nothing.
2. **Longitudinal top 370, spacing 840** does not fit the chart's rail end (913 apart, mount at base +289, about 520 above ground). The laboratory may have measured another member. Keep the chart.
3. **Same table in both NHTSA reports.** Sheet 15 is identical for two different cars, so it is one measurement, not two.
4. **US length**: 3963 (laboratory) against 3999 (S-CA). Neither applies to the 3845 UK car.
5. **Ground clearance**: 140 (manual), 150 (S-EU, S-JP), 125 (an Australian listing).
6. **Boot floor**: 462 (S-EU), 470 (S-JP), about 476 (RIDC, already in the project), 444 in the model.
7. **Strut length**: 414, 415, and 428 with 136 stroke (Triscan 8710 40244, https://spareto.com/products/triscan-gas-spring-boot-cargo-area/8710-40244, fit not checked).

## 5. Not found

- **Printed base-line height; Car-O-Liner, Celette, Chief sheets.** Searches gave no open copy. A paid Japanese body-dimension book covers GD1-4. Its free correction list gives B-D 846, B-d 1241, D-b 1260, b-d 845, B-f 1255, L-k 1552 with unexplained letters and no heights: https://bsrweb.jp/product/measure/revice/7045111?maker=7
- **Honda GD body repair manual**: pillar, sill and roof rail sections, steel grades, sheet thickness, weld layout, cut lines. Only later Fits turned up. techinfo.honda.com blocks automated access and was left alone; its subscription is the lawful route.
- **Shut-line gaps and opening dimensions.** The workshop manual pages at hondafitjazz.com describe the adjustments but print no gaps.
- **Drag coefficient and frontal area.** No Honda figure. One listing *estimates* Cd 0.36. The model's 0.72 m2 stays a guess.
- **Door mass, boot opening width and height, glass maker sizes, mirror width from Honda, rescue sheet.**
- **UK 2008 colour list.** Sirius Blue Metallic B-528M is in a 2008 Jazz paint-code list (https://carpaintcode.vernicispray.co.uk/2-en-418-2008-honda-jazz-2008.jsp, seen as a search result), not in a Honda UK document. **Trap:** the file https://autocatalogarchive.com/wp-content/uploads/2016/10/Honda-Jazz-2008-UK.pdf is the *next* Jazz (i-VTEC, file dated April 2009). Its colours and sizes do not apply. The 2002 European list (S-EU) has Ice Blue, not Sirius.
- **2004 Euro NCAP report (Jazz 1.4 SE, RHD).** Euro NCAP's current site gave only later cars. A Polish summary says the cabin was stable with minor damage: https://www.autocentrum.pl/euroncap/honda/jazz-1.4-se-rhd-2004/
- Not opened: ANCAP report. NHTSA 6117 was only keyword-searched and showed no body dimensions.
