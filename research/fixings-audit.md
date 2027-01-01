# Fixings audit: what should be marked, what is marked

State of the live file on 31 December 2026, 21:50 (805 markers). Made by `rows.py`, `rows3.py`, `rows4.py` and `make.py` in `/tmp/claude-1000/s/755234418129/scratchpad/fixings/audit`; run again after each batch.

## Who does what, and where markers are written

- Markers are kept by area, one file each in `src/data/fixings/`: `outside.ts`, `bay.ts`, `doors.ts`, `engine.ts`, `under.ts`, `cabin.ts`, `boot.ts`, `seats.ts`. `counts.ts` lists what a source counts, so that a card can name what is not marked. `kit.ts` holds the type and the `set` helper. `src/data/fixings.ts` only joins them; its exports are the same as before.
- A new area (air conditioning, ABS) gets its own file and one line in `fixings.ts`.
- First fixings agent: groups 1 to 6 and 13 to 15. Second one: groups 7 to 12 (cabin and boot), in `cabin.ts`. Boot and tailgate trims are in `boot.ts`; rear lamps are in `outside.ts`.
- Places are car metres at the head, on the model's surface. `derived` = read from a drawing, a photo or the model's own bolt. `estimated` = judged; the card says so.
- If only some places are known, the card says "Not marked: …" from `counts.ts`. If the number itself is not certain, the note says so and no total is shown.

| Group | Marked | Source count | Missing | Parts with no marker at all | Parts whose number is not confirmed |
|---|---|---|---|---|---|
| 1. Door trims | 48 | 52 | 4 | 1 | 0 |
| 2. Bumpers and grille | 26 | 38 | 12 | 1 | 0 |
| 3. Headlamps | 10 | 10 | 0 | 0 | 0 |
| 4. Undertray and arch liners | 22 | 56 | 34 | 2 | 0 |
| 5. Windscreen cover and wipers | 19 | 23 | 4 | 0 | 0 |
| 6. Battery, air box, filters, under the bonnet | 43 | 55 | 12 | 2 | 2 |
| 7. Glovebox | 12 | 14 | 2 | 0 | 0 |
| 8. Radio and console | 27 | 28 | 1 | 0 | 1 |
| 9. Dash trims, instruments, steering | 83 | 107 | 24 | 2 | 1 |
| 10. Seats and belts | 46 | 46 | 0 | 1 | 1 |
| 11. Cabin trims and roof | 41 | 41 | 0 | 0 | 1 |
| 12. Boot and tailgate | 75 | 87 | 18 | 1 | 0 |
| 13. Doors, inside | 92 | 102 | 16 | 0 | 0 |
| 14. Brakes, wheels, suspension, steering rack | 82 | 105 | 27 | 2 | 1 |
| 15. Engine, gearbox, exhaust, fuel | 87 | 93 | 6 | 2 | 5 |
| **All** | 713 | 857 | 160 | 14 | 12 |


How to read the tables:
- **Source count**: number for the whole car. In brackets, how many of that kind are marked, where it differs.
- **Missing**: counted kind by kind, so an extra marker of one kind does not hide a gap in another.
- **Count**: `firm` = the source gives this number. `unsure` = not confirmed, so left out of the totals. `own` = no number in a source; it is what the model already shows.
- **Shape in model**: "check" means I have not yet looked at the geometry. "yes" comes from reading the code, not from a picture.
- Codes such as J18513415011 are pages of Honda's workshop manual for the European Jazz, 2002 to 2005. "US list" and "UK list" are the parts lists; a US number is used only where the part number is the same.

## 1. Door trims

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Outer door handles (4) | doorHandle | bolt 8 | 8 of 8 | - | list and own shape of the handles | handle yes, bolts no | firm | US list: 4 bolts 6x12 for the front pair and 4 for the rear pair, with 4 gaskets each |
| Front door trims (2) | doorTrim | clip 14, screw 4 (2), screw 4 | 20 of 22 | 2 | drawing and model | clips yes, inner handle screw yes, others no | firm | J16126721401 drawings 2, 4, 5; US list 14 clips 91560-S84-A01 per pair. drawing says 2 inner handle screws, 1 arrow is drawn; the text of the rear door says 1. So the front second screw is in doubt |
| Rear door trims (2) | doorTrim | clip 14, screw 2, screw 4 | 20 of 20 | - | drawing and model | clips yes, screws in part | firm | J16166221401 drawings 2, 4, 5; US list 14 clips per pair |
| Rear door corner trims (by the rear window, 2) | doorTrim | clip 2 (0) | 0 of 2 | 2 | drawing | no | firm | J16166221401 drawing 4: 1 clip and 2 hooks a side |
| Door speakers (4) | doorTrim | none | 0 of 0 | - | drawing | - | firm | J10370327201: held by its own lugs, no screws. nothing to mark; the card should say so |

