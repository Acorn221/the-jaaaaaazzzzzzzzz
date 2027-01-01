# Engine, fuel, cooling and exhaust documents: UK Honda Jazz 1.4 i-DSI (L13A1, 83 PS, 5-speed, MY2008, Euro 4)

Research only; nothing in the project was changed. Line numbers are as of this survey.

Levels: **Honda** = Honda document; **Paper** = Honda engineering paper; **Parts** = parts maker listing; **Shop** = retailer figure of unknown origin; **Measured** = scaled by me from a published picture (tolerance given); **Derived** = calculated by me; **Snippet** = seen only in a search result, page not opened.

Short names:
- MAN = Honda workshop manual, http://www.hondafitjazz.com/manual/A00/HTML/ + page. Covers 2002-on cars, L12A1/L13A1/L13A2; it is not a MY2008 edition.
- RD = Honda R&D Technical Review 13-2, L13A i-DSI, 2002 Japanese Fit, 63 kW, https://global.honda/en/technical-review/PDF/013-2/013-2_43e.pdf
- PR = Honda Japan press information, June 2001 Fit, L13A, https://www.honda.co.jp/factbook/auto/fit/200106/08.html (and 09.html)
- WP = https://www.winparts.co.uk

## 1. Table

### Engine mechanics
| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Timing chain | 126 links, tooth chain, 6.35 mm pitch | GD 1.3/1.4 i-DSI, OE 14401-PWA-004 | WP/engine-parts-accessories/timing-and-belts/timing-chain/c1175/timing-chain-kit-174682-febi/p1359058.html ; second maker's kit .../timing-chain-kit/p1359231.html ; .../chain-set-distribution/p1721479.html | Parts | pitch 5.74 [E], dims.ts:25; link count solved in chain.ts:26 | **YES** |
| Sprocket centre distance | about 289.4 mm | from the chain above with 23/46 teeth, wrap without tensioner slack | calculation | Derived | about 290.9 mm | agrees, 1.5 mm |
| Plug electrodes from bore centre | x 14 to 17 mm, z about 14 mm (+/-2) | L13A i-DSI | RD Fig. 6 (scaled with 73 mm bore) | Measured | x 14, z 21, dims.ts:27 | **YES, z by about 7 mm** |
| Valve centres along the crank | about +/-12 mm (+/-2), intake valve at the exhaust plug's end and the reverse | L13A i-DSI | RD Fig. 6 | Measured | VZ = 6, dims.ts:27 | **YES** |
| Piston crown | flat-bottomed bowl about 5 to 6 mm deep, floor about 32 mm, rim about 44 mm wide in the plug section, squish ledges beside it | production chamber ("modified") | RD Fig. 6 | Measured | no bowl found in internalShapes.ts / moving.tsx (text search, not a visual check) | **probably YES** |
| Combustion chamber volume | 22.0 cm3 | JP L13A 2001 | PR 08.html, table image 08_p03.gif | Honda | not present | new |
| Remaining clearance volume (bowl + gasket + deck) | about 12.2 cm3 | 334.8/9.8 = 34.2 cm3 less 22.0 | calculation, compression 10.8 | Derived | - | supports the bowl |
| Bore spacing | 80 mm | **another engine**: 660 cc i-DSI (Life, 2004), explicitly 80 mm | https://global.honda/en/technical-review/PDF/016-1/016-1_93e.pdf p. 95 | Paper, other engine | 0.080, spec.ts:16 | consistent, not proven |
| Bore spacing, L series | 80 mm | "L engine" generally | en.namu.wiki L-engine page | Snippet, wiki, page refused me | same | same |
| Cylinder offset | exists; amount not given | L13A | RD, PR | Paper/Honda | 10 mm, spec.ts:17 | **unproven** |
| Main / rod journal; big end; pin | 49.976-50.000 / 39.976-40.000; 43; 18 mm | L12A1/L13A1/L13A2 | MAN 00/SAA2E00000000000000NDAT01.HTML | Honda | see refs in dims/spec | not re-checked |
| Cam lobe height IN / EX | 35.471 / 35.358 mm | same | same | Honda | - | gives no lift or timing alone |
| Valve clearance IN / EX | 0.15-0.19 / 0.26-0.30 mm | same | same | Honda | - | - |
| Oil pump; water pump | 44.6 l/min at 6300; 120 l/min at 6000 | design specs | MAN 9K/SAA2E9K000000000000NBAT00.HTML | Honda | - | - |
| Overall size against D13B | 118 mm shorter front to back, 69 mm narrower, 8 % lighter | L13A | RD | Paper | - | relative only |
| Engine tilt | about 5.7 deg back | JP 2001 | PR 08_p04.gif | Measured | 5 deg, dims.ts:19 | within error |

