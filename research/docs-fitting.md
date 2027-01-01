# Honda Jazz Mk1 / Fit GD: figures and pictures from fitting instructions

All folders below are under `/tmp/claude-1000/s/755234418129/scratchpad/docs-fitting/`. Model paths are under `/home/acorn221/projects/experiments/engine_model/`. Nothing in the project was changed.

**Levels:** DIM = maker's drawing or sheet, figure printed. SCALED = maker's drawing scaled by me. LIST = shop listing. PHOTO = photo in the maker's sheet. EXTRACT = maker's figure seen only in a search extract, sheet not seen.

**Cars:** "US Fit" is the 2007-08 GD3: same body frame, but LHD, 1.5 VTEC, longer bumpers and 195/55R15 tyres on the Sport (about 6 mm more radius than 175/65R14). No source here is for the exact target car (2004-08 1.4 i-DSI manual RHD); the UK/EU towbar sheets are the closest.

## 1. Height of the front frame rail above ground

Two Blue Ox tow-bar base-plate sheets print the attachment tab height above ground (12 3/4 in = 324 mm) and tab width (24 in = 610 mm). Both say the plate is fitted flush with the top and front edge of the frame rail. No sheet found prints the height of a frame hole; the values below are the printed tab height plus distances scaled off the isometric drawings.

- Known length: 610 mm tab spacing. Scale 2.655 px/mm (BX2252) and 2.882 px/mm (BX2245) at 600 dpi. Line slope .578, true isometric is .577.
- Independent check of the scale: rail outside faces come out 970 mm (BX2252) and 965 mm (BX2245); Honda's chart gives 970.
- Script: `/tmp/claude-1000/s/755234418129/scratchpad/dptools2/iso.py`.

| Point, mm above ground | BX2252 | BX2245 | Model now | Differs |
|---|---|---|---|---|
| Top edge of rail near the front end | 547 | 536 | 522 (`src/scene/frame/rail.ts:16`, 289 over the base, with `src/scene/chassis/ride.ts:24`) | model lower by 14 to 25; by 8 to 19 if the measured car had Sport tyres |
| Existing hole in rail side, passenger (left) side | 500 (takes M6) | 485 (takes M8) | not modelled as far as I saw | - |
| Rail underside, scaled from photos 17/18 by the plate's holes | 432 to 439 | - | 399 (166 over the base) | model lower by 33 to 40; weakest value, perspective not corrected |

**Reading:** the chart's base line would be about 241 to 267 mm above ground, middle about 252. The model has 233. That supports `CHART_BASE` near 0.259 instead of 0.240, with my error about ±15 mm.

**This supports a change but does not prove one.** Assumptions: tab height means the centre of the pin/socket; the drawings are to scale; "top of the frame rail" is the chart's 289 line and not a flange standing above it; the car was unladen. The two kits differ by 11 to 15 mm, though they may use different holes. US springs may differ. Against the model's other clues it agrees with the rear footwell fit (0.272) and disagrees with the rear wheel housing fit (0.205).

Sources: https://sdda.semadata.org/Standard/Blue%20Ox/BX2252.pdf (2007-08 Fit, US) ; https://www.catalograck.com/ImgVD/BLX/BX2245.pdf (2007-08 Fit, US). Level: tab height and width DIM, the rest SCALED.

## 2. Table by area

### Rear frame

| Figure | Source, car | Level | Model now | Differs |
|---|---|---|---|---|
| Spacer tubes standing inside the rear rail between its upper and lower sheet: 39 mm (front hole) and 30 mm (rear hole), Ø19. A side section shows them filling the rail | Witter HN54A, https://issuu.com/towsure/docs/hn54a, Jazz 2002→, UK/FR. Same three tubes in Towsure 242E, https://issuu.com/towsure/docs/242e, Jazz 2002-08, UK | DIM | 120 to 125 mm between rail underside and floor at x -1.5 to -1.7 (`src/scene/frame/rear.ts:18` and `floor.ts` `under`, computed from the code) | **Yes, about three times too deep**, if the holes lie in that stretch. Their x is not printed. The upper sheet is reached from inside the boot after lifting the carpet |
| Spacer tube in the rail: 36 mm, Ø18 | Brink 3816, https://www.sk-handels-gmbh.de/montageanleitungen/381600.pdf, Jazz 2002→, EU | DIM | as above | Agrees with Witter, a separate maker |
| Two rail holes per side for M10 through floor and rail; a third fixing goes through the rear panel, 16 mm spacer | Witter, Towsure | DIM | not checked hole by hole | - |
| Rail end is open, with a plastic cap to remove | Witter step 2 | DIM (text) | not checked | - |
| Existing holes used: A, and a pair B, M10 | Auto-Hak Y27A, https://www.vapol.cz/data//karat/nomen_soubory/1033118/NavodTazneY27A.pdf, Jazz 2002-08, EU | DIM (text and drawing) | not checked | - |
| Cross member under the spare wheel well has two existing M8 weld nuts and carries the towing loop | Draw-Tite 24776, https://images.carid.com/draw-tite/pdf/draw-tite-24776-installation-instructions.pdf ; Curt 11058, https://sdda.semadata.org/Standard/Curt%20Manufacturing/11058_INS.pdf ; both US Fit | DIM (text and drawing) | `WELL_MEMBER`, `src/scene/frame/rear.ts:51` | Shape worth comparing. Whether its end holes are chart points v and v1 is **not settled** |

