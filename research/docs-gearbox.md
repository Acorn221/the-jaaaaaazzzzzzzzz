# Gearbox, clutch, differential, linkage and driveshafts: figures with sources

Researched 31 December 2026 for the UK Jazz 1.4 i-DSI SE 5-speed, 2008. Model lines are as saved at about 00:30; other agents may be editing, so check them.

## The main find

**Honda's own European parts catalogue for this exact car can be read: 2008 JAZZ, Great Britain (KE), 5MT, 1.4 SE** (catalogue 17SAA801), shown by catcar.info. It gives part numbers, printed sizes and one exploded view per group. The drawings are in `drawings/`, 1920 px wide.

**The workshop manual for the earlier car applies to nearly all of the 2008 gearbox.** I compared the 2003 and 2008 UK 1.4 SE catalogue pages for mainshaft, countershaft, transmission case, forks, differential and driveshafts:

| Same number in 2003 and 2008 | Changed |
|---|---|
| Mainshaft, countershaft, all ten gears, 1-2 and 3-4 synchro sets, collars, washers, needle bearings, friction dampers, all ball bearings on the shafts, transmission case, all shims, detent spring, screw and ball, 5th fork, reverse shift holder, reverse lock cam, final driven gear and its bolts, speedometer drive gear, both driveshafts and their joints | 1-2 fork, 3-4 fork and 5-R shift piece (-000 to -010); 5th synchro set (23626-PLW-305 to 23626-REM-305); differential case (41100-PWL-A00 to -A01); differential bearings (91005-PL0-008 to 91005-PHR-003, both 6207); reversing light switch and locknut (new number part-way through production) |

So clearances for the shafts, gears, collars, needle bearings and shims carry over (**inferred** from identical part numbers). For the two forks, the 5-R piece, the 5th synchro set and the differential case, a 2008 figure is still unconfirmed. Clutch case, clutch release, change lever and clutch pages were not compared with 2003.

Limits: the page text was read through a fetch tool that turns pages into text, and I checked it against the drawings' callout numbers where I could. The catalogue as shown has **no quantity column**; quantities below are counted from callouts in the drawings or come from the audit. catcar.info is a third-party viewer of Honda's data, not a Honda site.

Levels: **HONDA-CAT** Honda parts catalogue, 2008 UK 1.4 SE 5MT. **HONDA-WM** Honda workshop manual, L12A/L13A 5MT (already used by the model). **MAKER** bearing or parts maker listing, or a shop's copy of one. **OWNER** owner list. **INFERRED** calculated or deduced. "Snippet" = seen only in a search result; the page refused automated access.

## 1. Figures

### Bearings and seals

| Figure | Value | Honda number | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|---|
| Mainshaft, clutch end | ball 26 x 52 x 15 | 91002-PHR-003 | 2008 UK 1.4 SE | M-1 no. 7 | HONDA-CAT | layout.ts:42 | no, confirmed |
| Mainshaft, outer end | ball 26 x 72 x 15.5 | 91004-PLW-A01 | same | M-4 no. 14; NTN SC05B97 at bearingoptions [1] | HONDA-CAT, MAKER | layout.ts:41 | no, confirmed |
| Countershaft, clutch end | roller 34 x 59 x 20 | 91101-PHR-003 | same | M-1 no. 8; NTN TNB44190 / NK34x59x20 (snippet) [2] | HONDA-CAT, MAKER | layout.ts:44 | no, confirmed |
| Countershaft outer pair, inner bearing | **"special ball, 6205"** | 91006-PHR-003 | same | M-5 no. 13 | HONDA-CAT | layout.ts:43 | no. **Settles ball, not needle.** 6205 is 25 x 52 x 15 by standard |
| Countershaft outer pair, outer bearing (snap ring groove, locknut side) | ball 25 x 52 x 14/15, NTN | 91003-P21-003 | same | M-5 no. 12 and drawing | HONDA-CAT | layout.ts:47, small.ts:76 on | no. "14/15" is printed and not explained |
| Differential, two | sealed ball 6207, NTN | 91005-PHR-003 | same | M-8 no. 6, drawn twice | HONDA-CAT | layout.ts:87 (35 x 72 x 17) | no. 35 x 72 x 17 is the standard 6207 size |
| Seal, input | 26 x 40 x 7, NOK | 91216-PHR-003 | same | M-1 no. 10 | HONDA-CAT | as stated on card | no |
| Seal, differential, clutch side | 35 x 58 x 8, NOK | 91206-PHR-003 | same | M-1 no. 9 | HONDA-CAT | as stated on card | no |
| Seal, differential, gearbox side | 35 x 56 x 8, Arai or NOK | 91205-PL3-A01 or -A02 | same | M-2 no. 13 | HONDA-CAT | as stated on card | no |
| Seal, shift shaft | 18 x 30 x 7, NOK | 91215-PHR-003 | same | M-6 no. 18 | HONDA-CAT | small.ts (seal) | no; no longer "US 1.5 only" |
| Seal, select lever | 16 x 23 x 5, Arai or NOK | 91209-PE9-003 or -005 | same | M-6 no. 17 | HONDA-CAT | small.ts (dustSeal) | no; as above |
| Needle bearings, 3rd, 4th, 5th gear | 35 x 39 x 24, three (three callouts drawn) | 91105-PHR-003 | same | M-4 no. 15 | HONDA-CAT | small.ts:87 | 24 long for 3rd. **4th and 5th are fitted between neighbours, about 23.4 long**: check |
| Needle bearing, 1st gear | 38 x 43 x 22 | 91103-PHR-003 | same | M-5 no. 14 | HONDA-CAT | small.ts:92 | no |
| Needle bearing, 2nd gear | 40 x 45 x 22.5 | 91104-PHR-003 | same | M-5 no. 15 | HONDA-CAT | small.ts:92 | no |
| **Clutch pilot bearing** | **15 x 28 x 7**, NTN TMB902LLB | 91006-PWA-008 | Honda number is on the 2008 UK page; size from a seller | E-18 no. 11; jdmshop (snippet) [3] | HONDA-CAT for the number, MAKER for the size | small.ts:201: 15 x 31 x 9 | **YES** |
| Release bearing | 31 x 68 x 23 (one unlabelled seller figure) | 22810-PLW-005 (NSK) or 22810-RPF-003 (Fujikoshi) | number 2008 UK; size from a seller | M-3 no. 1; fitinpart (snippet) [4] | HONDA-CAT, weak MAKER | details.ts:167: 64 across, from a photo | conflict, see below |