## 2. Bumpers and grille

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Front bumper | frontBumper | clip 4, screw 2, screw 2, clip 6 (4) | 12 of 14 | 2 | photo and drawing | underneath yes, top clips no, arch screws no | firm | J18513415011: 2 + 2 screws, 6 clips (4 top, 2 corners). A UK owner counts 6 clips underneath. 2 of the 6 clips underneath have no known place |
| Grille | grille | screw 2 | 2 of 2 | - | drawing | no | firm | J18573430201. plus 8 hooks |
| Rear bumper | rearBumper | bolt 2, screw 6, screw 2, clip 2 | 12 of 12 | - | photo for 2 of 3 arch screws, drawing for the rest | arch screws yes, others no | firm | J18513415012 (without splash guards) |
| Number-plate trim on the tailgate | body | bolt 4 (0), clip 6 (0) | 0 of 10 | 10 | drawing | no | firm | J18573437303: 4 bolts from inside, clips C 2, D 4 |

## 3. Headlamps

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Headlamps (2) | headlamps | bolt 6, screw 2, bolt 2 | 10 of 10 | - | drawing; 8 of 10 to 40 mm | yes | firm | J32133100000: 3 bolts and 1 screw a side, corner beam 1 bolt. lamps agent moved lamps after these were set: recheck |

## 4. Undertray and arch liners

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Undertray | splashShield / undertray | clip 8 | 8 of 8 | - | drawing and photo | yes | firm | J18526227031: 8 clips on the floor covers |
| Front arch liners (2) | innerFender | screw 4, clip 2, clip 9 (8), bolt 1 (0) | 14 of 16 | 2 | drawing | no | firm | J18526234602: per side 2 screws and 1 clip at the foot, 5 more clips left and 4 right, 1 bolt left. The front screw and clip are the ones counted under the bumper. this is the way in to headlamp bulbs, washer bottle and fog lamps |
| Fairings in the front arches (2) | body | clip 8 (0) | 0 of 8 | 8 | drawing | no | firm | J18526226956: 2 in the door shut, 2 in the arch, a side |
| Sill covers outside (2) | body | clip 24 (0) | 0 of 24 | 24 | drawing | no | firm | J18573455601: per side 1 + 3 + 8 clips; US list 16 clips 91514-SAA-003 |

## 5. Windscreen cover and wipers

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Cover below the windscreen | cowlCover | clip 7 (5), clip 3 (2), clip 2 | 9 of 12 | 3 | drawing | no | firm | J18500017471, right-hand drive view. the drawing says 7 rear clips and draws 6; 3 front clips, 2 marked |
| Front wiper arms and linkage | wiperMotor | nut 2, bolt 3 (2), screw 2 | 6 of 7 | 1 | drawing (LHD) and model | linkage yes, arm nuts no | firm | J54300065721: nuts 18 N.m, bolts 9.8 N.m; UK list 90126-SR3-000 (2) |
| Rear wiper | body | nut 1, bolt 3 | 4 of 4 | - | drawing | motor yes, bolts check | firm | J54300065722: 3 bolts 9 N.m; list 1 nut 6 mm |