### Front frame

| Figure | Source, car | Level | Model now | Differs |
|---|---|---|---|---|
| Existing hole in the rail underside about 70 mm (2 3/4 in) behind the rail's front end | Roadmaster 521558-1, https://images.carid.com/roadmaster/items/pdf/521558-1-installation-instructions.pdf, US Fit | DIM (drilled hole is 2 3/4 in back and lined up with it) | holes listed at `src/scene/frame/rail.ts:27`: none this far forward | Missing. It is **not** chart point a, which is about 261 mm behind the rail end |
| Bumper beam: 2 bolts on the driver's side, 3 on the passenger's (LHD car), 12 mm heads | Roadmaster | DIM (text) | `src/scene/frame/ends.ts:60` | Bolts not checked. The US beam may differ |
| Rail outside faces 965 to 970 mm apart | Blue Ox, as section 1 | SCALED ±7 | 970 (`src/scene/frame/rail.ts:18`) | No |

### Exhaust

| Figure | Source, car | Level | Model now | Differs |
|---|---|---|---|---|
| Rear joint: two bolts 8 x 1.25 mm with coil springs, 13 mm heads, 22 N·m, ring gasket | Honda AII 32376 (2007) and AII 37490 (2008, manual), https://www.bernardiparts.com/Images/Install/ , US Fit | DIM (text) | two sprung 8 mm bolts, 13 mm across flats (`src/scene/chassis/Exhaust.tsx:62-73`) | No |
| Rear silencer hangs on two rubbers, both on hooks at its rear end | Same Honda sheets; Westfalia (below) also shows two | DIM (drawing) | K1 and K2 behind the silencer (`Exhaust.tsx:124`) | No |
| Rear section length 820 mm | EEC EHA320, https://www.arnoldclarkautoparts.com/products/eec-exhaust-rear-box-eha320, Jazz 2002-09 | EXTRACT of a listing (page blocked) | 810, from Walker (`Exhaust.tsx:12`) | 10 mm conflict; both aftermarket |
| Aftermarket: pipe Ø50, tip Ø80, lowest point 150 mm above ground at standard ride height | Blitz 67097, https://www.blitz.co.jp/new-product/2008/2008-0115.pdf, GD1 01/2004-10/2007 and GD3, Japan, cars with Modulo aero parts | DIM | - | Do not use for the standard silencer |

### Suspension and wheels

| Figure | Source, car | Level | Model now | Differs |
|---|---|---|---|---|
| Rear beam spring perches have three holes each, M10x1.25x30 bolts used by a 22 mm bar | Progress 62.1060, https://images.carid.com/progress-technology/items/pdf/62-1060-installation-instructions.pdf, US Fit | DIM (text), PHOTO | not checked | - |
| Front upper spring seats are plastic insulators shaped to the original spring | TEIN, https://www.tein.co.jp/en/?p=24075, GD1/GD3 | DIM (text) | not checked | - |
| Lowering springs: -30/-30 (Eibach, H&R), -35 (Apex) | listings | LIST | - | Aftermarket, no standard length given |

### Roof and body outside