### Gears and shafts

| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| 3rd gear teeth | 29/36 is the **only** pair giving 1.241 | L13A | calculated, `tools/ratios.py`: 9 to 59 teeth, sums 50 to 90 | INFERRED, strong | spec.ts:37 | no |
| Reverse teeth | 13/42 is the only pair giving 3.230 | L13A | same | INFERRED, strong | spec.ts:38 | no |
| Final drive teeth | 18/74 is the only pair giving 4.111 | L13A | same, sums up to 110 | INFERRED, strong | spec.ts:39 | no |
| 1st gear teeth | 14/44 or 21/66 | L13A | same | INFERRED | 14/44 | no. 21/66 is implausible: 1st is drawn as the smallest gear on the shaft |
| 2nd gear teeth | 20/35, 24/42, 28/49 or 32/56 | L13A | same | INFERRED | 20/35 | **still open** |
| 4th gear teeth | 32/31 or 33/32 | L13A | same | INFERRED | 32/31 | **still open** |
| 5th gear teeth | 41/33 or 36/29 | L13A | same | INFERRED | 41/33 | **still open** |
| 4th/5th collar | 29 x 35 x 52 | 2008 UK | M-4 no. 10, 23915-PHR-010 | HONDA-CAT | agrees | no |
| 5th hub collar | 26 x 35 x 12 | 2008 UK | M-4 no. 11, 23916-PLW-000 | HONDA-CAT | small.ts collar5 | no |
| 2nd gear collar | 34 x 40 x 27.5, one oil hole drawn | 2008 UK | M-5 no. 8, 23912-PHR-000 | HONDA-CAT | small.ts:92 | size agrees |
| Clutch-end spline | **20 teeth, 22 mm** | disc 22200-PWA-005, the 2008 UK number | seller of that number, 190 x 134 x 20x22 (snippet) [5] | MAKER | shaft small.ts:58, disc details.ts:161: 20 teeth, radius about 10.4 to 10.8 | tooth count agrees; 22 mm across suggests radius 11 |
| Countershaft form | splined in one run from the 1st/2nd hub to 5th gear, one oil hole beside the final gear | 2008 UK | M-5 drawing | HONDA-CAT | small.ts counter | check by eye |
| Tapered cone ring | flat ring with four projections of different shapes, not evenly spaced | 2008 UK | M-4 no. 9 drawing | HONDA-CAT | small.ts cone: three equal tabs and a finger | check by eye |

### Small hardware (all HONDA-CAT, 2008 UK 1.4 SE)