## 6. Battery, air box, filters, under the bonnet

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Battery, clamp and tray | battery / batteryTray | nut 2, nut 2 | 4 of 4 | - | photo (clamp), own shape | yes | firm | UK list 31513-SP0-010 in 2 callouts, terminal bolt and nut 2 each, nut 6 mm. the bolts under the tray are not counted: no source read yet |
| Air cleaner | airbox | clip 4 (2), bolt 4 (0) | 2 of 8 | 6 | 2 clips photo; the rest: count only | clips yes | firm | UK list clips 17217-P2J-300 in 2 callouts (US 4), bolts 8x16, 8x20 (2 each) |
| Pollen filter and glovebox side | hvFilterTray | none | 0 of 0 | - | - | - | firm | no fixings; pull out by hand |
| Under-bonnet fuse box | fuseBox | number not confirmed | 0 marked, number not confirmed | ? | list only | no | unsure | UK list view CONTROL UNIT (ENGINE ROOM); number not certain |
| Bonnet pad | body | clip 7 | 7 of 7 | - | drawing | no | firm | J18533231701; US list 7 clips 91501-STK-003. does our car have the pad? not drawn |
| Bonnet front seal | body | clip 9 | 9 of 9 | - | drawing | yes (10, drawing 9) | firm | J18533232201 |
| Bonnet hinges | body | bolt 8 | 8 of 8 | - | drawing and model | check | firm | J18533200000: 2 to the bonnet, 2 to the body a side, 9.8 N.m |
| Bonnet catch | bonnetCatch | bolt 3 | 3 of 3 | - | drawing and model | yes | firm | J18533231801 |
| Front wings, top edge | body | bolt 6 | 6 of 6 | - | photo of bolts | yes | own | US list 6x16 bolts; the number on the top edge is from the model |
| Horn | horn | bolt 1 | 1 of 1 | - | drawing | yes | firm | J24200032431: after the front bumper |
| Washer bottle | washerBottle | bolt 2, clip 1 (0) | 2 of 3 | 1 | drawing | bolts yes | firm | J54300065001: 9.8 N.m, after the right arch liner |
| Engine control unit | ecu | number not confirmed | 0 marked, number not confirmed | ? | list only | no | unsure | UK list, cabin or engine room view |
| Radiator, fans, filler neck | radiator | bolt 1, bolt 2 (0), screw 3 (0) | 1 of 6 | 5 | 2 of 3 count only | fan bolts yes | firm | UK list 6x16 (1), 6x20 (2), 4x12 |

## 7. Glovebox

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Glovebox lid | dash | bolt 2 | 2 of 2 | - | drawing | check | firm | J26220230103: 5 N.m from below |
| Inner glovebox | gloveInner | clip 6 | 6 of 6 | - | drawing and own shape | yes | firm | J26220230101: 3 top, 3 bottom |
| Covers under the dash | dash | clip 3 (2), clip 2 (1), screw 1 | 4 of 6 | 2 | drawing | no | firm | J26220219371: passenger legend says 3, draws 2; driver legend 1, draws 2 |

## 8. Radio and console

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Radio and centre panel | radio | bolt 2, clip 7, screw 7 | 16 of 16 | - | drawing | no | firm | J26220219291; radio on its brackets J10311113151 7 screws |
| Heater knobs cover | heater | screw 1, clip 2 | 3 of 3 | - | drawing | no | firm | J26220219291 drawing 1 |
| Centre console | console | screw 2, clip 2, clip 1 (0) | 4 of 5 | 1 | drawing | yes | firm | J26216516401 |
| Handbrake lever and cable | handbrake | bolt 3, screw 1 | 4 of 4 | - | judged | yes | firm | UK list 8x20 bolts, 4x10 screw |
| Gear lever bracket | lever | number not confirmed | 4 marked, number not confirmed | ? | not read | check | unsure | manual for the gearbox, not yet counted. count to be confirmed |