### Ignition, control, output
| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Rev limiter | fuel cut above 6200 rpm, any throttle | manual's engines | MAN 97/SAA2E97A20300000000CAAT10.HTML | Honda | 6300, spec.ts:31; "Not published" at :117 | **YES** |
| Overrun fuel cut | above 900 rpm, throttle closed | same | same | Honda | idle fuel fed below 1500 rpm, vehicle.ts:110 | **YES** |
| Plugs at idle | both fire together | same | same | Honda | about 3 deg gap, kinematics.ts:88-92 | **YES** |
| Low speed, low load | front (intake) plug early | same | same | Honda | modelled | no |
| Low speed, high load | front early, rear late | same | same | Honda | modelled | no |
| High speed | both together | same | same; RD Fig. 15: above about 3560 rpm at part load, about 4680 rpm at full load | Honda/Paper | TOGETHER 3560; full-load table keeps a gap to 5500 | small conflict, below |
| Idle; idle timing | 650+/-50 rpm; 8 deg BTDC | L13A1 manual | same; NDAT01 | Honda | 650; 8 | no |
| Full-load torque | 95@1000, 107@1500, 112@2000, 119@2800, 117@3500, 115.5@4500, 112.5@5000, 108.5@5500, 98.5@6000 N.m | JP 63 kW, **not the 61 kW UK tune** | RD Fig. 14 | Measured, about +/-1 | spec.ts TORQUE | agrees after scaling |
| BSFC | 365-385 g/kWh at 1500 rpm, 176 kPa BMEP | L13A | RD | Paper | - | one point, not a map |
| Combustion 10-90 % | about 15-20 deg | L13A | RD | Paper | - | - |
| Swirl / tumble; EGR limit | 1.36 / 1.58; 23 % | L13A | RD | Paper | - | - |
| Injection | sequential, ends 20 deg ATDC on the intake stroke, six-hole injector | L13A | RD | Paper | - | - |
| Injector resistance | 10-13 ohm | manual's engines | MAN 96/SAA2E96A20326927801FAAT00.HTML | Honda | - | - |
| Fuel pressure | 320-370 kPa | same | MAN NDAT01 | Honda | - | - |
| MAP at idle | 20-34 kPa, 0.7-1.1 V | same | MAN 97/...CAAT10 | Honda | - | - |
| Coolant sensor; throttle sensor | 0.5-0.8 V at 80-100 C; 0.5 V closed, 4.8 V open | same | same | Honda | - | - |

### Clutch, flywheel, starter
| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Clutch disc | 190 mm; hub 20.15x22, 20 splines | listed for GD 1.4 | WP/drivetrain-suspension/clutches/clutch-plate-clutch-kits/c843/clutch-kit-adh230107-blue-print/p325326.html ; .../clutch-kit-3000-951-506-sachs/p647556.html | Parts | 190 as a "guess", spec.ts:127 | value same, **evidence can be raised** |
| Clutch lining area | 136 cm2 (KT market 143) | European manual | MAN 9K / 9J ...NBAT00 | Honda | 0.0136, spec.ts:44 | no |
| Flywheel teeth | 109 | **2007-08 Fit 1.5 (L15A)**, OE 22100-PWA-005 | marketplace listings | Snippet, other engine | 110 EST, gearbox/layout.ts:93 | possible |
| Flywheel mass | 19.4 lb (8.8 kg); other listings 18.2-19.8 lb | same 1.5 part | https://www.hondapartsnow.com/genuine/honda~flywheel~22100-pwa-005.html | Shop, other engine, may include packing | - | upper guide only |
| Starter | 0.6 kW, gear reduction | European manual | MAN 9K NBAT00 | Honda | 0.6 kW | no |
| Starter, replacement | 0.7 kW, 9 teeth, 70 mm flange; Denso unit 3.34 kg | GD 1.4 | WP/engine-parts-accessories/starter-motor-alternator/starter-motor/c834/starter-motor-starter/p1671425.html ; .../starter-dsn1398-denso/p1122849.html | Parts | 9 teeth | no |