| Part | Size | Source | Model now | Differs? |
|---|---|---|---|---|
| Reverse fork and lock cam bolts | 6 x **22.5**, 90028-PB6-010 | M-7 no. 7 | small.ts:117 and :129: 14 long | **YES** |
| 5-R piece bolt and shift arm bolt | 8 x 24, same part 90029-611-010 | M-7 no. 8, M-6 no. 15 | small.ts pieceBolt, about 11 shank | **check** |
| Shift arm cover bolts | 6 x 20 | M-6 no. 21 | details.ts shiftCover, heads only | cosmetic |
| Select lever roller | 4 x 19.8 | M-6 no. 22 | small.ts:160 | no |
| Roller bolt | 6 x 8 | M-6 no. 20 | small.ts:160: 3.5 long | **YES**, minor |
| Speed sensor bolt | 6 x 20 | M-3 no. 12 | small.ts:179: 14 long | **YES** |
| Joint bolts | 8 x 40 | M-2 no. 18 | housing.ts | check length |
| Cable bracket bolts | 8 x 45 | M-1 no. 13 | housing.ts | check length |
| Dowels, housings and engine | 14 x 20. **Four drawn: two to the engine, two to the casing** | M-1 no. 11 | both pairs present (small.ts:221) | no, count confirmed |
| Dowels, shift cover | 8 x 10, two drawn | M-6 no. 19 | small.ts dowels | no |
| Detent ball | no. 10, 5/16 in | M-2 no. 19 | small.ts detentParts | no; no longer "US 1.5 only" |
| Mainshaft shims | 41, 72 mm, 0.60 to 1.80 in steps of 0.03 | M-2 no. 5 | on card | no |
| Differential shims | 17, 72 mm, 1.00 to 1.80 in steps of 0.05 | M-8 no. 4 | on card | no |
| Mount studs | 10 x 70, two drawn | M-2 no. 11 | housing.ts:232 | check length |
| Plugs and washers | drain 14 mm, filler 20 mm, sealing screw 32 mm; washers 12, 14, 18, 20 mm | M-2 nos. 9, 10, 12, 14 to 17 | present | no |
| Speed sensor | the type **with** separate gear, spring, washer, stop ring and seal ring (78410-SAA-003) | M-3 nos. 6 to 11 | small.ts, modelled that way | no. **Settles which of Honda's two sensors this car has** |
| Reversing light switch | 28700-PWL-003, or -013 from gearbox no. 4007452 | M-2 no. 8 | in the wiring | - |

### Clutch and hydraulics

| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Disc | 190 outside, **134 inside**, 20 x 22 spline | 22200-PWA-005, the 2008 UK number | [5] and Autodoc's Valeo 826758 entry [6] (snippets) | MAKER | layout.ts:91-92: 190, inside worked out as about 137 | 190 supported; inside differs, see conflicts |
| Cover | 210 bolt circle, 223 overall | Valeo 826758 for Jazz and City | [6] (snippet) | MAKER | build.ts: bolts on 230, cover 242 across | **YES** |
| Disc form | four damper springs | 2008 UK | E-18 no. 4 drawing | HONDA-CAT | details.ts:145, four | no |
| **Flywheel ring gear** | **109 teeth** | 22100-PWA-005; the same number is on the 2008 UK page and the 2007-2008 US Fit | E-18 no. 2; A-Premium and eBay listings [7] (snippets) | HONDA-CAT for the number, MAKER for the teeth | layout.ts:93: 110 | **YES** |
| Flywheel mass | about 8.7 to 8.8 kg (19.1 to 19.4 lb, shop weight) | same number | hondapartsnow [8] | MAKER, may include packing | - | - |
| Flywheel locating pins | three, in the clutch face | 2008 UK | E-18 drawing | HONDA-CAT | not found in build.ts | **missing** |
| Flywheel bolts, cover bolts | 12 mm; 8 mm twelve-point | 2008 UK | E-18 nos. 7, 9 | HONDA-CAT | build.ts: hexagon heads | **YES**, cover bolts |
| Slave cylinder bore | 19.05 mm (3/4 in) | 46930-SAA-013, the 2008 UK number | shuangyi [9] (read); Metelli 54-0134 and LPR 3024 (snippets) | MAKER | small.ts:211: 18.6 piston in it | no |
| Slave mounting | holes 30 apart, thread M10 x 1 | LPR 3024 | snippet [10] | MAKER | - | check |
| Slave bolts | 8 x 30, 90106-S7A-E00 | 2008 UK | B-23-21 no. 39 | HONDA-CAT | - | check |
| Master cylinder bore | 15.87 mm (5/8 in) | 46920-SAA-J04, the 2008 UK right-hand-drive number | DLJ and Alibaba (snippets) [11] | MAKER | not modelled inside | - |
| Hydraulic route, right-hand drive | master cylinder, pipe A across the bulkhead, bracket, hose, **damper on its own bracket**, pipe B, slave | 2008 UK | B-23-21 drawing | HONDA-CAT | bay/clutch.ts: pipe, hose, pipe, taken from the left-hand-drive drawing | **YES, no damper.** The drawing shows connection order, not the route across the car. Read off thin leader lines, so check pipe B against the hose end |

### Shift linkage

| Figure | Value | Source (2008 UK, HONDA-CAT) | Model now | Differs? |
|---|---|---|---|---|
| Washers on the shift cable end | **one 1.6 mm and one 0.5 mm** | B-34 nos. 9, 10 | small.ts:227: two of 1.3 | **YES** |
| Washers on the select cable end | one 1.6 mm and one 0.5 mm | B-34 nos. 11, 12 | small.ts:228: two of 1.3 | **YES** |
| Split pins | 2.0 x 18, three drawn | B-34 no. 14 | small.ts:224: 16.5 long, 1.2 wire | close |
| Cable clips | three drawn: two at the gearbox, one at the lever | B-34 no. 7 | small.ts cableClips: two | lever end missing |
| Lever housing bolts | 8 x 32 (Japan-built cars) or 8 x 30 (China-built), each through a collar and a floating rubber | B-34 nos. 3, 5, 13 | not found | **missing** |