## 9. Dash trims, instruments, steering

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Instruments and their surround | cluster | clip 6, screw 4, clip 5, screw 5, screw 4 | 24 of 24 | - | drawing | no | firm | J26220234721 drawings 1-3, J22100030051. work order: tilt wheel down, surround, lower visor, upper visor, instruments |
| Fuse cover and driver tray trim | fuseCover | screw 2, clip 4 | 6 of 6 | - | drawing | no | firm | J26220228761: 1 black, 1 silver screw, 4 clips. the lid itself is only pulled off; its own 2 clips and 3 tabs are not counted here |
| Dash trays and driver duct (dash out) | dash | screw 17 (0) | 0 of 17 | 17 | drawing | no | firm | J26220219361: 2 + 7 + 8 |
| Whole dash and beam | dash | bolt 10 (6) | 6 of 10 | 4 | drawing | no | firm | J26220200000: 3 + 3 long bolts at the ends, 2 at the tunnel, brake pedal support 2 (an earlier count of 12 was wrong: the drawings show 10); 8x1.25 22 N.m |
| Fuse box inside the car | dash | nut 2 | 2 of 2 | - | drawing | no | firm | J54226562001 |
| Steering column covers | steering | screw 3 | 3 of 3 | - | drawing | no | firm | F00000057101: 3 from below |
| Steering column | eps | nut 2, bolt 2, bolt 2, screw 1 (0) | 6 of 7 | 1 | drawing | check | firm | F00000057101: nuts 13, bolts 22, joint 28 N.m |
| Steering wheel and airbag | steering / airbag | bolt 1, bolt 2 (0) | 1 of 3 | 2 | drawing | no | firm | F00000057161; list 90134-S6A-A80 (2). airbag: battery off, wait 3 minutes |
| Passenger airbag | airbag | nut 3 | 3 of 3 | - | drawing | no | firm | H46400012803: 9.8 N.m |
| Pedals | pedals | number not confirmed | 0 marked, number not confirmed | ? | list only | check | unsure | UK list flange nut 8 mm (4 callouts) |
| Heater parts, blower, ducts | hv* | all kinds 32 | 32 of 32 | - | mixed | bolts yes | own | as marked now; blower unit page J G24113600000 gives 2 bolts and self-tapping screws. blower bracket not marked |

## 10. Seats and belts

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Front seats (2) | seats | bolt 8 | 8 of 8 | - | drawing and own shape of covers | covers yes, bolts no | firm | J46127053901: 4 bolts 10x1.25 34 N.m a seat, under 4 end covers. The covers catch on tabs, and no source gives their number: an earlier count of 8 is taken out |
| Rear seats | magic | bolt 4, clip 7, screw 4, bolt 2, bolt 4 | 21 of 21 | - | drawing | striker yes | firm | J46166453902, ...3681, ...4031 |
| Seat belts, front and rear | pretensioner / beltAdjuster | bolt 8 | 8 of 8 | - | drawing | check | firm | J26273400000, boot drawings 2 and 3: 7/16 inch, 32 N.m. upper and lower anchor on each side, front and rear; reel and buckle bolts are not counted yet |
| Crash sensors, SRS unit | sideAirbag / impactSensor / srsUnit | bolt 3, bolt 4, bolt 2 | 9 of 9 | - | drawing | no | firm | H46400056801 (3 drawn), ...27195, ...55411 |
| Side airbags | sideAirbag | number not confirmed | 0 marked, number not confirmed | ? | text only | no | unsure | the page says nuts, without a number: number not certain |

## 11. Cabin trims and roof

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Windscreen pillar trims, kick panels | cabinTrim | clip 4, clip 4 | 8 of 8 | - | drawing | no | firm | J26273400000 |
| Centre pillar trims, front sill trims | cabinTrim | clip 6, clip 6 | 12 of 12 | - | drawing | no | firm | J26273400000: upper 2, lower 1, front sill 3 a side |
| Rear sill trims | rearSillTrim | number not confirmed | 6 marked, number not confirmed | ? | drawing | no | unsure | J26273400000: 2 or 3 a side, not certain which |
| Sunvisors, grab handles, lamps, mirror, lining | sunvisors ... | screw 4, screw 8, screw 4, screw 3, clip 2 | 21 of 21 | - | drawing | yes | firm | J26200031201 drawings 1-5; mirror: list |