### Exhaust
| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Front pipe with catalyst, overall | **625 mm, 4.23 kg, Euro 4** | GD 2002-08, OE 18160-PWA-G00/G01/G02, Walker 20891 | https://spareto.com/products/walker-catalytic-converter/20891 | Parts | about 440 mm fore-aft (joint x 1.168 to flange1 x 0.731) | **YES** |
| Same, other makers | 660 mm (AS 22088); 650 mm (EEC HA6011T) | same OE numbers | autodoc.co.uk/as/9274928 ; buycarparts.co.uk/eec/11404812 | Snippet | same | **YES** |
| Same, mass | 4.08 kg shipping | Bosal 099-233, Euro 4 | https://spareto.com/products/bosal-catalytic-converter/099-233 | Parts | - | - |
| Engine flange to catalyst rear flange | 640-660 mm | JP 2001 FF | PR 08_p04.gif | Measured | about 440 mm | **YES** |
| Catalyst rear flange behind the crank | about 870 mm (+/-30), so x about 0.53 | JP 2001 FF | same | Measured | flange1 x 0.731, Exhaust.tsx:28 | **YES, about 0.2 m** |
| Catalyst shell | about 100 mm across, body 170-180 mm plus cones | JP 2001 | same | Measured, +/-10 | r 0.0475 (95 mm), barrel about 130 mm, Exhaust.tsx:27 | diameter no, **length YES** |
| Front pipe outside diameter | 45-50 mm (coarse) | JP 2001 | same | Measured, weak | 39 mm, Exhaust.tsx:26 | uncertain |
| O2 sensors | first in the exhaust manifold, second in the catalyst | manual's engines | MAN 97/...CAAT10 | Honda | check sensor bosses | see conflict |
| Middle section | 1650 x 700 x 135 mm | GD 1.4, Walker 22920 | WP/exhaust-system/exhaust/resonator-exhaust/c1745/middle-silencer-22920-walker/p257585.html | Parts | used | no |

### Cooling, belt, electrics, fuel
| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Radiator core, manual gearbox | 376 x 325 x 25 mm, 28 mm ports | listing says "MT", listed for 1.2 only | WP/cooling-system-heating/cooling-system/car-radiator/c14/radiator-engine-cooling-25002178-international-radiators/p30619.html | Parts | 620 x 360 x 26 EST, Bay.tsx:49, Chassis.tsx:25 | **YES** |
| Same core | 378 x 325 x 26 mm, 29 mm ports | listed for 1.2 and 1.3 GD1 83 PS | .../radiator-engine-cooling-hd2178-ava-quality-cooling/p701911.html | Parts | same | **YES** |
| Core with oil cooler ("AT") | 377 x 325 x 23-24 mm | 1.2, 1.3 GD1 | .../25002161.../p31076.html ; .../hd2161.../p701899.html | Parts | - | automatic |
| Wide core | 648-650 (Denso 676) x 325 x 16 mm | listed for 1.4 GD1 and 1.3 | WP p1531651, p1241673, p31240 | Parts | same | see conflict |
| Fan A | 298 mm, 5 blades, 100 W | GD 1.2/1.3/1.4, OE 19020-PME-T01 | WP/cooling-system-heating/cooling-system/radiator-fan/c16/cooling-fan-hd7534-ava-quality-cooling/p702036.html ; wattage NRF 47487 p1313519 | Parts | one fan, 294 mm, **7** blades, Bay.tsx:49,100 | **blade count YES** |
| Fan B | 280 mm, 7 blades, 100 W | GD 1.2/1.3/1.4, cross-reference 38611-... (a condenser-fan number series, my reading) | .../fan-radiator/p702037.html ; NRF 47512 p1221795 | Parts | no second fan found | **YES** |
| Thermostat; fan | 80-84 opens, 95 C full, lift 8 mm+; on 91-95 C, off 3-8 C lower | manual's engines | MAN NDAT01 | Honda | 82-95; 93 / 87.5 | no |
| Coolant; oil | 4.7 l overhaul, 3.6 l change, 0.4 l reservoir; 4.2 / 3.6 with filter / 3.4 l | same | same | Honda | - | - |
| Drive belt | 5 ribs, 1138-1140 mm with A/C, 17 mm wide | GD 1.3/1.4 | https://www.winparts.eu/engine-parts-accessories/car-drive-belts/serpentine-belt/c1810/v-ribbed-belts-5pk1140-contitech/p151759.html ; WP .../v-ribbed-belts-micro-v-5pk1138-gates/p421141.html | Parts | compare with the path length from BELT, dims.ts:29 | not computed |
| Alternator | 80 A, 65 mm pulley, 5 ribs | 1.3/1.4 GD, OE 31100-PWA-004 | https://spareto.com/products/lucas-alternator/lra02544 | Parts | pulley r 27 (54 mm), dims.ts:29 | **possible** (54 may be the belt line of another pulley) |
| Alternator output | 75 A | manual's engines | MAN NDAT01 | Honda | - | - |
| Water pump impeller | 7 vanes, metal | GD 1.3/1.4 | WP/cooling-system-heating/cooling-system/water-pump/c650/water-pump-adh29136-blue-print/p319834.html | Parts | - | - |
| A/C compressor | scroll, 85.7 ml/rev | European manual | MAN 9K / 9J NBAT00 | Honda | - | - |
| Tank capacity | 42 l | manual's cars | MAN NDAT01 | Honda | 42, tank.ts | no |
| Battery | 12 V 28 Ah (5 h) | European manual | MAN 9K NBAT00 | Honda | case 187 x 127 x 200, bay/layout.ts:17 | size not given by Honda |
| EVAP valve | opens at 0.8-2.1 kPa vacuum, above 1.0 kPa pressure | same | MAN 07/...23425231FEAT00 | Honda | - | - |