### Driveshafts

| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Lengths | left 501 to 506, right 787 to 792 mm | L13A; same shaft numbers (44306-, 44305-SAA-E00) in 2003 and 2008 | workshop manual; B-21 both years | HONDA-WM, carry-over INFERRED | layout.ts:85 | no |
| Joint types | outer ball joint, inner tripod, both sides. No intermediate shaft or support bearing | 2008 UK | B-21 drawing | HONDA-CAT | yes | no |
| Outer joint, wheel spline | 26 teeth | 44014-SAB-N21, the 2008 UK number | Löbro 304683 [12], HO-59 [13] (both read) | MAKER | Driveshafts.tsx:82: 26 | no |
| Outer joint, shaft spline | **28 teeth** | same | [12], [13] | MAKER | Driveshafts.tsx:72: plain shaft | **YES** |
| Outer joint | 84 across, seal land 54 (another brand 52), 135 long (133), M22 x 1.5 | same | [12], [13] | MAKER | :80, :82: 81 across, about 121 long | **YES** |
| Inner joint, shaft spline | 28 teeth | 44310-S5A-J00 and -300, both 2008 UK numbers | TTF-2025 [14] (read) | MAKER | none on shaft | **YES** |
| **Inner joint, differential spline** | **25 teeth**, 35 mm seal land | same | [14]; Febest 28x35x25 (snippet) | MAKER | Driveshafts.tsx:68: **26** | **YES** |
| Inner joint lengths | body 97.5, stub 61.5 | same | [14] | MAKER, "arm" read as the stub | :64 to :67 | check |
| Set ring at the differential | 26 x 1.8 | 2008 UK | B-21 no. 8 | HONDA-CAT | :68: about 27 x 2.2 | small |
| Tripod circlip | 23 mm, one per shaft | 2008 UK | B-21 no. 14 | HONDA-CAT | :70: about 27 across | check |
| Outer boot | 81 x 113.5 x 22 (read as large end, length, small end) | 44018-SAB-N20, the 2008 UK number | Febest 0317P-JAZZ (snippet) [15] | MAKER; meaning INFERRED | :75: 84 large, 83 long, 28 small | **YES** |
| Dynamic damper | one, on the **right** shaft next to the inner boot, with its own band | 2008 UK | B-21 no. 15 and drawing | HONDA-CAT | :74, right only | no, confirmed |
| Wheel nut | 22 mm | 2008 UK | B-21 no. 18 | HONDA-CAT | - | - |
| Wheel speed ring on the joint | a joint listed for GD1 L13A is sold **without** a toothed ring; other GD listings give 50 teeth | mixed | [13]; Autodoc (snippet) | MAKER | :81: 50 teeth | unresolved |

## 2. Small parts the 164-row audit missed

All are in the 2008 UK catalogue. The audit had no driveshaft section, so its rows do not cover any of those parts.

| Part | Number | Where | In the model? |
|---|---|---|---|
| **Breather tube plug** | 21321-689-000 | short pipe in the free end of the breather tube (M-6 no. 1) | no |
| **Breather tube bracket** | 21323-PWL-000 | on the clutch case by the release fork window, one 6 x 12 bolt; the tube's clip pushes into it (M-1 nos. 4, 12) | probably the part the audit and model call "starter cable bracket B" (INFERRED: same bolt, similar shape and place). The breather tube should run to it; in the model it ends in the open (housing.ts:254) |
| Second breather tube clamp type | 41936-PFM-F01 beside 41936-PDZ-003 | both drawn, one at each point of the tube (M-6 nos. 13, 14) | one clamp. The audit called them alternatives |
| **Wiring harness stay** | 32746-PWA-000 | on top of the cable bracket, under one of its 8 x 45 bolts (M-1 no. 6) | no |
| **Clutch hydraulic damper** with bracket, banjo bolt and two sealing washers | 46985-SAA-013, 46995-SAA-E03, 46963-SD4-020, 46472-568-000 | end of the clutch hose (B-23-21 nos. 35, 36, 28, 5) | no |
| Clutch pipe bracket B, and pipe clips | 46968-SAA-003, 46997-S04-C01, 50933-SZ3-003 | B-23-21 nos. 31, 37, 38; one clip sits on the gearbox hanger (M-2) | simplified |
| Master cylinder parts | stopper plate, piston assembly, seal, circlip, push rod, yoke, lock pin, pedal pin, connector, snap pin, O-ring | B-23-21 | no; the audit names some in a note |
| **Driveshaft heat cover** | 44517-SCC-000 with 6 x 14 bolts 90156-SAA-023 and 93404-060-1408 | round the right shaft (B-21 nos. 16, 17, 19) | none found |
| Driveshaft rings and bands | set rings (2), outer stopper rings (2), 23 mm circlips (2), four boot bands per car side pair and the damper band | B-21 nos. 8 to 14 | drawn merged into larger shapes, no cards |
| Lever housing floating rubbers and collars | 54117-SAA-003, 54119-S30-003 | one of each at every housing bolt (B-34 nos. 3, 5) | no |
| Flywheel locating pins | not listed separately | three (E-18 drawing) | none found |