## 12. Boot and tailgate

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Boot trims | bootTrim | clip 14, clip 4, screw 4, bolt 4, clip 4 (10), clip 2 (0), clip 4 (0) | 36 of 36 | 6 | drawing | no | firm | J26273400000 drawings 2, 3. the 7 floor clips of drawing 2 are counted with the rear seats |
| Tailgate trim | gateTrim | clip 12 (4) | 4 of 12 | 8 | drawing and the holes in our tailgate steel | no | firm | J26273400000 drawing 4: 10 round the panel, 2 at the pocket; hooks 2. US list also has 2 screws |
| Tail lamps (2) | tailLamps | nut 10, screw 2 | 12 of 12 | - | drawing | no | firm | J32173100000: 3 + 2 nuts and 1 screw a side; US list 6 nuts and 3 bolts: sources differ |
| High brake lamp | body | bolt 2 | 2 of 2 | - | text only | no | firm | J32113331601 |
| Tailgate latch, lock, handle | body | bolt 3, bolt 1 (0), nut 2, screw 2 | 7 of 8 | 1 | drawing | latch yes | firm | J18573958301, ...8101; list |
| Tailgate struts and hinges | body | bolt 8 (6), bolt 4, nut 4 | 14 of 16 | 2 | drawing and own shape | yes | own | J18573958551: 2 bolts at each end; list 90106-SAA-000 (8). hinges: number from the model |
| Spare wheel, tool kit | spareWheel / toolKit | bolt 1 (0) | 0 of 1 | 1 | own shape | yes | firm | UK list anchor bolt 1 |

## 13. Doors, inside

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Door latches (4) | doorLatch | screw 12 | 12 of 12 | - | drawing and own shape | yes | firm | J16126720801: 3 screws 6x28, 5 N.m; US list 6 per pair |
| Window regulators and glass (4) | windowRegulator | bolt 16 (20), bolt 18 (20) | 40 of 34 | - | drawing and own shape | yes | firm | J54400020371: front glass 2, rail and motor 6; rear glass 2, rail and motor 7 |
| Door hinges, strikers, check straps | body | bolt 34 (26), nut 8 (0), screw 8 | 34 of 50 | 16 | own shape | yes | firm | US list 16 + 16 hinge bolts, 8 striker screws, 2 straps to the body at the front |
| Mirrors (2) | body | nut 6 | 6 of 6 | - | drawing | no | firm | US list nut-washer 6 mm (6) |

## 14. Brakes, wheels, suspension, steering rack

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Wheels | wheel | nut 16 | 16 of 16 | - | own shape | yes | firm | US list 16 |
| Front brakes | brakeF | bolt 4, bolt 4, bolt 2, screw 4, nut 2 | 16 of 16 | - | drawing and own shape | yes | firm | Honda manual, US list |
| Rear brakes | brakeR | number not confirmed | 0 marked, number not confirmed | ? | count to be confirmed | check | unsure | disc version: from the pattern of the front, not from a page. the saved manual pages cover drums and discs: read before marking |
| Rear hubs, axle, dampers | rearBeam / rearSpring | bolt 8, bolt 2, bolt 2, nut 2 | 14 of 14 | - | own shape | yes | firm | US list 90163-SCC-000 (8), 90118-SAB-901 (2), 90176-SFA-010 (2), 90364-SG0-004 (2) |
| Struts, lower arms, subframe | strut / lowerArm / subframe | all kinds 22 (26) | 26 of 22 | - | drawing | yes | own | as marked now; page B20200019101 |
| Anti-roll bar links | strut | nut 4 (0) | 0 of 4 | 4 | drawing | check | firm | B20200056861 |
| Steering rack | rack | bolt 7 (6), nut 2 | 8 of 9 | 1 | drawing | check | firm | F18100057111 drawing 13 (right-hand drive) |
| Brake pipes and clips, servo, master cylinder | brakePipes / servo | clip 18 (2), nut 2 (0), nut 4 (0) | 2 of 24 | 22 | drawing for the cylinder | clips yes | firm | US list 18 clips; D14300014781 15 N.m. ABS agent adds its own |

## 15. Engine, gearbox, exhaust, fuel