| Figure | Source, car | Level | Model now | Differs |
|---|---|---|---|---|
| Between roof-bar feet: front 950, rear 905 mm (±10) | PIAA/Terzo EH292, https://www.piaa.co.jp/products/car/terzo/pdfd/terzo0507/EH292=A-FIT(GD1.2.3.4).pdf, GD1-4 06/2001-09/2007, Japan | DIM | mouldings 1003 apart at the front bar's place (x about -0.17), 999 at the rear bar's (x about -0.77) (`src/scene/body/Front.tsx:59`) | Not the same points: feet stand inside or on the gutter. But both makers narrow by **40 to 45 mm** from front to rear bar, and the model's mouldings by about 4 mm. Worth checking against photos; part may come from where the feet sit |
| Bar scale: front 956, rear 916 mm | Thule kit 1312, https://manuals.online/thule/automobile-accessories/kit-1312/user-manual/1ztfh, Fit/Jazz 2002-08 | EXTRACT | as above | Same narrowing, 40 mm |
| Front bar about 150 mm ahead of the front door's rear edge; bars 600 apart (PIAA) or 700 (Thule) | as above | DIM / EXTRACT | - | The two makers place the bars differently |
| Front bumper: 4 small clips on top, 4 large clips and 2 washer screws below, 2 self-tapping screws at the wheel arches | Honda AII 31715, US Fit | DIM (drawing) | no bumper fixings found in `src/scene/body/Front.tsx` | Probably missing. US bumper |
| Grille: 2 screws and 7 tabs (4 upper, 3 lower) | Honda AII 31715 | DIM (text) | `src/scene/body/Grille.ts`, not checked | US part |
| Wheel arch liner: 3 clips at its rear edge; rear bumper end has 2 recesses and a mark underneath | Honda AII 31721, US Fit | DIM (drawing) | not checked | - |
| Rear bumper: 1 vertical screw at each tip, 3 screws in each wheel arch, 2 Allen screws at the top of the rear panel, 4 plastic plugs along the lower edge, push-fit clips on top | Witter HN54A | DIM (text) | not checked | - |
| Rear bumper cut-outs at the centre underside: 70 top / 100 bottom x 90; Brink 70 x 75; Auto-Hak 80 x 85, starting 65 mm from a clip slot | Witter, Towsure, Brink, Auto-Hak | DIM | - | These are cuts to make, not features of the car |

### Cabin and doors

| Figure | Source, car | Level | Model now | Differs |
|---|---|---|---|---|
| Front speaker adapter: outside Ø168, opening Ø143, 26 mm high | InCarTec 40-0703-165, https://www.incartec.co.uk/product/Honda-Jazz-2002-2008-165-mm-front-door-speaker-adapter-rings-panels-40-0703-165, Jazz 2002-08, UK | LIST | door opening Ø168 (`src/scene/body/doors/geo.ts:26` less 4 mm in `steel.ts:68`) | No for the outside size. Other sellers say 130 mm speakers: **conflict**; Crutchfield says 6 1/2 in for the US Fit |
| Sport tweeter Ø36.0, 37.9 mm deep | https://www.crutchfield.com/learn/2007-2008-honda-fit.html, US Fit Sport | EXTRACT | - | Not on the target car as far as known |
| Centre panel: 1 screw, two 8 mm bolts from below, 7 metal clips; heater controls 8 screws, 3 cables | Metra 99-7872, https://storage.googleapis.com/metra-static/documents/INST99-7872_web.pdf, US Fit LHD | DIM (text) | not checked | LHD panel is mirrored |
| Fuse box cover: 5 clips, 3 tabs | Honda AII 37484, US Fit | DIM (text) | not checked | LHD |
| Wipers: 510 or 525 driver, 380 passenger, 355 rear | https://www.wiperblades.co.uk/honda-jazz-years-2002-to-2008-wiper-blades/rear-screen and other sellers in the same search | LIST | not compared | Sellers disagree on the driver's side |

### Engine bay and underside

| Figure | Source, car | Level | Model now | Differs |
|---|---|---|---|---|
| **The air cleaner case and duct changed in June 2004**; HKS shows both versions side by side | HKS 70020-AH007, https://www.hks-power.co.jp/product_search/product/download/1687/ja/70020-AH007.pdf, GD1/2 L13A and GD3/4 L15A, 2001-06, Japan | PHOTO | `src/scene/engine/ancillaryShapes.ts`, `src/scene/bay/` | Check that the model follows the later one. The sheet does not say which engine is in each photo; the EU change date may differ |
| Steel undertray: 2 mm, 9 kg, uses factory holes: 2 at the front edge, 2 at the rear tips | https://skid.skid-plate.com/steel-skid-plate-for-honda-jazz, Jazz 2002-08 | LIST | - | No dimensions printed; not scaled, as no length is known |

## 3. Best pictures

