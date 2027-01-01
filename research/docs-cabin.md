# Cabin, safety, electrics and trim: UK Honda Jazz Mk1 1.4 i-DSI SE manual, RHD, facelift, 2008

Written 31 December 2026. Research only; the project was not changed. Paths without a folder are in this folder.

**Levels.** HONDA: a Honda document. MAKER: a parts maker's or seller's listing. OWNER: an owner's or tester's measurement or statement. BOOK: a repair-manual or fuse-diagram site, not Honda's own. INFERRED: scaled or reasoned by me.
**(snippet)**: I could not open the page; the figure comes only from the search tool's extract of it. Open it before relying on it.
**No Honda UK document dated 2008 was found.** The nearest are the 2005 and 2006 UK catalogues, already in `../man/brochure.pdf` and `../refs/cat06/c06.pdf`. Parkers lists the facelift SE manual as sold September 2004 to July 2008 with one equipment list.

## 1. What would change the model

| # | Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|---|
| 1 | Throttle | Electronic, by Bosch. The pedal cable ends at a pedal position sensor under a black cover on the bulkhead, below and behind the battery. No cable reaches the throttle body | UK "07 Jazz 1.4 manual" (sensor box); a 2008 1.4 SE and a 2006 car (no cable to the throttle). Exact changeover date unknown | https://clubjazz.org/forum/index.php?topic=13576.0 , ?topic=10480.0 , ?topic=12848.0 (quotes Haynes, "ETCS"). Photo `pedal/b.jpg`: 2005 manual car, left-hand drive | OWNER, several agree | Cable-operated throttle with idle valve, `src/scene/engine/bolton/fuelShape.ts:13-33`; loom drawn "without ETCS", `src/scene/wiring/loomShapes.ts:4` | **Yes** |
| 2 | Engine computer | Bosch 0 261 201 253, Honda 37820-PWE-G06; plain metal case without fins, one wide connector along one long edge, bracket at each end | Seller: "1.4 facelift 2005-2008", from a 2006 car | https://evolution-gt.com/our-shop/used-parts/ecus-modules-computers-used-parts/2006-honda-jazz-mk1-1-4-main-engine-ecu-0261201253-37820-pwe-facelift-2005-2008/ ; photo `ecu/evo.jpg` | MAKER (seller, with photo) | Finned case, three plugs of 31, 24 and 31 ways, `wiring/bodyShapes.ts:66-88`; card in `src/data/parts.ts` (ecu) | **Yes** |
| 3 | Its connector | Sections include no. 3 with 52 pins and no. 5 with 9 pins. Known pins in section 4 below | UK 2005 1.4 SE thread; poster copied a wiring diagram and says it contradicts itself on a later page | https://clubjazz.org/forum/index.php?topic=8695.0 | OWNER, copied from a diagram | as above | **Yes** |
| 4 | Its place | Far left end of the dash, passenger's footwell, behind a small curved panel | RHD. Haynes quoted by the owner of a 2008 1.4 Sport, answering about a 2003 car; a third drawing also shows it there | https://clubjazz.org/forum/index.php?topic=13220.0 ; https://www.hondabook.ru/en/Fit/1/electrics/device/raspolozhenie-blokov-rele-i-predohraniteley , `hbook/img/2785.webp` item 6 | OWNER + BOOK | Beside the centre stack, z -0.19, `wiring/anchors.ts:11` | **Yes**, see conflict A |
| 5 | Interior fuse box | 29 fuses: 1 to 21 in one row, 22 to 29 in a second row below, relays above | "2004-2008". The US 2008 Honda manual uses the same numbers for the same circuits, but has 33 | https://fusesdiagram.com/?p=1418 (`figs/fd/sal4.jpg`); https://fuseandrelay.com/honda/jazz-fit-1g.html (`figs/fr/d9.jpg`, `cover.jpg`, photo `photo9.jpg`); US: https://www.manualsdir.com/manuals/99893/honda-2008-fit.html?page=239 | BOOK, two sites; numbering supported by HONDA (US) | 23 fuses, 1 to 12 and 13 to 23, `wiring/bodyShapes.ts:49-56`. That is the layout the first site gives for **2001-2003** | **Yes** |
| 6 | Door beams | Slope steeply down towards the rear. Front about x 0.67, y 0.86 to x -0.12, y 0.57. Rear about x -0.32, y 0.86 to x -0.90, y 0.65 | Honda rescue sheet, GD1/GD5/GE2/GE3, 2002-2008, drawn LHD | https://www.honda.at/content/dam/local/austria/cars/pdf/rettungsdatenblaetter/de_car_rettungsdatenblatt_jazz_2002-2008.pdf (`rescue/at-1.png`) | HONDA for the slope; positions INFERRED (scaled on the wheelbase; the sheet is a scheme, allow 5 cm or more) | Near level and low: front y 0.455 to 0.485, rear 0.52, `src/scene/body/doors/geo.ts:279-280` | **Yes** |
| 7 | Front seat travel | Brake pedal to backrest 83 to 105 cm, so about 220 mm | 2002 LHD Jazz | https://www.km77.com/coches/honda/jazz/2002/estandar/mediciones-propias | OWNER (magazine measured); 220 is INFERRED | 100 mm forward run, marked EST, `src/scene/interior/Seats.tsx:26` | Not a contradiction: 100 fits inside 220. Honda says fully forward |
| 8 | Seat travel lost with the rear seats folded | 4 cm at the rear end | 2002 LHD | https://www.km77.com/coches/honda/jazz/2002/estandar/informacion/honda-jazz-una-carroceria-amplia-y-muy-bien-resuelta | OWNER | not modelled | Missing |
| 9 | Boot to the roof | 380 l seats up, 1323 l folded (to the window 353 and 845) | UK 1.4 S, SE, SE Sport, 2004, before the facelift | https://xr793.com/wp-content/uploads/2022/10/2004-Honda-Jazz-UK.pdf | HONDA | No capacity in `src/data/spec.ts` | Missing |
| 10 | Alternator | 80 A, 65 mm pulley, 5 grooves | Hella replacement for the 1.4 iDSI (GE3, GD1), 2002-2008 | https://www.winparts.co.uk/engine-parts-accessories/starter-motor-alternator/alternator/c835/alternator-8el-012-429-591-hella/p602619.html | MAKER | pulley not compared, `engine/bolton/chargingShape.ts` | Check |