| Part | holds | Source count | Marked | Missing | Places known from | Shape in model | Count | Source and notes |
|---|---|---|---|---|---|---|---|---|
| Coils, plugs, covers, EGR | coils ... | bolt 8, plug 8, bolt 7, nut 2 (0), bolt 2 | 25 of 27 | 2 | drawing and photo | yes | firm | docs-engine |
| Oil pan, filter, drain plug | sump / oilFilter | bolt 13, plug 1, stud 1 | 15 of 15 | - | drawing | yes | firm | SLN4E1400 |
| Alternator, starter, belt idler | alternator / starter / belt | bolt 3, nut 1, bolt 2, nut 1, bolt 1 | 8 of 8 | - | drawing | yes | firm | drawings in docs-engine |
| Compressor and hoses | compressor | bolt 4 (0), bolt 2 | 2 of 6 | 4 | drawing and own shape | yes | firm | G10110100000: 22 and 9.8 N.m. A/C agent |
| Timing chain case | chainCase | number not confirmed | 0 marked, number not confirmed | ? | engine agent has the places | yes | unsure | UK list: 6 kinds of bolt; number needs the drawing. number not certain |
| Exhaust manifold, heat shield | exhaustManifold | number not confirmed | 0 marked, number not confirmed | ? | not read | check | unsure | list only; number not certain |
| Exhaust | exhaust | bolt 2, nut 3, bolt 2 | 7 of 7 | - | own shape | yes | firm | US list: 3 self-lock nuts, 4 joint bolts, 3 converter bolts |
| Throttle body, inlet manifold, injectors | throttle / intake / injectors | number not confirmed | 6 marked, number not confirmed | ? | own shape in part | check | unsure | UK list; numbers not certain |
| Water pump, thermostat, pulley | waterPump / thermostat / pulley | number not confirmed | 11 marked, number not confirmed | ? | own shape in part | check | unsure | UK list 6x35 and others; numbers not certain |
| Engine mounts | engineMount | number not confirmed | 24 marked, number not confirmed | ? | drawing in docs-engine | check | unsure | UK list view ENGINE MOUNTS (MT): 14 kinds. number not certain |
| Gearbox | gearCase / gb* | all kinds 25 | 25 of 25 | - | drawing | yes | firm | docs-gearbox |
| Fuel tank and flap | tank / fuelFlap | bolt 4, screw 1 | 5 of 5 | - | own shape | yes | firm | US list 17525-SAA-003 (4) |

## Recheck of the markers already on the car (31 December 2026)

All 366 were compared with a read of the live shapes from 16:32. 27 were more than 4 mm from any surface or sat inside another part.

- **Moved in the first batch, not live yet (17)**: bonnet catch 3 (77 mm away from the lock's own bolts), right cover under the front floor 3 (20 to 34 cm away from the model's own clips, under the sill instead of the cover), cover below the windscreen 1 (on the wiper arm, 38 mm too high), radiator filler neck 1 (now marked as judged), valve cover 7 (8.5 mm too high), front bumper wheel arch 2 (13 cm away, inside the wing).
- **For the cabin and boot agent (6)**: boot side trim `quarter-5` 2 (7 mm), lashing eyes `tie-down-1` and `-2` 4 (16 to 18 mm).
- **For the A/C agent (4)**: `hv-mount-1` to `-3` (4 mm), `hv-hose-2` (6 mm).

## Arch liner fixings near the front struts

- `liner-clip-1` (x 1.213, y 0.673, z 0.785 left and right) is on the outer edge of the liner, straight above the wheel. Keep that edge when the opening for the strut is cut.
- The liner's bolt (left) and clip (right) on the inner ledge, about x 1.2, z 0.5, are the nearest to the strut. The model has no ledge, so they are not marked. Tell the fixings agent when the opening is in.
- All the other liner fixings are behind the wheel, x 0.87 to 0.97, clear of the strut.

## Marked, but in no row above

- absFront | bolt | ABS sensor, front, bolt, left
- absFront | bolt | ABS sensor, front, bolt, right
- absRear | bolt | ABS sensor, rear, bolt, left
- absRear | bolt | ABS sensor, rear, bolt, right
- absUnit | nut | ABS unit, nut
- acPipes | bolt | Air conditioning pipe clamp, bolt
- acPipes | bolt | Condenser, hose bolt
- bootFloor | clip | Boot floor lid, clip at the front strip
- brakePipeNuts | nut | Brake pipe nut on the ABS unit
- brakePipes | nut | Brake pipe nut on the master cylinder
- dipstick | bolt | Dipstick tube, bolt
- frBeam | bolt | Front bumper beam, bolt, left
- frBeam | bolt | Front bumper beam, bolt, right
- fuseCover | clip | Fuse cover, clip
- intake | bolt | Engine cover, bolt
- radiator | bolt | Coolant reserve tank, bolt
- radiator | bolt | Radiator fan frame, bolt at the top (number in doubt)
- radiator | bolt | Radiator fan frame, foot (doubtful)