| File | Shows |
|---|---|
| `rm-521558/frame.jpg`, `q.jpg`, `draw.png` | Bare front rail ends, beam and washer bottle fixings. Best front-frame photos found. US Fit; dealer plate only |
| `bo-2245/h-6.png` | Photos 12 and 13: rail sides, left and right, with their holes, sensor, wheel arch and beam area |
| `bo-2252/h-05.png`, `h-07.png`, `h-08.png` | Rail end with three holes; beam and brackets off the car |
| `tow-hn54a/p2.jpg` | Section through rear rail, boot floor and rear panel |
| `tow-westfalia/fit1.jpg`, `fit2.jpg`, `parts.jpg` | Drawn on the facelift Jazz: whole tail without bumper, rail ends, rear panel, silencer hangers. https://westfalia-automotive.com/fileadmin/pdf/ahv/338-honda/a338059691101-338050.pdf |
| `honda-muffler08MT/sheet.jpg` | Rear beam, spring, silencer, joint and hangers from below. US manual car |
| `hitch-dt24776/`, `hitch-curt11058/` | Spare wheel well's cross member and towing loop |
| `sway-progress/` | Two photos of the rear beam and spring perch (rear disc brakes, aftermarket springs) |
| `hks-70020/sheet.jpg` | Stock air cleaner before and after June 2004; bay with it removed; gearbox mount |
| `hks-15004/` | Front corner without bumper (GD3) |
| `honda-grille07/sheet.jpg`, `honda-splash07/sheet.jpg` | Front bumper off with all fixings; grille from behind; liner clips; rear bumper end |
| `honda-mats07/sheet.jpg` | Mat outlines and front seat rail region (LHD) |
| `honda-2007_Fit_PortableNAV_AII37590/sheet.jpg` | Column covers, meter visor, under-dash cover, fuse box (LHD) |
| `roof-piaa/p-1.png` | Roof gutter sections and bar places |
| `skidplate/p.jpg` | Undertray outline and holes |

## 4. Rejected

- GE (2008 onwards): Blue Ox 2248, Draw-Tite 24826 and 24920, HKS 80110 and 80230.
- SIARR NDM5087 (not this car). Blitz `ex-blitz/m.pdf` (Odyssey).
- Windscreen "71.5 x 47.2 x 8.5 in" for 73211-SAA-G02: a packing box. The 57 or 58 x 27.5 in windscreen figure is an unreliable Q&A answer.

## 5. Not found or blocked

- Printed height above ground of any frame hole.
- Front-to-back position of the towbar holes, and of the rail end from any chart point.
- Dimensioned drawings for skid plates, exhaust sections, window glass, boot liners, dog guards, blinds or covers.
- LPG tank or parking sensor guides with dimensions. One owner thread, not used for figures: https://forum.quattroruote.it/threads/jazz-a-gpl.117061/
- Standard spring free lengths from a parts maker.
- Fitting guides for the RHD dash.
- Blocked, links only: etrailer.com, manualslib.fr, autodoc.co.uk, arnoldclarkautoparts.com, frsport.com, crutchfield.com, manuals.online, the Falabella copy of a Thule manual (https://www.falabella.com.co/static/manuales/011015/32301063_Manual.pdf, contents unknown), and a Hasport manual (https://manualzilla.com/doc/6022216/1---hasport).
- Boot liners, dog guards, blinds, covers and glass got only light searching.

## Honda 2008 Fit (US) workshop manual, read online 2027-01-01
https://lemon-manuals.la/Honda/2008/Fit%20Base%2C%20Standard/ : a third-party copy. Facts only; no page or drawing goes in the repo. Read single pages, slowly; the zip is closed to bots (robots.txt).
US car: 1.5 VTEC, left-hand drive, **drum brakes at the rear**, so nothing for our rear discs.
- Front caliper: pin A is the lower one, pin B the upper (text). Used in data/pieces/under.ts.
- Door hinges, all bolts and nuts: 29 N·m, 8 x 1.25 mm (drawings 5456146, 5456147). Used; the bolts have the same numbers as ours.
- Same as ours: bracket 108, hose bolt 34, disc screws 9.8, driveshaft nut 181, damper bolt 54 and top nut 29, striker 18, pipe unions 15.
- Differs, ours kept (European manual): caliper bolts 23 (ours 22), front bleed screw 9 (ours 8), beam bolts 93 with 14 mm thread (ours 69, 12 mm).
- Brake pipe drawing 5456030 shows the runs, but not the letters C to X of the parts list.
- Also there, not read: wiring diagrams, connector views, ground points, trim removal, fuel, cooling. Civic Hybrid 2003-05 (1.3, two plugs per cylinder) is under /Honda/2005/.