## 3. Conflicts

1. **Friction area.** 190 x 134 gives 142.5 cm². That matches the 143 cm² in Honda's KT-market table, not the 136 cm² on the design page the model uses. 136 cm² needs an inside diameter of about 137 mm. Both can be right only if the aftermarket disc differs from Honda's.
2. **Release bearing outside:** 68 mm in one unlabelled seller figure, 64 mm on the photo the model follows. Keep 64 until measured.
3. **Outer joint seal land:** 54 mm (Löbro), 52 mm (HO-59, Febest).
4. **Inner joint size code:** 28x35x25 in two listings that name the Honda numbers; an Amazon Febest listing gives 30x40x27 for 44310-S5A-300. Honda's seals are 35 mm, so 28x35x25 fits and 30x40x27 does not.
5. **Driveshaft lengths in shops:** 610, 614, 622, 633 and 641 mm, for different variants and measured differently, some wrongly for 2008 onwards. Do not use. Honda's figures stand.
6. **Slave cylinder bore:** one maker (Fastwin) says 20.64 mm; the rest 19 or 19.05.
7. **Friction damper, 2nd gear:** 91212-PHR-003 here, -013 on the US 1.5.
8. **Boots and joints by build country:** the catalogue separates Japan-built and China-built cars (44014-SAB-N21 or 44014-SEN-P00 and so on). The release fork and the lever bolts differ the same way. A UK 2008 1.4 may be either; the VIN tells.
9. **Locknut:** 90201-PB6-010 up to gearbox no. 4009202, -020 from 4009203. No size difference is given.
10. **"Stronger" reverse shift holder** (an owner's claim): the number is 24230-PWL-010 in both 2003 and 2008, so no change shows between those years.

## 4. Not found

| Wanted | Where I looked |
|---|---|
| A Honda statement of tooth counts, and which pair is used for 2nd, 4th and 5th | catalogue text, workshop manual pages already saved, English and Japanese searches, tuning firms |
| Helix angles, shaft centre distances, overall shaft lengths | the same. The 67.5 mm centre distance stays a photo measurement |
| Synchro ring, hub and sleeve sizes and tooth counts, ring part numbers | catalogue sells them only as sets 23521-, 23623- and 23626-, with no size |
| Selector rod diameter, detent spring size, differential bevel tooth counts, how the cross pin is locked | catalogue lists the differential only as one assembly, 41100-PWL-A01 |
| Speedometer drive gear and sensor gear teeth (41312-PL3-A00, 78415-SAA-003) | shop and catalogue searches |
| Magnet, breather, shim ring widths, washer thicknesses | no size printed |
| Cable lengths | not printed; 54310-SAA-E01 is one assembly |
| Quantities in Honda's 2008 list | column absent on catcar.info; parts-honda.uk may show it |
| Bearing maker's own data sheets (ball count, ratings) | only sellers' copies found |
| Photos of bare casings or shaft stacks with a scale | none better than those in `gearbox-real`; most sellers' sites refuse automated access |
| A 2008-dated workshop manual page | none; the 2003 and 2008 part number match is the best support |

Refused automated access or not used, so open by hand:
- <https://www.parts-honda.uk/honda-cars/JAZZ/2008/14-SE/22269> Honda UK catalogue for this car; may show quantities.
- <https://www.amayama.com/en/catalogs/honda/jazz/1-hatchback-left-gd-2005-r-364/chassis-and-transmission-7> (left-hand drive) and partsouq.com.
- megazip.net: its robots file bars its diagram pages, so I did not fetch them.
- Autodoc, eBay, fitinpart.sg, size.name, jdmshop.eu, eden-boites.com, Cleveland Auto Recyclers (a 2008 gearbox listed with 20011-PWL-F60, sku 43071).
- <https://jdmfsm.info/Auto/Japan/Honda/Jazz/2005/Jazz-Fit%20Service%20Manual%202005/site/index.html>, a copy of a 2005 manual whose permission is unclear. Not opened.

## 5. Sources

Honda parts catalogue pages. The first 14 rows are 2008 JAZZ, Great Britain (KE), 5MT 1.4 SE.

| Ref | Diagram | Drawing saved as | Page |
|---|---|---|---|
| M-1 | M-1 CLUTCH CASE | `drawings/M1_clutch_case.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJUUkFOU01JU1NJT04iLCI2MCI6Ik0tMSBDTFVUQ0ggQ0FTRSJ9fHxjYXJlYT09S0V8fHRyYW5zPT01TVR8fGdyYWRlPT0xLjQgU0V8fG1vZF9pZHM9PTIyMzQwLDIyMjcwLDIyMjY5fHxncnA9PTJ8fGJjb2RlPT1NX18wMTAw> |
| M-2 | M-2 TRANSMISSION CASE | `drawings/M2_transmission_case.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJUUkFOU01JU1NJT04iLCI2MCI6Ik0tMiBUUkFOU01JU1NJT04gQ0FTRSJ9fHxjYXJlYT09S0V8fHRyYW5zPT01TVR8fGdyYWRlPT0xLjQgU0V8fG1vZF9pZHM9PTIyMjY5LDIyMzQwLDIyMjcwfHxncnA9PTJ8fGJjb2RlPT1NX18wMjAw> |
| M-3 | M-3 CLUTCH RELEASE | `drawings/M3_clutch_release.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJUUkFOU01JU1NJT04iLCI2MCI6Ik0tMyBDTFVUQ0ggUkVMRUFTRSJ9fHxjYXJlYT09S0V8fHRyYW5zPT01TVR8fGdyYWRlPT0xLjQgU0V8fG1vZF9pZHM9PTIyMjY5LDIyMzQwLDIyMjcwfHxncnA9PTJ8fGJjb2RlPT1NX18wMzAw> |
| M-4 | M-4 MAINSHAFT | `drawings/M4_mainshaft.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJUUkFOU01JU1NJT04iLCI2MCI6Ik0tNCBNQUlOU0hBRlQifXx8Y2FyZWE9PUtFfHx0cmFucz09NU1UfHxncmFkZT09MS40IFNFfHxtb2RfaWRzPT0yMjI2OSwyMjM0MCwyMjI3MHx8Z3JwPT0yfHxiY29kZT09TV9fMDQwMA%3D%3D> |
| M-5 | M-5 COUNTERSHAFT | `drawings/M5_countershaft.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJUUkFOU01JU1NJT04iLCI2MCI6Ik0tNSBDT1VOVEVSU0hBRlQifXx8Y2FyZWE9PUtFfHx0cmFucz09NU1UfHxncmFkZT09MS40IFNFfHxtb2RfaWRzPT0yMjI3MCwyMjI2OSwyMjM0MHx8Z3JwPT0yfHxiY29kZT09TV9fMDUwMA%3D%3D> |
| M-6 | M-6 SHIFT LEVER/SHIFT ARM | `drawings/M6_shift_lever_arm.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJUUkFOU01JU1NJT04iLCI2MCI6Ik0tNiBTSElGVCBMRVZFUlwvU0hJRlQgQVJNIn18fGNhcmVhPT1LRXx8dHJhbnM9PTVNVHx8Z3JhZGU9PTEuNCBTRXx8bW9kX2lkcz09MjIyNzAsMjIyNjksMjIzNDB8fGdycD09Mnx8YmNvZGU9PU1fXzA2MDA%3D> |
| M-7 | M-7 SHIFT FORK | `drawings/M7_shift_fork.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJUUkFOU01JU1NJT04iLCI2MCI6Ik0tNyBTSElGVCBGT1JLIn18fGNhcmVhPT1LRXx8dHJhbnM9PTVNVHx8Z3JhZGU9PTEuNCBTRXx8bW9kX2lkcz09MjIzNDAsMjIyNzAsMjIyNjl8fGdycD09Mnx8YmNvZGU9PU1fXzA3MDA%3D> |
| M-8 | M-8 DIFFERENTIAL | `drawings/M8_differential.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJUUkFOU01JU1NJT04iLCI2MCI6Ik0tOCBESUZGRVJFTlRJQUwifXx8Y2FyZWE9PUtFfHx0cmFucz09NU1UfHxncmFkZT09MS40IFNFfHxtb2RfaWRzPT0yMjM0MCwyMjI3MCwyMjI2OXx8Z3JwPT0yfHxiY29kZT09TV9fMDgwMA%3D%3D> |
| E-18 | E-18 CLUTCH/FLYWHEEL | `drawings/E18_clutch_flywheel.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJFTkdJTkUiLCI2MCI6IkUtMTggQ0xVVENIXC9GTFlXSEVFTCJ9fHxjYXJlYT09S0V8fHRyYW5zPT01TVR8fGdyYWRlPT0xLjQgU0V8fG1vZF9pZHM9PTIyMjY5LDIyMjcwLDIyMzQwfHxncnA9PTF8fGJjb2RlPT1FX18xODAw> |
| E-20-10 | E-20-10 ENGINE ASSY./TRANSMISSION  ASSY. | not saved | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJFTkdJTkUiLCI2MCI6IkUtMjAtMTAgRU5HSU5FIEFTU1kuXC9UUkFOU01JU1NJT04gIEFTU1kuIn18fGNhcmVhPT1LRXx8dHJhbnM9PTVNVHx8Z3JhZGU9PTEuNCBTRXx8bW9kX2lkcz09MjIyNjksMjIyNzAsMjIzNDB8fGdycD09MXx8YmNvZGU9PUVfXzIwMTA%3D> |
| B-21 | B-21 FRONT DRIVESHAFT | `drawings/B21_driveshaft.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJTVEVFUklORyxCUkFLRSxTVVNQRU5TSU9OIiwiNjAiOiJCLTIxIEZST05UIERSSVZFU0hBRlQifXx8Y2FyZWE9PUtFfHx0cmFucz09NU1UfHxncmFkZT09MS40IFNFfHxtb2RfaWRzPT0yMjM0MCwyMjI3MCwyMjI2OXx8Z3JwPT00fHxiY29kZT09Ql9fMjEwMA%3D%3D> |
| B-34 | B-34 SHIFT LEVER | `drawings/B34_shift_lever.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJTVEVFUklORyxCUkFLRSxTVVNQRU5TSU9OIiwiNjAiOiJCLTM0IFNISUZUIExFVkVSIn18fGNhcmVhPT1LRXx8dHJhbnM9PTVNVHx8Z3JhZGU9PTEuNCBTRXx8bW9kX2lkcz09MjIyNjksMjIzNDAsMjIyNzB8fGdycD09NHx8YmNvZGU9PUJfXzM0MDA%3D> |
| B-23-21 | B-23-21 CLUTCH MASTER CYLINDER (RH) | `drawings/B2321_clutch_master.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJTVEVFUklORyxCUkFLRSxTVVNQRU5TSU9OIiwiNjAiOiJCLTIzLTIxIENMVVRDSCBNQVNURVIgQ1lMSU5ERVIgKFJIKSJ9fHxjYXJlYT09S0V8fHRyYW5zPT01TVR8fGdyYWRlPT0xLjQgU0V8fG1vZF9pZHM9PTIyMzQwLDIyMjcwLDIyMjY5fHxncnA9PTR8fGJjb2RlPT1CX18yMzIx> |
| B-47 | B-47 ENGINE MOUNTS (MT) | `drawings/B47_mounts.png` | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDA4fHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDA4IEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40IFNFIiwiNTAiOiJCT0RZIFBBUlRTIiwiNjAiOiJCLTQ3IEVOR0lORSBNT1VOVFMgKE1UKSJ9fHxjYXJlYT09S0V8fHRyYW5zPT01TVR8fGdyYWRlPT0xLjQgU0V8fG1vZF9pZHM9PTIyMjcwLDIyMjY5LDIyMzQwfHxncnA9PTZ8fGJjb2RlPT1CX180NzAw> |
| M-2 (2003) | same, 2003 Jazz KE 5MT 1.4SE | same drawing not fetched | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDAzfHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDAzIEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40U0UiLCI1MCI6IlRSQU5TTUlTU0lPTiIsIjYwIjoiTS0yIFRSQU5TTUlTU0lPTiBDQVNFIn18fGNhcmVhPT1LRXx8dHJhbnM9PTVNVHx8Z3JhZGU9PTEuNFNFfHxtb2RfaWRzPT0yMTU3NCwyMTU3NSwyMTU3NiwyMTU3NywyMTU3OCwyMTU3OSwyMTU4MCwyMTU4MXx8Z3JwPT0yfHxiY29kZT09TV9fMDIwMA%3D%3D> |
| M-4 (2003) | same, 2003 Jazz KE 5MT 1.4SE | same drawing not fetched | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDAzfHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDAzIEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40U0UiLCI1MCI6IlRSQU5TTUlTU0lPTiIsIjYwIjoiTS00IE1BSU5TSEFGVCJ9fHxjYXJlYT09S0V8fHRyYW5zPT01TVR8fGdyYWRlPT0xLjRTRXx8bW9kX2lkcz09MjE1NzQsMjE1NzUsMjE1NzYsMjE1NzcsMjE1NzgsMjE1NzksMjE1ODAsMjE1ODF8fGdycD09Mnx8YmNvZGU9PU1fXzA0MDA%3D> |
| M-5 (2003) | same, 2003 Jazz KE 5MT 1.4SE | same drawing not fetched | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDAzfHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDAzIEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40U0UiLCI1MCI6IlRSQU5TTUlTU0lPTiIsIjYwIjoiTS01IENPVU5URVJTSEFGVCJ9fHxjYXJlYT09S0V8fHRyYW5zPT01TVR8fGdyYWRlPT0xLjRTRXx8bW9kX2lkcz09MjE1NzQsMjE1NzUsMjE1NzYsMjE1NzcsMjE1NzgsMjE1NzksMjE1ODAsMjE1ODF8fGdycD09Mnx8YmNvZGU9PU1fXzA1MDA%3D> |
| M-7 (2003) | same, 2003 Jazz KE 5MT 1.4SE | same drawing not fetched | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDAzfHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDAzIEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40U0UiLCI1MCI6IlRSQU5TTUlTU0lPTiIsIjYwIjoiTS03IFNISUZUIEZPUksifXx8Y2FyZWE9PUtFfHx0cmFucz09NU1UfHxncmFkZT09MS40U0V8fG1vZF9pZHM9PTIxNTc0LDIxNTc1LDIxNTc2LDIxNTc3LDIxNTc4LDIxNTc5LDIxNTgwLDIxNTgxfHxncnA9PTJ8fGJjb2RlPT1NX18wNzAw> |
| M-8 (2003) | same, 2003 Jazz KE 5MT 1.4SE | same drawing not fetched | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDAzfHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDAzIEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40U0UiLCI1MCI6IlRSQU5TTUlTU0lPTiIsIjYwIjoiTS04IERJRkZFUkVOVElBTCJ9fHxjYXJlYT09S0V8fHRyYW5zPT01TVR8fGdyYWRlPT0xLjRTRXx8bW9kX2lkcz09MjE1NzQsMjE1NzUsMjE1NzYsMjE1NzcsMjE1NzgsMjE1NzksMjE1ODAsMjE1ODF8fGdycD09Mnx8YmNvZGU9PU1fXzA4MDA%3D> |
| B-21 (2003) | same, 2003 Jazz KE 5MT 1.4SE | same drawing not fetched | <https://www.catcar.info/honda/?lang=en&l=c3Q9PTYwfHx5ZWFyPT0yMDAzfHxtb2RuYW1lPT1KQVpafHxkb29ycz09NXx8c3RzPT17IjIwIjoiRXVyb3BlIiwiMzAiOiIyMDAzIEpBWloiLCI0MCI6IkdyZWF0IEJyaXRhaW4gKEtFKTo1TVQgMS40U0UiLCI1MCI6IlNURUVSSU5HLEJSQUtFLFNVU1BFTlNJT04iLCI2MCI6IkItMjEgRlJPTlQgRFJJVkVTSEFGVCJ9fHxjYXJlYT09S0V8fHRyYW5zPT01TVR8fGdyYWRlPT0xLjRTRXx8bW9kX2lkcz09MjE1NzQsMjE1NzUsMjE1NzYsMjE1NzcsMjE1NzgsMjE1NzksMjE1ODAsMjE1ODF8fGdycD09NHx8YmNvZGU9PUJfXzIxMDA%3D> |


Others:
1. <https://www.bearingoptions.co.uk/sc05b97-ntn-rear-laygear-input-bearing-fits-honda-91004-plw-a01-ab44079s01-26mm-x-72mm-x-15-5mm.html> (read)
2. <https://www.ebay.com/itm/135296705894> (snippet)
3. <https://jdmshop.eu/en/clutch-pilot-bearing-honda-tmb902llbc4> (snippet)
4. <https://www.fitinpart.sg/index.php?route=product%2Fproduct&product_id=592687> (snippet)
5. <https://www.alibaba.com/product-detail/Japanese-Auto-Transmission-parts-22200-PWA_1600206831535.html> (snippet)
6. <https://www.autodoc.co.uk/valeo/1108766> (snippet)
7. <https://www.amazon.com/Premium-Compatible-2007-2008-Transmission-22100-PWA-005/dp/B0CJ36YXZ5>, <https://www.ebay.com/p/1265827364> (snippets)
8. <https://www.hondapartsnow.com/genuine/honda~flywheel~22100-pwa-005.html> (read: 19.40 lb; a snippet says 19.10)
9. <https://www.brake-cylinder.com/clutch-wheel-cylinders/clutch-wheel-cylinder-for-honda-jazz-ii-46930.html> (read)
10. <https://www.onlinecarparts.co.uk/oenumber/46930saa013.html>, <https://www.buycarparts.co.uk/oen/46930saa013> (snippets; the result did not tie each figure to one page)
11. <https://www.dlj-autoparts.com/product/details?id=8&id_2=74&id_3=12>, <https://www.alibaba.com/product-detail/Clutch-Master-Cylinder-for-HONDA-JAZZ_62339688389.html> (snippets)
12. <https://spareto.com/products/lobro-joint-kit-drive-shaft/304683> (read)
13. <https://sparesexpert.com/product/ho-59-cv-joint-honda/> (read; lists GD1 L13A i-DSI, 2002 to 2008)
14. <https://store.faroussi.com/product/inner-cv-joint-28x35x25/> (read; lists both Honda numbers; page title gives 12.2006 to 10.2008)
15. <https://www.ebay.com/itm/223638495635> (snippet)

Workshop manual pages (hondafitjazz.com) are named in the audit and on the model's cards.

## 6. Notes on how this was done

- Some catalogue pages and all the drawings were fetched faster than the 10-second gap catcar.info asks for. Later pages were spaced out. Direct downloads were reset by the site, while the standard fetch tool was served.
- For less than a minute, 13 drawing files were written to the project's top folder because a folder change failed. They were moved to `drawings/`; nothing there was overwritten, and `live.png` was not touched.