## 2. Dashboard

| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Opening in a replacement double-DIN panel | 174 x 99 mm | Aerpro FP8176, GD 2002-2008 | https://www.supercheapauto.com.au/p/aerpro-facia-to-suit-honda/SPO3914450.html (snippet; page blocked) | MAKER | n/a: this is **not** the size of Honda's radio | - |
| Same, second maker | 178 x 102 mm, +/- 2 | tomzz 2417-024, GD, manual A/C | https://www.amazon.de/-/en/2417-024-Compatible-Manufacture-2002-2008-Conditioning/dp/B076F8HT4F (snippet) | MAKER | - | conflict B |
| Same, third | takes 173 and 178 mm units | ATD RFP-11213, **RHD, manual A/C** | https://audiotechdirect.com/atd-11-213-double-din-fascia-panel-for-honda-jazz-2002-2008-rhd-with-manual-air-conditioning/ | MAKER | - | - |
| Faceplate width | 270 to 278 mm | same ATD panel, photo `fascia/img/a0.jpg` | scaled on an opening 173 to 178 mm wide. Across only: the camera was tilted | INFERRED | joint -0.150 to +0.1255 = 275 mm, `dash/surround.ts:171` | Agrees |
| Heater knob pitch | 67 to 69 mm | same | same | INFERRED | 69.5, `centre/Stack.tsx:26` | Agrees within error |
| Middle knob to the plate's edges | left 141 to 145, right 130 to 134 mm | same | same | INFERRED, weak: parallax | about 151 and 124 | Perhaps 7 mm sideways. Check on the 2008 photos first |
| Passenger airbag module | three nuts, reached with the glovebox out; lid on seven clips | Fit 2001-2008, market not stated | https://www.hondabook.ru/en/Fit/1/body/safety/snyatie-i-ustanovka-podushki-bezopasnosti-passazhira ; `hbook/img/2744.webp`, `2747.webp` | BOOK | `dash/bags.ts`, `dash/Airbags.tsx` | Fixings not compared |

## 3. Cabin dimensions and seats

| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Width at shoulder height | 135 cm front, 130 rear | 2002 LHD | km77 measurements page, as row 7 | OWNER | body skin at y 1.0 is 1.455 m across, less the door cards | Roughly right by eye; not measured in the running model |
| Seat base to roof | 97 to 99 cm front, 95 rear | 2002 LHD | same | OWNER | roof skin 1.50 at the front seat | Not measured in the running model |
| Rear legroom | 69 cm, with the front set to 100 cm | 2002 LHD | same | OWNER | - | Not compared |
| Head room, front / rear | 40.6 / 38.6 in (1031 / 980 mm) | 2007 US Fit 1.5, LHD | https://xr793.com/wp-content/uploads/2019/07/2007-Honda-FIt-Factsheet.pdf | HONDA (US) | - | Not compared |
| Leg room | 41.9 / 33.7 in (1064 / 856 mm) | same | same | HONDA (US) | - | - |
| Shoulder room | 52.8 / 50.6 in (1341 / 1285 mm) | same | same | HONDA (US) | - | - |
| Hip room | 51.2 / 51.0 in (1300 / 1295 mm) | same | same | HONDA (US) | - | - |
| Cabin length, width, height | 1835 x 1385 x 1280 mm | Japanese Fit 1.3 GD1, 2005-06, RHD | https://spectank.jp/bdy/003101206.html (snippet) | catalogue site | - | - |
| Load length, rear folded, front seat up | 1720 mm | UK SE 2004, 2005, 2006 | UK catalogues | HONDA | `interior/boot/geo.ts`: not compared | Check |
| Floor to roof, rear cushion tipped up | 1280 mm | same | same | HONDA | - | Check |
| Length with the passenger seat laid back | 2.4 m | 2002 LHD | km77 text, as row 8 | OWNER | - | Check |
| Rear split | one third right, two thirds left | 2002 LHD | km77 text | OWNER | wide section 0.605 of the width | Agrees with 60:40 |
| Steering wheel | tilt only on the SE | UK 2004 to 2006 | UK catalogues. The clubjazz history says "height/reach": not supported by Honda | HONDA | tilt | Agrees |

## 4. Electrics

**Interior fuses, 2004-2008 layout** (fusesdiagram.com; BOOK). fuseandrelay.com agrees on circuits except where noted.

| No. | A | Circuit | No. | A | Circuit |
|---|---|---|---|---|---|
| 1 | 10 | Reversing lamps | 16 | 20 | Window (rear right) |
| 2 | 15 | Engine management; other site: ignition coil | 17 | 20 | Window (front passenger) |
| 3 | 10 or 7.5 | Instruments | 18 | 10 | Rear fog lamp |
| 4 | 10 | Indicators | 19 | 20 | Sunroof; other site adds mirror heaters |
| 5 | 7.5 | Engine management; other site: **drive-by-wire** | 20 | - | not used |
| 6 | 30 or 20 | Front wipers | 21 | 20 | Front fog lamps |
| 7 | not given | SRS; other site: passenger detection | 22 | not given | Small lights; other site: not used |
| 8 | not given | Daytime lights; other site: not used | 23 | not given | LAF sensor; other site: not used |
| 9 | 20 | Rear screen heater | 24 | 15 | Engine management; other site: ignition coil |
| 10 | 7.5 | Heater and A/C | 25 | 7.5 | ABS |
| 11 | 15 | Fuel pump | 26 | 7.5 | Radio; other site: power socket |
| 12 | 10 | Rear wiper | 27 | 15 | Accessory socket |
| 13 | 10 | Airbags | 28 | 20 | Central locking |
| 14 | 15 | Engine management | 29 | 20 | Window (driver) |
| 15 | 20 | Window (rear left) | | | |

Relays, same sources: 1 rear fog, 2 front fog, 5 tail lamps, 7 mirror heater, 12 starter inhibitor, 13 windows, 14 heater blower, 15 reversing lamps. The rest are unlabelled.

**Under the bonnet**: same tray shape and positions as the model. Ratings (first site / second site): 1 80 A; 2 EPS 40; 3 ignition 50; 4 ABS 50/40; 5 heater 50/40; 6 windows 40; 7 30; 8 10 or 15/15; 9 30 or 10/10; 10 fan 20; 11 A/C 30; 12 and 13 headlamps 20; 14 hazard 10; 15 ABS 30; 16 horn and stop 15/10. Model: 4, 5, 6 = 40; 16 = 15, `wiring/bodyShapes.ts:32-35`.

**Engine computer, Bosch cars** (clubjazz topic 8695; section and pin, wire, use):

| Section 3 (52 way) | Section 5 (9 way) |
|---|---|
| 4 YEL/GRN 5 V sensor supply; 16 YEL/BLU 5 V supply; 29 and 48 GRN/BLK sensor earths; 36 BLU throttle sensor A; 49 YEL throttle sensor B; 34 GRN pedal sensor A; 50 RED pedal sensor B | 1 RED throttle motor; 2 GRN throttle motor |

