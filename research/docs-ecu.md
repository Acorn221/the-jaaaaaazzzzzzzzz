> **Correction, 31 Dec 2026:** below, Honda manual pages marked "without ETCS" are said to mean the CVT automatic. That is wrong. The same manual has pages titled "5MT without ETCS" (idle speed, EGR and catalyst faults), so manual cars with a cable throttle existed too. The verdict for the 2008 UK 1.4 SE manual does not change: Honda's parts list shows only the electronic throttle.

# Engine management and electrics: UK Honda Jazz 1.4 i-DSI SE, 5-speed manual, RHD, early 2008

Written 31 December 2026. Research only; the project was not changed. File names are in this folder.

**Levels.** HONDA LIST: Honda's part numbers for this exact car, shown by a third-party parts shop (not a Honda site). MAKER: maker's or parts seller's listing. SELLER PHOTO. OWNER. INFERRED: my reasoning or scaling.
**(snippet)**: page closed to me; the text comes from the search tool's extract. Open it before relying on it.

**Main source, "HCP":** https://www.honda-car-parts.com/honda-cars/JAZZ/2008/14-SE/22269 , "JAZZ, 2008, 1.4 SE, 5 Doors 5 speed manual", RH views. All 206 view links are in `car08/diag.txt`; 26 views are saved in `car08/d/`. It gives part names and numbers, **no drawings and no quantities**. View link: `https://www.honda-car-parts.com/diagram/NUMBER-name?machine_id=22269`.

## 1. Verdicts