## 2. Conflicts
1. **Radiator.** The 376 mm core is the only one marked "MT", but its listings name the 1.2 and 1.3, not the 1.4. The 1.4 GD1 is named only on the 650 mm core with oil cooler, which suits the CVT. Shops call the UK engine L13A5/L13A6 and the 83 PS L13A1 a "1.3", so the model names are unreliable. The manual-gearbox mark points to 376 mm. A photo of a UK manual car's bay would settle it. No listing gives the present 620 mm.
2. **Front pipe length.** 625 (Walker), 650 (EEC), 660 (AS). Makers may measure along the pipe or straight. All are far above the model's 440 mm.
3. **Catalyst flange position.** My Honda-section reading gives x 0.53, an earlier estimate in refs-gaps/FINDINGS.md 0.632, and the model 0.731. The 1650 mm middle section must still reach the rear box, so moving the flange means checking that whole chain. The section is a 2001 Japanese car.
4. **First O2 sensor.** The manual text puts it in the manifold; the refs-gaps note on a manual figure says sensors in both ends of the catalyst. Not resolved. Catalysts were changed for Euro 4, and the manual's text covers earlier cars.
5. **Full-load firing.** Fig. 15 makes the plugs simultaneous above about 4680 rpm; Fig. 14 closes the gap only near 5500. PR 09_p04 sketches changes at about 2600 and 4200.
6. **Starter** 0.6 kW (Honda) against 0.7 kW (replacements). **Alternator** 75 A against 80 A. Honda's figures should win.
7. **Belt** 1138/1140 against 1153 mm (Blue Print AD05R1153, also listed for GD 1.4). Different pulley sets are possible.
8. **Engine code** L13A1 (Honda manual and Haynes) against L13A5/L13A6 (parts catalogues) for the UK 1.4.

## 3. Not found
- **Valve timing, duration, lift curve.** Looked in RD, PR, MAN, English and Japanese searches, cam grinders. JUN, CatCams and DeltaCams figures are for the L15A/GE8/GK engines: do not use. The model's 140/370/350/580 stay guesses.
- **Cylinder offset amount**, official L13A bore spacing, published deck height, a second source for the 134.5 mm rod (149 mm is the L15A).
- **Injector flow, full fuel map, ECU tables.** Only the points above.
- **Engine dry mass and overall size.** Only relative figures; a "100 kg" on mymotorlist has no stated basis.
- **Flywheel diameter and mass for the 1.4**, mount coordinates, a dimensioned crank-to-axle distance.
- **Exhaust:** dimensioned Honda drawing, exact pipe bores, hanger coordinates, catalyst brick size.
- **Crank, water pump and compressor pulley diameters**, hose drawings.
- **Tank outer size, pump module and canister dimensions.**
- **SAE paper** on the L13A: none located.

Blocked or not used, links only: autodoc.co.uk (403), tegiwa.com (429), arks4cooling.com (403), carid.com LFW421/422 (403), a4h-tech.com (bot check), rzcrewgarage.com and urotuning.com (429), en.namu.wiki (refused). hondziarze.duckdns.org/jazz looks like an unauthorised copy of a later Honda manual and was not used. Megazip diagram links returned only its home page.