The throttle body has a 6-pin plug at the bottom, and a second lead at the top to another sensor.
The poster struck out part of the list because the diagram disagrees with itself, so do not treat it as a full pin-out.

| Figure | Value | Variant | Source | Level | Model now | Differs? |
|---|---|---|---|---|---|---|
| Battery | 12 V, 28 Ah (5 h) or 35 Ah (20 h) | Jazz owner's manual, "European models", print code 32SAA650 | https://www.manualslib.com/manual/811004/Honda-Jazz.html?page=396 (snippet) | HONDA | 28 Ah; case 187 x 127 mm, `src/scene/bay/layout.ts:17` | Agrees |
| Headlamp bulb | 60/55 W, H4 | same manual | same | HONDA (snippet) | H4 | Agrees |
| Front indicator 21 W, front position lamps 5 W, front fog 55 W H11 | | same manual | same; also https://www.scribd.com/document/367787989/Jazz-08-ENG-pdf (login) | HONDA (snippet) | not listed | Missing. The rest of the list could not be read safely |
| Door speaker, aftermarket ring | for a 165 mm speaker: cut-out 143, outside 168, height 26 mm | "2002-2008, front or rear door" | https://www.incartec.co.uk/product/Honda-Jazz-2002-2008-165-mm-front-door-speaker-adapter-rings-panels-40-0703-165 | MAKER | grille radius 88 mm front, 68 rear, `doors/geo.ts:26, 37` | Not the same thing: grille, not speaker. See conflict C |

## 5. Safety

- **Airbags on the UK SE: four** (two front, two side). HONDA, UK catalogues 2005 and 2006; Parkers gives the same for 2004-2008: https://www.parkers.co.uk/honda/jazz/hatchback-2002/14-i-dsi-se-5d/specs/ . The model has these four. The 2004 SE had only the front two.
- **Curtain airbags**: drawn on Honda's rescue sheet, which covers every version, and standard on the US Fit. Not in any UK list found. Do not add them.
- **Belts**: five three-point belts; pretensioners and height adjustment at the front. HONDA, UK 2005 and 2006.
- **Crash sensors, RHD**: two front sensors, one at the foot of each centre pillar, control unit under the console. `hbook/img/2746.webp`, https://www.hondabook.ru/en/Fit/1/body/safety/raspolozhenie-komponentov-sistemy-bezopasnosti (BOOK). Agrees with `dash/sensors.ts`. It also draws a passenger-presence unit in the seat; not shown to apply to the UK SE.
- **Rescue sheet positions** (HONDA, scaled by me, icons only, 15 cm or worse): side airbag module about x -0.20, y 0.71; belt reel and pretensioner about x -0.19, y 0.40; airbag control unit about x 0.47, against 0.80 in the model (`dash/sensors.ts:15`). The icons are too crude to move anything on.

## 6. UK grades

| | 1.2 S | 1.4 SE | 1.4 Sport | Level |
|---|---|---|---|---|
| Airbags | 2 | 4 | 4 | HONDA, UK 2006 |
| Wheels | 14 in steel, 175/65 | 15 in alloy, 185/55 | 15 in alloy, 185/55 | HONDA, UK 2006 |
| Cloth | Sapphire Blue fabric | **Blue fabric**, for every body colour | Black fabric | HONDA, UK 2006, p. 61 on |
| Steering wheel | no audio buttons listed | audio buttons, not leather | audio buttons, leather | HONDA, UK 2006 |
| Air conditioning | manual | manual | automatic | HONDA, UK 2006 |
| Rear brakes | discs | discs | discs | HONDA, UK 2006 |
| Rear windows | manual | electric | electric | HONDA, UK 2006 |
| Speakers | front only | front and rear | front and rear | HONDA, UK 2006 |
| Seatback pocket | none | passenger only | both | HONDA, UK 2006 |
| Radio | CD tuner, aux socket | same | same | HONDA, UK 2006 |
| Front fog lamps | not listed | no (option) | yes | HONDA, UK 2006 |
| Spare | space saver | space saver | space saver | HONDA, UK 2006. 2004 gives the size: 14x4T |
| Sunroof | no | optional | optional | HONDA, UK 2006 |