| Claim | Verdict | In one line |
|---|---|---|
| 1. Electronic throttle; pedal cable ends at a sensor box on the bulkhead behind the battery | **Proven** (the box's exact spot: likely) | Honda's list for this car has only the electronic body, a pedal sensor and its cable |
| 2. Bosch computer 0 261 201 253 / 37820-PWE-G06, one wide connector | **Bosch: proven. G06: wrong for 2008. "One connector": wrong as worded** | For 2008 Honda lists G07, replaced by G08; same Bosch number. One wide header, but five bays taking separate plugs |
| 3. Computer at the far left end of the dash | **Likely** (strong) | Two independent kinds of evidence, one older Honda drawing against |
| 4. 29-fuse interior box | **Likely** | Box part number and fuse sizes fit; no photo or lid of a UK 2008 box found |

**Why the model is wrong.** Its manual pages say "without ETCS". That is the **automatic (CVT)** car, not an earlier manual. So everything drawn from "without ETCS" pages needs checking, not only the throttle.

## 2. Claim 1: throttle

**For**

| Fact | Car | Source | Level |
|---|---|---|---|
| Only throttle view is "THROTTLE BODY (2)": 16400-PWE-G01, "THROTTLE BODY ASSY., ELECT..." | exact car | HCP 85263 | HONDA LIST |
| "ACCELERATOR SENSOR (RH)": sensor 37975-PWE-G01, stay 37972-PWE-E00, bracket 37974-PWE-E01, cover 37996-PWE-E00, rubber mounts and collars | exact car | HCP 85252 | HONDA LIST |
| Pedal 17800-SAA-023, cable 17910-SAA-E14, two cable clamps 17932-SAA-E01 and -J00 | exact car | HCP 85251 | HONDA LIST |
| 16400-PWE-G01 = Bosch 0 280 750 141, type DV-E-5C | Jazz GD/GE2/GE3, 2002-2008 | https://www.winparts.co.uk/engine-parts-accessories/valves-regulators/throttle-body/c1186/throttle-body-0-280-750-141-bosch/p270884.html ; type: https://www.autodoc.co.uk/bosch/682901 (snippet) | MAKER |
| Electronic body in place, no cable, motor cover facing forward | facelift 1.4, LHD, Germany; its chassis plate reads GD1, engine L13A1; the tenth chassis character, 5, suggests model year 2005 (INFERRED) | https://www.motor-talk.de/blogs/elheineken/honda-jazz-140-000-km-inspektion-t6683262.html ; `mtalk/m2.jpg`, crop `m2c.png` | OWNER + photo |
| Sensor, bracket, cover and cable off the car | 1.2, first registered 17 April 2008, 57 kW, Germany | https://www.partsbit.com/cars_parts/throttle-position-sensor-accelerator-pedal-sensor-honda-jazz-ii-gd-ge2-ge3-6248352.html ; `partsbit/*.jpg` | SELLER PHOTO |
| Box "just below and behind the battery", cable "behind the engine in front of the bulkhead" | UK 2007 1.4 manual | https://clubjazz.org/forum/index.php?topic=13576.0 | OWNER (already used) |

**Against, and how it resolves**

- UK cars with a real cable throttle do exist, but they are automatics. A Mk1 CVT owner found a "cable only" throttle: https://clubjazz.org/forum/index.php?topic=15895.0 (OWNER). A 2005 1.4 SE **CVT** lists 16400-PWA-G52 with a rotary idle valve: https://www.megazip.net/zapchasti-dlya-avtomobilej/honda/jazz-8559/gd1-17656/saax2na8-535610/throttle-body-7042713 (snippet).
- One owner's 2006 car has the sensor "on top of the engine": https://clubjazz.org/forum/index.php?topic=12848.0 . It is a 1.2 S.

**Changeover: not a facelift change.** 16400-PWE-G01 is already listed for a **2003** 1.4 SE, 5-speed, RHD: https://www.parts-honda.uk/honda-cars/assignment_spare_parts/16400PWEG01 (snippet). The pedal sensor is listed for 2003 and 2004 UK cars: https://www.honda-car-parts.com/honda-cars/assignment_spare_parts/37975PWEG01 (2004, read). The German owner thinks it came with the facelift; an owner cites a cable drawing for a 2002 1.2 S. Whether 2002 manuals had a cable is **open**. No chassis number found. It does not affect a 2008 car.

**What changes with it** (HCP views 85263, 85264, 85271, 85242, 85266)

- **Idle valve: gone.** None in the throttle, intake or hose lists.
- **Coolant still warms the body**: hoses 19506-PWE-G00 (in) and 19507-PWE-E00 (out). The owner's text agrees ("including heating with coolant").
- **Purge valve stays**, 36162-PWA-G01, on two stays held to the body by two cross-head screws (screws: OWNER), with new tubes 36165, 36167, 36168-PWE-G00.
- **Four M6x50 bolts** (part 95701-06050-08; quantity from the photo, two visible).
- **Pressure sensor**: 37830-PWE-G01 = Bosch 0 261 230 099 or 217, **4 pins, pressure and air temperature together**: http://spectromatic.net/product/43833/ds1717-map-sensor-honda-jazz-0261230099-0261230217-37830pweg01.html (snippet), pin count https://www.ebay.com/p/24041557647 (snippet). MAKER.
- **Air-temperature sensor in the air cleaner: gone** (INFERRED, strong). The air cleaner list has a sensor grommet and a "CAP, AIR CLEANER SEAL" 17214-PWE-G00, but no sensor.
- Air cleaner case, intake manifold (17100-PWE-G00) and breather pipe (17135-PWE-G10) have their own PWE numbers; shape differences unknown. Engine cover 17121-PWA-000 and air intake duct 17250-PWA-J10 are not PWE parts, so nothing suggests they change.

**Shape of the body** (`ltb.png`: Lemark LTB203, sold as the equivalent, https://www.arnoldclarkautoparts.com/products/lemark-throttle-body-ltb203 ; `m2c.png`: real one on a car). Bare cast aluminium; turned round spigot to the air cleaner; motor housing on one side; ribbed black cover; one oval 6-pin plug; two brass pipes at right angles; two round posts on top for the purge stay. On the car the motor and cover face **forward**, the plug sits at the lower edge towards the gearbox side, the spigot points to the car's left.

| Size | Value | Level |
|---|---|---|
| Spigot outside diameter | about 54 mm | INFERRED, taking the brass pipe as 8 mm; allow 6 mm |
| Body, flange to spigot end | about 73 mm | same |
| Body, end of cover to end of shaft boss | about 115 mm | same |
| Bore | not found. "46 / 42 mm" (Autodoc, snippet) belongs to a 5-pin body and must not be used | - |

**Shape of the pedal sensor** (`aps2.png`, LHD; RHD cover and brackets have other numbers): round black sensor can on a zinc plate, cable quadrant under a two-lobed black cover, cable leaving at one end through a clamp with adjusting nuts, short 6-wire lead to a grey plug, pressed-steel arm roughly twice as long as the box. Real sizes: not found.

## 3. Claim 2: engine computer

| Fact | Car | Source | Level |
|---|---|---|---|
| 37820-PWE-G07, shown with replacement 37820-PWE-G08; brackets 37821-PWE-E02 and 37822-PWE-E00 | exact car | HCP 85410 | HONDA LIST |
| G07 and G08 are Bosch 0 261 201 253, system ME7.9.3 | Jazz | https://www.ecudecode.co.uk/me7-9-3-petrol-0261201253-37820-pwe-g07-3d-honda-jazz-cloning-immobiliser-bypass-plug-play-services/ ; https://www.ecuservis.eu/category/ridici-jednotky-motoru/product/290-jazz-ecu-me7-9-3 | MAKER (repairers) |
| G06 is the same Bosch unit; label dated 060919 | LHD 1.4, 61 kW, sold as 2005 | https://ukr-auto.com.ua/en/electronics/control-units-other/ecu-control-units/37820pweg06-engine-control-unit-ecu-honda-jazz-2005 ; `ukrauto/*.webp` | SELLER PHOTO |
| Earlier 1.4: G03 = 0 261 207 983; G04, G05 = 0 261 208 375. 1.2: PWD numbers | Jazz | ecuservis page | MAKER |

**Header** (`hdr3.png`, `ecudecode/g07.jpg` with plugs in). One black housing along a long edge, five bays: 9 large pins; a bay that looks empty; the widest bay; a medium bay; 9 large pins. The photo with plugs shows **four plugs with separate looms**, the second bay unused.
Pin counts: 9 and 9 counted. 52 for the third agrees with the wiring list at https://clubjazz.org/forum/index.php?topic=8695.0 (OWNER). 24 for the empty bay and 40 for the fourth are the usual Bosch pattern: INFERRED, not counted.
**Case**: plain pressed aluminium, no fins, four corner posts, a slotted bracket at one end and a bracket with two studs at the other. About 168 x 110 mm, scaled on a 5 mm pitch for the large pins (INFERRED, allow 10%). Thickness not found.
**Pin-out**: nothing beyond the partial list in `../docs-cabin/FINDINGS.md`. The rusefi, ProStreet and similar tables are for L15A cars: do not use.

## 4. Claim 3: where the computer sits

**For**
- RHD Jazz, facelift dash, gear stick visible with its boot off (so a manual): the computer hangs at the far left, beside the blue-painted door pillar, several plugs on one edge. https://www.youtube.com/watch?v=w4HAr4Q-VXQ . I saw only three public preview pictures (`yt/`), not the video. OWNER photo.
- Haynes as quoted by an owner: "left of the passenger footwell", behind "a little curved plastic panel". https://clubjazz.org/forum/index.php?topic=13220.0 (already used).
- RHD drawing, item 6: https://www.hondabook.ru/en/Fit/1/electrics/device/raspolozhenie-blokov-rele-i-predohraniteley (already used; Japanese Fit).
- The two brackets have "E" numbers, which fits a RHD-only mounting (INFERRED).

**Against**
- Honda drawing SAA2E97A20326900000DAAD04 (RHD) puts a computer just left of the centre stack. It is what the model follows. It names no system.
- The preview pictures do not show the label, so that unit is not proven to be the Bosch one.

**Position**, scaled from the hondabook drawing: centre about z -0.59 (allow 0.05), lower edge level with the bottom of the dash, standing upright. x not known.

## 5. Claim 4: fuses

**For**
- Box 38200-SAA-**J01** on the exact car (HCP 85410). An early 2001 Fit box is 38200-SAA-**003**: https://www.ebay.com/itm/156320320598 (snippet). So the box did change.
- Cabin fuses listed: 7.5, 10, 15 and 20 A only. That matches the 29-way table **if no. 6 (front wipers) is 20 A, not 30**.
- StartMyCar gives the same numbers for a 2006 and a 2008 first-generation Jazz "from the owner's manual": https://www.startmycar.com/gb/honda/jazz/info/fusebox/2006 . It mentions Canadian lamps and tyre sensors, so its manual is probably American.
- `../docs-cabin/figs/fr/photo9.jpg` is a real two-row box whose visible fuses match the table, with 20 A at no. 6. Car unknown; no. 5 ("drive-by-wire") is empty there, as an automatic would have it.

**Against**
- https://car-box.info/honda/fit/jazz-gd-2001-2007.html shows the 23-fuse box for "2001-2007". Its photos are of a Japanese Fit, no year.
- The model's 23-fuse list is from a Honda manual, but for earlier cars.
- Nothing seen ties number J01 to a picture. The US box has four extra fuses (30 to 33) in an added part; whether a UK car has any is unknown.
- The European owner's manual fuse page is at https://www.manualslib.com/manual/811004/Honda-Jazz.html?page=383 : closed to me. **This page, or the lid of any UK 2005-2008 car, settles it.**

**Under the bonnet** (HCP 85388): blocks 80 A, 50 A and 40 A (bolted), one 40 A cartridge type, minis 10, 15, 20, 30. So nos. 4, 5 and 6 are **40 A, as the model has**; the "50 A" on some sites is not this car. A current detector (38255-S5A-003) is listed, as modelled.
**Relays**: the cabin list adds an "ENGINE CONTROL" relay (39794-SDA-902) and "FUEL PUMP" type relays (39794-SDA-004). Their places are unknown.

## 6. Other engine parts

| Part | 2008 1.4 SE manual | Same as the model? | Source, level |
|---|---|---|---|
| Coils | Two part numbers, front 30520-PWA-003 and rear 30521-PWA-003 (later -S01), so 8 separate coils | Yes | HCP 84962; a 2006 1.4: https://www.tiepie-automotive.com/en/articles/honda-jazz-holds-back-and-stalls |
| Plugs | NGK BKR6E-11 or Denso K20PR-U11 | Check the card | HCP 84962 |
| Injectors | 16450-PWE-G01, with retaining clip 16451-PWE-G01 | **Different part.** Shape unknown; the clip is new | HCP 85264 |
| Front oxygen sensor | 36531-PWE-E01 = Bosch 0 258 006 540, 4 wires, type LSF 4.2: a **switching** sensor, not wide-band | Four wires already | HCP 85243; https://www.autodoc.parts/bosch/1149221 (snippet), https://www.intercyprus.com/products/0258006540-0258006539-36531-pwe-e01-36531-pwe-g01-front-lambda-probe-oxygen-o2-sensor-fit-for-honda-jazz-1-2-1-3-1-4-1-2-i-dsi (snippet) |
| Rear oxygen sensor | 36532-PWE-G01 | Wires unknown | HCP 85243 |
| Knock sensor | 30530-PWE-G01, 2 pins, oval plug, no cable | **Model has one wire** | HCP 85270; https://www.autodoc.parts/car-parts/knock-sensor-15025/honda/jazz/jazz-iii-ge/30358-1-3-i-ge6-gg3-gg6 (snippet; page is for a later Jazz, same part number) |
| EGR valve | 18011-PWA-050, 5 pins | Yes, five wires | HCP 84961; Autodoc (snippet) |
| Crank sensor | 37500-PNB-003, 3-pin Hall | Yes, three wires | HCP 85269; Autodoc (snippet) |
| Cam (TDC) sensor | 37510-PWE-G01 | Pins and shape unknown | HCP 85267 |
| Alternator | Mitsubishi AHGA69, 31100-RSH-004 (2002 cars: AHGA56) | Compare shape; rating and pins not found | HCP 84964 |
| Engine harness | 32110-PWE-E03 | **Different part** | HCP 85265 |
| Battery | 38B19L; holds a separate box and cover | Compare | HCP 85244 |
| Immobiliser | "IMOES UNIT" 39720-SAA-013, in the cabin | Not checked | HCP 85410 |
| Fan and alternator control wiring, coolant and speed sensors | not found | - | - |

Which of these changed for Euro 4, rather than simply differing between manual and automatic, was **not found**.

## 7. Photos of the engine bay

| File | Shows | Limits | Licence |
|---|---|---|---|
| `mtalk/m2.jpg`, `m0`, `m4`, `m5` | facelift 1.4, throttle end bare, air cleaner off, hoses, coils, EGR | LHD, Germany; GD1, L13A1, probably 2005; gearbox not stated, but electronic throttle | none stated: reference only |
| `wm/jazz12.jpg` | complete facelift bay, 1.2 i-DSI | LHD, 1.2, throttle partly hidden; small (640 x 480) | CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Honda_Jazz_1-2_i-DSI_-1.jpg |
| `wm/jazzidsi.jpg` | same type, from the side | small; car not stated | CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Honda_Jazz_i-DSI_engine.jpg |
| `tiepie/eng.jpg` | complete bay, 2006 1.4 (`eng.jpg`; gearbox not stated) | different air cleaner lid | tiepie.com page, none stated |

**No photo of a complete UK (RHD) 1.4 manual bay was found.** UK adverts on eBay for 2007 1.4 SE manuals exist (items 384674638436, 186036825230, 206676200152) but are closed to me.
The model's comment calls its 2008 UK reference photo "an automatic". **Do not use that photo for the throttle end.**

## 8. Model parts

### Remove
| Part | File |
|---|---|
| Throttle drum, return spring, ball end, cable, its bracket, boot and nuts at the engine | `src/scene/engine/bolton/fuelShape.ts` (`cable`, `spindle`, `spring`, `run`) |
| Idle valve with its two coolant pipes, its socket and plug C115 | same file (`idle`); `bolton/sockets.ts:16`; `wiring/loomShapes.ts` |
| 3-wire throttle position plug C117 | `wiring/loomShapes.ts`, `sockets.ts:15` |
| Air-temperature plug C118 on the air cleaner (put a blanking cap there) | `wiring/loomShapes.ts` |
| Fins, three plugs (31, 24, 31), their pin lists and colours | `wiring/bodyShapes.ts` (`PINS`, `controlUnit`) |
| The 23-fuse layout | `bodyShapes.ts` (`underDash`) |

### Add
| Part | Known | Not known |
|---|---|---|
| Electronic throttle body with motor, ribbed cover, 6-pin plug, two brass coolant pipes, two posts | look, way round, rough size (section 2) | bore, exact sizes, bolt spacing |
| Two coolant hoses to it | they exist; part numbers | route |
| Pedal sensor: can, plate, quadrant, cover, arm, 6-wire plug, rubber mounts | look (LHD part) | RHD shape, all sizes |
| Pedal cable from the pedal, through the bulkhead, along it behind the engine, to the sensor; two clamps | general route; ends below and behind the battery (`BAY.battery` is 1.38, 0.774, -0.44) | exact points |
| Loom branches: 6 wires to the throttle, 6 to the pedal sensor | throttle pins 5-1 RED, 5-2 GRN (motor); sensors as in docs-cabin section 4 (one owner's copy, disputed) | rest of the colours |
| Injector clips | they exist | shape |

### Change
| Part | To |
|---|---|
| Computer case | plain, about 168 x 110 mm, one black header on a long edge with five bays, four plugs in use, two end brackets |
| Its place, `wiring/anchors.ts:11` | z from -0.19 to about -0.59, bottom level with the dash edge; loom, cover trim and grommet run follow. Mark as LIKELY |
| Pressure sensor plug C120 | 3 wires to 4, combined with air temperature. In `m2c.png` a black sensor held by one screw sits on top of the plenum at the rear, near the throttle; that it is this sensor is INFERRED |
| Purge valve | keep; mount it on two stays on the new body's posts |
| Knock sensor | 1 wire to 2; shape unknown |
| Interior fuse box | 29 ways: 1 to 21 in one row, 22 to 29 below, relays above; no. 6 = 20 A. Table in docs-cabin section 4. Mark as LIKELY |
| Texts in `src/data/parts.ts` (`throttle`, `fuseBox`, `ecu`) | name the electronic throttle and Bosch ME7.9.3; drop "31, 24 and 31-way plugs" |
| `loomShapes.ts:4` and `:80` | both rest on "without ETCS" pages. Harness route and front oxygen sensor lead are unproven for a manual |

### Leave alone
Eight coils, EGR valve, crank sensor, under-bonnet box with 40 A at 4, 5, 6, engine cover, accelerator pedal movement (the cable still exists), throttle plate animation.

## 9. Still open

1. Lid or manual page of a UK 2005-2008 interior fuse box.
2. Photo of the bulkhead behind the battery on a RHD manual car.
3. Computer label and mounting on a RHD manual: watch the video above.
4. Throttle bore, bolt spacing and pedal sensor sizes: measure a used part (16400-PWE-G01, 37975-PWE-G01).
5. Full pin-out; Euro 4 changes; whether 2002 manuals had a cable.
6. The car itself: the chassis plate decides GD1 or GE3. The parts list used here is by year and grade, and does not name the chassis code.

**Pages to open by hand**
- Drawings for the same entry: https://www.parts-honda.uk/honda-cars/JAZZ/2008/14-SE/22269 (refuses automated access).
- catcar.info, 2008 Jazz, Great Britain, 5MT 1.4 SE, view E-1-1 THROTTLE BODY (2). I made one request, the site reset it, and I stopped. Links for that car: `../docs-gearbox/FINDINGS.md` section 5.
- Unofficial copies of Honda's workshop manual turned up in search, one with pages titled for "L12A4 and L13A6" and others "With ETCS": hondziarze.duckdns.org and hondafitjazz.com. **Not opened for this work**, because they are probably unlicensed. The model already leans on the second site.

**How it was fetched.** The first requests used a plain browser-style client name, later ones "parts-research/1.0". No personal or project detail was sent. Chassis plates and the part-visible number plate were blacked out in the saved photos in `wm/`, `mtalk/` and `tiepie/`.

## 10. Added later: 2008 US Fit Sport manual (1.5, LHD) as a cross-check

Saved by another agent in `../docs-parts/hondapartsnow/v/` with drawings (https://www.hondapartsnow.com/parts-list/2008-honda-fit--5dr_sport-ka_5mt/electrical_exhaust_heater_fuel/control_unit_cabin.html). None of the throttle, purge valve, computer or computer bracket numbers match the UK car: throttle 16400-RME-A01, purge valve 36162-RNA-A01, computer 37820-RME-A18, brackets 37821 and 37822-PWA-G00. **Do not copy the throttle or computer shapes from those drawings.** The page gives no number for the fuse box itself, so it does not settle claim 4.

honda-car-parts.com later reset a request from that agent. We both treat that as a refusal and have stopped using it.