The model says "grey cloth" (`src/data/parts.ts`, seats). Honda's name is Blue; the 2008 photos show a blue-grey. Keep the photos' colour and fix only the name.
Changes after 2006 (OWNER, https://clubjazz.org/forum/index.php?topic=1156.0): aux socket for 2006; Chiffon Green, Sparkle Grey, Black Amethyst and Blaze Orange added; UK cars built in **China from mid-2007**, chassis numbers starting L instead of J.
Special editions: none found for the UK.
Chassis code: an owner signs a 2008 1.4 i-DSI SE as **GE3**, and parts lists give the 1.4 as "GE3, GD1", engine L13A5 or L13A6. So a late 2008 car may be a GE3, not a GD1. The chassis plate decides.

## 7. Photos

| File | Shows | Licence |
|---|---|---|
| `pedal/b.jpg`, `a.jpg` | pedal sensor box on the bulkhead; cable end (LHD, 2005) | none stated: reference only |
| `ecu/evo.jpg` | Bosch engine computer | seller's photo, none stated |
| `fascia/img/a0.jpg` to `a3.jpg` | replacement centre panel, RHD, front and back | seller's photo, none stated |
| `figs/fr/photo9.jpg` | real interior fuse box, 2-row type, car not stated | none stated |

No number plate or face is visible in these. None may be republished without permission.

## Conflicts

- **A. Engine computer's place.** Honda drawing 97/SAA2E97A20326900000DAAD04 puts it just left of the centre stack; Honda drawing 04/SAA2E04J54200000000DEAD08 and the hondabook RHD drawing put it at the far left end; Haynes, as quoted, agrees with the far left. Three against one. But all three may describe the earlier unit, and none is shown to be the Bosch one. Honda's rescue sheet also draws a control unit beside the battery, unnamed, on an LHD car: it could be the pedal sensor or something else.
- **B. Double-DIN opening.** 174 x 99, 173 x 98 or 178 x 102 mm depending on the seller. Aftermarket parts differ, so this does not size Honda's radio.
- **C. Front speaker.** 165 mm (InCarTec) or 130 mm (Dynamic Sounds: https://www.dynamicsounds.co.uk/honda-jazz-up-to-2008-sony-13cm-2-way-coaxial-car-front-door-speaker-upgrade-pack.html , snippet). Both are what fits with an adapter; the factory size was not found.
- **D. Fuses 4, 5, 8, 9 and 16 under the bonnet, and 3 and 6 inside**: ratings differ between the two sites. The lid of the car decides.
- **E. Throttle on 1.2 cars.** One owner's 2006 UK 1.2 S has its adjuster on top of the engine, away from the battery. It does not affect the 1.4.
- **F. Turning circle.** Parkers 9 m; Honda 9.8 m for the UK SE. Use Honda.

## Not found

| Wanted | Looked in |
|---|---|
| Size of the dash, end vents, centre vents, lower tray, glovebox, instrument hood, Honda's radio or heater panel | web search, breakers' listings (part numbers only), dash mat sellers, fascia sellers |
| Honda UK brochure, price list or press pack for 2007 or 2008 | xr793.com, ceres.arts.u-szeged.hu, hondanews.eu (only later cars), Parkers. The May 2008 list on the ceres site is **Hungarian** |
| Seat reference point, seat height and widths, floor heights, column angle and tilt range, any official seat travel | all of the above, km77, US press pages |
| Load width and height, tailgate opening | same |
| Airbag volumes and sizes; crash sensor coordinates | rescue sheet, Honda news 2004, Euro NCAP (its page now shows a later Jazz) |
| Full pin-out of the Bosch computer; way count of its other sections | clubjazz, seller pages. The pin-outs at my.prostreetonline.com are for the US 1.5 (RME units): do not use |
| Horn, starter power, factory speaker sizes | web search |
| Photos of the bare dash, seat frames, runners, bare floor or door inner panel | web search incl. Wikimedia Commons |

**Closed to automated reading, worth opening by hand:**
- https://www.parts-honda.uk/honda-cars/JAZZ/2006/12-S/ENGINE/THROTTLE-BODY-2-/17SAA601/E__0101/1/22054 : parts catalogue by UK year and grade, with drawings. Look for 2008, 1.4 SE: accelerator sensor, instrument panel, seats, control unit. **The best lead left.**
- https://www.manualslib.com/manual/811004/Honda-Jazz.html : European owner's manual; fuses on pages 377 to 383, bulbs on 396. Check that it covers 2008.
- https://www.scribd.com/document/367787989/Jazz-08-ENG-pdf (login), eBay, Megazip (its Jazz pages returned only the home page), cars-data.com, techinfo.honda.com.
