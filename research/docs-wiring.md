# Wiring of the whole car: what is known and what is not

Car: Honda Jazz Mk1, 2008, UK (right-hand drive), 1.4 i-DSI SE, 5-speed manual. Written 31 December 2026. Research only; nothing was built.

**Do not do electrical work on a real car from this file or from the model.** Runs marked estimate are drawn to look plausible. Even the sourced runs are mostly from an edition of the manual for earlier cars. For real work, use Honda's manual for the car's own chassis number (see "How to close the gaps").

## Short answer

No, we do not know where every wire is. For most of the car we know which harness goes where and most of the plugs. We do not have the path of each wire inside a harness, any harness lengths, or a wiring diagram for a 2008 car. The dash, the doors and the roof have no right-hand drive route drawing on disk.

## Levels

| Level | Meaning |
|---|---|
| **THIS CAR** | Honda drawing or text for the right-hand drive Mk1 Jazz. Caution: the edition (put online May 2006) covers 2002 on with a cable throttle. Our car has an electronic throttle, so engine and control unit details can differ |
| **RELATED** | Honda drawing or text for a related car: the American Fit 2007-2008 (left-hand drive, 1.5) or a left-hand drive Jazz page |
| **PHOTO** | Seen in a photo |
| **ESTIMATE** | Reasoned, not sourced |
| **NOT FOUND** | No source |

"UK list" after a part number means Honda's UK parts list (`parts_uk.csv`) proves that the part exists on this car. It gives no route.

## Sources

| Code | What | Status |
|---|---|---|
| M | Honda workshop manual pages, saved by earlier agents from hondafitjazz.com. The last part of the page name is quoted. Files are under `S/shot-wire/m`, `S/refs-gaps/hm2`, `S/refs-gaps/foot`, `S/shot-ext/tg/h`, `S/shot-door/man`, `S/shot-dash/m` and `S/missing-parts/dl/h2` | That site is probably not authorised by Honda. **I read only what was already saved and fetched nothing more from it** |
| B | Honda service bulletin 07-088, December 2007, American Fit 2007-2008: https://static.nhtsa.gov/odi/rcl/2007/RCRIT-07V549-1949.pdf | Official public safety file. **Best new find**: two drawings of the complete floor harness and a table with every plug and its number of ways (pages 11 to 13) |
| B2 | Bulletins 13-090 and 10-008, driver's door switch: https://static.nhtsa.gov/odi/rcl/2013/RCRIT-13V260-4683.pdf , https://static.nhtsa.gov/odi/rcl/2010/RCRIT-10V033-1206.pdf | Official, American |
| B3 | Bulletin in campaign 10V-624, headlamp switch: https://static.nhtsa.gov/odi/rcl/2010/RCRIT-10V624-9345.pdf | Official, American |
| R | Honda rescue sheet, Jazz 2002-2008, August 2009: https://www.honda.at/content/dam/local/austria/cars/pdf/rettungsdatenblaetter/de_car_rettungsdatenblatt_jazz_2002-2008.pdf | Official. Icons only, no wiring, all versions on one drawing |
| U | American parts drawings (hondapartsnow.com), in `S/docs-parts/hondapartsnow/v` | Honda drawings, related car |
| UK list | `parts_uk.csv`, view number quoted | Right car; names and numbers only |

S = `/tmp/claude-1000/s/755234418129/scratchpad`. That folder is temporary; new downloads are in `S/docs-wiring/dl`.

Colours: BLK black, WHT white, RED, YEL yellow, GRN green, BLU blue, BRN brown, PNK pink, ORN orange, GRY grey, LT GRN light green. The second colour is the stripe. "2P" is a plug with 2 ways; not every way need hold a wire.

## 1. The harnesses

| Harness | UK number (UK list 85408 unless noted) | Route known? | Best level |
|---|---|---|---|
| Engine | 32110-PWE-E03 (85265) | Route of the earlier version only | THIS CAR, older engine version |
| Engine bay, "engine room", includes a cable | 32200-SAA-E14 | Yes | THIS CAR |
| Dash, "instrument" | 32117-SAA-E54 | No | RELATED, outline only |
| Floor, includes the rear washer tube | 32107-SAA-E24 or E25 | Yes, two views | THIS CAR |
| Tailgate | 32109-SAA-E52 | Yes, most likely left-hand drive | Number THIS CAR, route RELATED (section 8) |
| Roof, "interior cord" | 32156-SAA-901 | Outline | RELATED |
| Driver's door | 32751-SAA-E01 | Outline | RELATED |
| Passenger's door | 32752-SAA-E51 | Outline | RELATED |
| Rear doors | 32753-SAA-E10 | Outline | RELATED |
| Power steering sub-cord | 32125-SAA-E21 (85410) | Ends known, middle not | THIS CAR for the ends |
| Front crash sensor sub-cord | 32118-SAA-E21 (85249) | One front sensor only | RELATED |
| Heater sub-cord | 32157-SAA-D01 (85374) | No | NOT FOUND |
| Steering wheel sub-cord | 77901-SAA-G00 (85411) | Inside the wheel | RELATED (U `steering_wheel_srs`) |
| Battery, starter and earth cables | see section 12 | Yes | THIS CAR |

## 2. Dash

**No route drawing of the right-hand drive dash harness is on disk.** The American whole-car view (U `wire_harness`, SLN4B0700A) shows one bundle across the car behind the dash with drops to each unit, left-hand drive. A mirrored copy would be an ESTIMATE.

| Item | Where | Plug | Wires published | Source | Level |
|---|---|---|---|---|---|
| Instrument cluster | Behind the wheel | 30P and 20P. A troubleshooting page also says 22P | Yes, by function: YEL supply, WHT/RED battery, BLU engine speed, BLU/WHT road speed, YEL/BLK fuel gauge, GRN driver's door, LT GRN/RED other doors | M `EAAD90`, `EAAD91` | THIS CAR |
| Ignition switch (plug C210) | Column | 2P, 6P and 7P come apart with the column; which one is C210 is not settled | WHT battery, BLK/YEL ignition 1, YEL/BLK ignition 2, BLK/WHT start | M column removal, power diagrams | THIS CAR |
| Light and indicator stalk 35255-SAA-G02 | Column | 16P on the American car, with a RED/WHT low-beam wire | RED/BLK side lights, RED/YEL and RED/BLU beams | M exterior lights; B3 | Colours THIS CAR, plug RELATED |
| Wiper stalk 35256-SAA-G01 | Column | Not found | Not found | UK list 85367 | NOT FOUND |
| Cable reel (airbag, horn) | Column | 4P to the dash; 2P to the airbag | Not found | M airbag precautions | THIS CAR |
| Passenger airbag | Left of the dash, reached through the inner box | 2P to the dash harness | Not found | M airbag precautions | THIS CAR |
| Airbag unit 77960-SAA-E81 | Floor, front of the centre console | Dash 18P or 28P, floor 18P or 28P. **The manual page contradicts itself**; the American bulletin gives 28 | PNK supply, fuse 15; BLK/YEL supply, fuse 11 | M airbag precautions; B | Place THIS CAR, ways unsettled |
| Audio unit | Centre | 20P and the aerial lead | WHT/RED battery, fuse 8 | M audio removal, fuse table | THIS CAR |
| Heater panel | Centre | Fan switch 7P, A/C switch 5P | BLK/YEL supply; BLU/BLK, BLU, RED/YEL, PNK, RED/BLU, YEL/GRN; fan speeds not matched one by one | M A/C diagram and fault pages | THIS CAR |
| Heater fan motor | Left, behind the glovebox | 2P | Not matched | M blower page | THIS CAR |
| Rear screen heater switch 35500-SAA-E11ZA, hazard switch 35510-SAA-003 | Centre | One plug on the heater switch, ways not given | Not found | M audio removal; UK list 85386 | Place THIS CAR |
| Mirror switch 35190-S9A-J11ZA, headlamp level switch 35820-SAA-G21ZA | Right of the wheel | Not found | YEL supply for the level switch, fuse 16 | UK list 85386, fuse table | Route NOT FOUND |
| Diagnostic socket | Under the dash, driver's side | 16P | WHT/RED battery, RED/WHT engine data, BRN link wire, BRN/YEL signal earth, BLK earth to G402, GRY steering | M engine diagram 26 (plug C204), steering diagram | THIS CAR |
| Service check plug, airbag memory plug | Under the dash, driver's side | 2P each | Service check (C205): BRN, and BLK to G402 | M `SAA2EK4H464`, steering diagram | THIS CAR |
| Brake pedal switch (C209) | Pedal | At least 2 | WHT/GRN in, WHT/BLK out | M engine diagram 23 | THIS CAR |

## 3. Under-dash fuse box

| Fact | Source | Level |
|---|---|---|
| 38200-SAA-J01, on the right kick panel area on this car. Plugs on both faces | M `DEAD04`, `KDAD01`; UK list 85410 | THIS CAR |
| Harnesses that meet there: engine bay (drawn), floor (drawn), dash | M `503DBAD01`, `051DBAD01`; U | THIS CAR, dash RELATED |
| Floor harness uses a 6P (A) and a 14P (B) on the American box | B | RELATED |
| The airbag plug has a spring lock | M `KDAT00` | THIS CAR |
| Relays: PGM-FI main 1 and 2, blower, tail light, power window, door locks, mirror defogger | M `DEAD04` | THIS CAR |
| Layout of all its plugs, numbered, with ways | Page exists in the manual's index, not on disk | NOT FOUND |

Colour of the feed at each fuse (M fuse index, same early edition; amps can differ on our car, see `docs-cabin.md` section 4):

- **Under-dash**: 2 GRN/WHT driver's window; 3 WHT locks; 4 YEL/BLU right rear window; 5 YEL reversing and rear fog lamps, indicators; 7 BLK/WHT front coils; 8 YEL/GRN lighter; 9 BLK/RED rear coils; 10 GRN/BLK wipers and washers; 11 BLK/YEL fuel pump, inertia switch, control unit, airbags; 12 BLK/ORN rear screen; 13 YEL/RED left rear window; 14 GRN/BLK passenger's window; 15 PNK airbags; 16 YEL meters, ABS, steering, receiver; 22 BLK/YEL A/C and mirrors. Colours for 17, 20 and 21 are not printed.
- **Under-bonnet**: 2 WHT/BLU steering; 3 WHT ignition switch; 4 WHT/RED ABS; 5 WHT/BLU blower; 6 WHT fuses 2, 3, 4, 13, 14; 7 BLU/RED mirror heaters; 8 WHT/RED radio, room lamps, meters; 9 RED/BLK side lights; 10 BLU/BLK radiator fan; 11 BLU/YEL and BLU/RED A/C; 12 RED right headlamp; 13 RED/YEL left headlamp; 14 WHT/BLK hazard; 15 WHT/GRN ABS; 16 WHT/GRN brake lamps, and BLU/RED horn.

## 4. Floor and sills

Route, THIS CAR (M `SAA2E04J54283227051DBAD01` and `02`): from the under-dash fuse box down the right kick panel and along the **right sill** under the carpet. Beside the front seat a branch leaves the right sill, crosses the floor to the middle of the car (one plug there) and goes on to the **left sill**; the drawing breaks this branch with a wavy line. On each side a side branch of it goes forward to two plugs at the front seat. At the foot of each centre pillar there are three plugs on the pillar and one at the sill. On the left nothing runs ahead of the crossing. Both sides go on over the rear wheel arches to the rear lamps, and the right side also crosses the rear panel to the left lamps. (Corrected 31 December: an earlier version of this file took the crossing for a branch up the pillar to the roof.)

The American harness (B) is close to a mirror image, so its plug list is a good guide. Its **left** (driver) side is our **right**.

| Plug on the American harness | Ways | Place | Same on a UK SE? |
|---|---|---|---|
| Joins to the dash harness, C206 and C207 | 5 and 20 | Under the dash, driver's side | Likely; ways not proven |
| Fuse box A and B | 6 and 14 | Fuse box | Likely; ways not proven |
| Airbag unit B and C | 28 and 28 | Under the middle of the dash | One floor plug in the UK text |
| Front belt tensioners | 4 each | Centre pillars | 4P, one UK sentence says 2P |
| Lap belt tensioners | 2 each | Centre pillars | Not shown for the UK |
| Seat buckle switches | 3 each | Front seats | Driver's switch yes (BLU/RED, BLK); passenger's not proven |
| Side airbags | 2 each | Front seats | Yes, 2P (M `381KBAT00`) |
| Seat position sensor C701, seat occupant unit C703 | 5 and 4 | Under the front seats | Not proven for a UK SE |
| Side crash sensors | 2 each, two per side | Sills | **One per side** in the UK, 2P (M `SAA2EK4H464`; UK list 77970) |
| Door switches | 1 each | Centre pillars (front), rear pillars (rear) | Yes. Driver GRN, the other three LT GRN/RED |
| Rear door harness, C601 and C651 | 10 each | Foot of the centre pillar | Likely; ways not proven |
| Fuel sub-harness C702 | 6 | Middle of the floor | See section 9 |
| Rear wheel sensors | 2 each | Near the wheel arches | Yes, section 11 |
| Boot lamp | 2 | Left of the boot | Photos of 2008 UK cars show the lamp on the left; ways not proven |
| Tailgate harness C801 | 10 | Left of the boot | Most likely on the right, see section 8; ways not proven |
| Rear lamps | 2, 3, 3, 4 each side | Boot corners | UK lamps differ, section 9 |
| Curtain airbags | 2 each | Rear pillars | **No**: not on the UK SE |

Also from B, RELATED: ribbed split tube along the sill, taped at the branch, with one yellow clip and one strap clip to the floor. Joins sit inside the taped part: WHT airbag supply, PUR door switch, WHT/BLK door lock, YEL door unlock, WHT/BLU security. Those colours are American: on this car the door switch wires are GRN (driver) and LT GRN/RED (the others).

## 5. Seats and airbag plugs

| Item | Detail | Source | Level |
|---|---|---|---|
| Side airbag, both front seats | On the outer side of the backrest frame. Lead goes down inside the backrest and forward under the cushion to a 2P, near the front | M `381KBAD01`, `02` | THIS CAR |
| Buckle switch, driver | Short lead with clips under the cushion; BLU/RED and BLK | M `EAAD91`; U `front_seat_components_driver_side` | Colours THIS CAR, lead RELATED |
| Belt tensioners | At the foot of each centre pillar | M `SAA2EK4H464`; R | THIS CAR |
| Occupant sensor and unit, passenger's seat | Drawn on the right-hand drive page, but nothing shows that a UK SE has them | M `SAA2EK4H464` | NOT FOUND for this car |
| Airbag wire colours | Yellow outer sleeve is usual but not proven here | none | NOT FOUND |

## 6. Doors

**No drawing of a right-hand drive door harness is on disk.** Only outlines in U `wire_harness`.

| Item | Detail | Source | Level |
|---|---|---|---|
| Entry to the door | Rubber sleeve at the front edge, between the hinges; shown as an outline | U | RELATED |
| Rear door joins the floor harness | 10P at the foot of the centre pillar | B | RELATED |
| Front door joins the dash side | Plug place and ways | none | NOT FOUND |
| Main window switch | **Sources differ**: 5P (M `123KBAT20`); 20P and 3P (B2, American) | M, B2 | Unsettled |
| Window motors | Short lead with one plug | U regulator drawings | RELATED |
| Window feeds | Driver GRN/WHT, passenger GRN/BLK, right rear YEL/BLU, left rear YEL/RED | M fuse index | THIS CAR |
| Locks | Actuator on the latch with a short lead and plug; double locking version has more harness covers | M `DAAD02` front and rear | THIS CAR |
| Harness covers | 72129-, 72146-, 72186-, 72646-, 72686-SAA-E00 | UK list | THIS CAR, name only |
| Speakers, four doors | 2P each | M `201KBAT00`; `docs-cabin.md` | THIS CAR |
| Door mirrors | Lead in ribbed tube with clips and plug, into the front of the door | U `mirror_electric_remote_control` | RELATED |

## 7. Roof, lamps and aerial

| Item | Detail | Source | Level |
|---|---|---|---|
| Roof harness | From the dash up a windscreen pillar to the front lamp, then back to the middle lamp. **Which pillar on right-hand drive is not known** | U `wire_harness` | RELATED |
| Front map lamp and middle lamp | Two units on a car without a sunroof | M `J32300 DAAD01` | THIS CAR |
| Room lamp feed | WHT/RED, fuse 8 under the bonnet | M fuse index | THIS CAR |
| Aerial base | Roof. Lead forward or down in foam and ribbed tube to a sub-lead behind the dash | U `antenna_speaker` | RELATED |
| Aerial lead's side on this car | | none | NOT FOUND |
| Tweeters | In the American drawing; not proven for a UK SE | U | NOT FOUND for this car |

## 8. Tailgate

Route, RELATED (M `SAA2E00J54283258851DBAD01`; its title does not name a side of drive). As drawn: from a plug by the **left** rear lamp up the left rear pillar to the roof corner, through a rubber sleeve into the tailgate, a branch to the high brake lamp, down the left side of the glass, across under it to the motor, number plate lamps and latch, and up the right side to the second heater plug.

**Corrected 31 December: this file called that route THIS CAR. It is most likely the left-hand drive version.** Photos of left-hand drive cars show the sleeve on the left, as drawn. For right-hand drive, the floor drawing (M `051DBAD01`) shows two extra plugs by the **right** rear lamp and one ahead of the left one, where this car's boot lamp is; and `scene/body/gate.ts` cites photos of UK cars with the ribbed tube on the **right** (those photos were not found again). So on this car the sleeve and the run down the pillar are taken to be on the right, mirrored: RELATED, not proven.

| Plug | Ways | Source | Level |
|---|---|---|---|
| Join to the floor harness, by the right rear lamp on right-hand drive (see above) | 10 | B (C801) | RELATED |
| High brake lamp | 2P | M `601KBAT00` | THIS CAR |
| Rear screen heater, one plug on each side | 1 each is an ESTIMATE; feed BLK/ORN | M drawing, fuse 12 | Place THIS CAR |
| Rear wiper motor | 4P | M `722KBAT00` | THIS CAR |
| Rear wiper timer unit | Two places are drawn, one for each side of drive: left rear quarter and the right side of the tailgate. The labels put ours in the tailgate | M `J54300 DAAD02` | THIS CAR |
| Number plate lamps | 2P each | M `301KBAT20` | THIS CAR |
| Latch switch and lock motor | Ways not found. Switch: GRN/RED, and BLK to G502 on right-hand drive. With double locking the first wire is BLK too | M `EAAD91` | THIS CAR |

Sleeve: 32176-SAA-003 is in UK list view 85366. Washer tube: the rear tube is supplied with the floor harness (UK list 85408), so it shares its route.

## 9. Rear lamps, tank and pump

| Item | Detail | Source | Level |
|---|---|---|---|
| Rear lamps | Bulbs: 21/5 W brake and tail, 21 W indicator, 21 W reversing, 21 W rear fog. RED/BLK tail, GRN/BLK reversing, BLK earth | M `000KBAT00`, light diagrams | THIS CAR |
| Plugs per lamp | 4 to 5 drawn. American ways 2, 3, 3, 4 | M floor drawing; B | Count THIS CAR, ways RELATED |
| Rear fog side on a UK car | Three versions are drawn | M `J32100 DAAD02` | Not settled here |
| Fuel pump and gauge | One 5P on top of the tank, under a floor panel reached with the console out | M `301KBAT10` | THIS CAR |
| Way of the pump's lead to the floor harness | NOT FOUND. The model draws it from the crossing back along the tunnel under the carpet, through a grommet beside the pump. The plug in the middle of the crossing may be the one for it: the American harness has its fuel sub-harness plug (C702) in the middle of the floor | none | ESTIMATE |
| Pump feed | Fuse 11, BLK/YEL to the inertia switch (C202), YEL/BLK to main relay 2, YEL/GRN to the pump (C217, terminal 5). Terminal 4 is BLK to G402. The YEL/BLK step is for the versions KG, KE and KR; KE is taken to be the UK | M pump page, engine diagram 23 | THIS CAR |
| Gauge wire | YEL/BLK, and BLK to G402 | M `EAAD90` | THIS CAR |
| Tank valve and pressure sensor sub-harness, 6P, 2P, 3P | American emissions parts; no proof for the UK | B | RELATED, do not add |

## 10. Front lamps, horn, washers

Route, THIS CAR (M `503DBAD01`, `02`): from the under-dash fuse box out at the right rear corner of the bay, forward along the right inner wing past the under-bonnet box to the right headlamp, then **along the front panel** to the left headlamp.

| Item | Ways and wires | Source | Level |
|---|---|---|---|
| Headlamp main bulb | 3-pin H4 bulb. RED or RED/YEL feeds; RED/YEL and RED/BLU are beam wires | M exterior lights | THIS CAR |
| Side lamp, indicator, level motor | Own plugs, ways not found | M `J32100 DAAD01` | Place THIS CAR |
| Side repeaters | One in each front wing on the car before the 2004 facelift; on the 2008 car in the door mirrors (photos, Honda brochure) | M same page | earlier car |
| Horn | 1P; relay in the under-bonnet box; BLU/RED | M `431FHAT00`, `J24200` | THIS CAR. Drawn left-hand drive, "RHD type is similar" |
| Washer pumps, front and rear | 2P each, at the bottle in the **right front** corner | M `001KBAT10`, `J54300 DAAD03` | THIS CAR |
| Front wiper motor | 5P | M `721KBAT20` | THIS CAR |
| Fan motors | Condenser fan 2P; radiator fan BLU/BLK, condenser fan BLU/YEL | M A/C diagram and fault page | THIS CAR |
| Front crash sensors | 2P each, near the headlamps; one through a sub-cord | M SRS index, sensor page; U `srs_unit` | THIS CAR |
| Outside temperature sensor | 80520-S2R-940 or 80525-S30-941 | UK list 85388 | Route NOT FOUND |

## 11. Wheel speed sensors

| Item | Detail | Source | Level |
|---|---|---|---|
| Front | Lead from the hub, clipped up to the inner wing, into the bay | M `301KBAD01` | THIS CAR |
| Rear | Lead from the hub along the axle and up through a rubber grommet in the floor; holders 42520- and 42521-SAA-003 | M `301KBAD02`; UK list | THIS CAR |
| Rear plug | 2P inside the car near the wheel arch | B | RELATED |
| ABS unit | 25P with a lever lock. 1 BRN/WHT, 2 BLU/ORN front left; 5 GRY/RED, 6 YEL/RED rear left; 19 BLU, 20 GRN/BLK front right; 22 GRN/YEL, 23 BLU/YEL rear right; 4 YEL ignition; 7 BLU/RED ABS lamp; 8, 24 BLK earth; 9 WHT/GRN relay supply; 13 GRY tester; 14 BRN service check; 15 BLU/WHT speed out; 16 BRN/YEL brake lamp; 18 WHT/BLK brake switch; 25 WHT/RED motor supply. The rest are not listed | M `CAAT10` (SAA2E06D10600000000) | THIS CAR |

## 12. Earth points

| Point | Where | Carries | Source | Level |
|---|---|---|---|---|
| Battery earth (G1) | Body beside the battery | Battery | M `911DBAD01` | THIS CAR |
| Engine earth (G2) | Right engine mount | Engine | same | THIS CAR |
| Gearbox earth (G3) | Front left; cable 32601-SEL-920 | Gearbox | same; UK list 85265 | THIS CAR |
| G101 | On the engine, gearbox end | Engine harness | M `021DBAD01` | THIS CAR, older engine version |
| G201 | Right front of the bay, near the headlamp | Engine bay harness; control unit diagram names it | M `503DBAD01`, `CAAD23` | THIS CAR |
| G202 | Front panel, right of centre | Engine bay harness | M `503DBAD01` | THIS CAR |
| G301 | Left front, by the left headlamp | Engine bay harness | M `503DBAD02` | THIS CAR |
| G501 | Left sill, behind the centre pillar | Floor harness, about 5 rings | M `051DBAD02`; B | THIS CAR |
| G502 | Right sill, behind the centre pillar | Floor harness, about 3 rings | M `051DBAD01` | THIS CAR |
| G401 | Place NOT FOUND | Instrument cluster | M `EAAD90`, `EAAD91` | THIS CAR, name only |
| G402 | Place NOT FOUND | Fuel pump, fuel gauge, diagnostic socket, heater circuit, steering | M engine diagrams 23 and 26, `EAAD90`, A/C and steering diagrams | THIS CAR, name only |
| G451 | Place NOT FOUND; named only on the steering diagram | Steering | M EPS diagram | THIS CAR, name only |
| Dash earth bolts | Drawn behind the dash on the American car | Dash harness | U `wire_harness` | RELATED |
| Tailgate and door earths | | | none | NOT FOUND |

Bolts, UK list 85408: 90137-S84-A01 (6x20 Torx), 90148-SE0-003 and 90149-SE0-003 (6x16). The places of G401, G402 and G451, and the full list of circuits per point, are on manual pages that are not on disk.

## 13. Grommets, clips and holders

| Item | Detail | Source | Level |
|---|---|---|---|
| Tailgate sleeve | 32176-SAA-003 | UK list 85366 | Number THIS CAR, shape by route drawing |
| Rear screen heater lead grommet | 91647-SD5-010 | UK list 85366 | Place NOT FOUND |
| Engine bay to cabin | One grommet at the bulkhead, shared with the bonnet cable on the American car | U `wire_harness`, B-51 | RELATED |
| Steering sub-cord grommet | On the cord | U `control_unit_cabin` | RELATED |
| Plugs for unused holes | 25 mm 91611-SS0; also 7 mm | UK list 85366 | Place NOT FOUND |
| Clip shapes and lengths | Bands from 44 to 151.5 mm, drawn with sizes | U `harness_band_bracket` | RELATED |
| UK clips | Views 85366, 85265, 85249, 85410: families 91507, 91510, 91531, 91533, 91540, 91541, 91545, 91558, 91559, 91565, 91571, 91577 | UK list | Types known, **places not** |
| Engine harness holders and brackets | 32115, 32118, 32127 to 32132, 32741 to 32752 | UK list 85265; shapes U `engine_wire_harness` | Shapes RELATED |

The place of almost every clip is NOT FOUND.

## 14. Items without a source in the last handover

| Item | Now | Source | Level |
|---|---|---|---|
| Steering control unit 39980-SAA-Q12 | Behind the dash, by the column. Plugs 4P and 14P. Its motor relay sits beside it: 4P, PNK/BLU, WHT/RED, BLK, GRN. Motor 2P and sensor 6P at the rack. Feed WHT/BLU from the under-bonnet box, 6P there | M `DEAD06`, EPS diagram, box table | THIS CAR; cord route between NOT FOUND |
| Immobiliser unit and its ring | One unit round the ignition key. Its plug: NOT FOUND | M `DEAD04` | THIS CAR |
| "IMOES" unit 39720-SAA-013 | Behind the centre vents. Not the immobiliser ring, as I had it before | M `DEAD06` | THIS CAR |
| Remote locking receiver 38385-SAA-G01 | At the right kick panel beside the fuse box; WHT/RED and YEL feeds | M `DEAD04`, fuse table | THIS CAR |
| Fuel cut-off (inertia) switch 35910-S04-G01 | Plug C202, 3P with two wires used: BLK/YEL in, YEL/BLK out. **Its place is still NOT FOUND** | M MIL page, engine diagram 23 | Plug THIS CAR |
| Door switches 35400-S6A-003 | 1P, centre pillars and rear pillars; driver GRN, others LT GRN/RED | M `EAAD91`; B for place | Wires THIS CAR, place RELATED |
| Horn and washer wiring | Section 10 | M | THIS CAR |

## 15. Engine harness 32110-PWE-E03

**No drawing of this harness was found.** A search on the number gave nothing for it. The UK parts list gives its number, holders and clips. Nearest substitutes:

1. M `SAA2E09J54283225021DBAD01`: right-hand drive route, but for the cable throttle. This is what the model follows now.
2. U `engine_wire_harness` (SLN4E0700): electronic throttle, but the 1.5 American engine, left-hand drive.

So the branches to the throttle and pedal sensor, and the plug ways at the control unit, are not proven for our car.

### Honda's own plug numbers on the saved engine diagrams

M `CAAD23` to `27` name the plugs. The useful ones across harnesses: C101/C201 engine harness to dash harness; C214/C306 dash harness to engine bay harness; C203/C401 dash to heater; C202 inertia switch; C204 diagnostic socket; C205 service check; C206 and C207 instrument cluster; C209 brake switch; C210 ignition switch; C211 and C212 main relays; C217 fuel pump; C251 to C257 and C351 to C354 under-dash fuse box; C371 to C375 under-bonnet box; C301 ABS unit. **The American bulletin uses some of the same numbers for other plugs** (its C206 and C207 join floor to dash), so never mix the two sets. Harness names on either side of C101, C214 and C203 are my reading of the number groups.

## 16. How to close the gaps

| Way | What it gives | Note |
|---|---|---|
| **MaRIS Pay & Go**, Honda Europe's own service information site | Manual, wiring diagrams, bulletins | A Honda parts dealer gives 10 euro for 1 hour, 20 for 1 day, and "most models from 2002": https://hondaspareparts.co.uk/pages/maris-support . I have not seen Honda's own page or checked that this car is covered. Needs an account, so it is the user's choice |
| **Haynes, Jazz 2002 to 2008** | Its page says wiring diagrams are included | https://uk.haynes.com/products/honda-jazz-2002-2008-haynes-repair-manual |
| **Own photos** | Clips, sleeves and plugs as they really are | Best value: driver's kick panel, both sills with the trim up, door edge sleeves, tailgate sleeve, under the dash |

Pages to ask for first, by title: Dashboard Wire Harness (RHD); Doors; Roof (RHD); EPS Wire Harness (RHD); Under-dash Fuse/Relay Box connector locations; Ground circuit identification; Power circuit identification; Engine Wire Harness **with** ETCS (RHD); Relay and Control Unit Locations for seats, doors and rear.

## 17. Leads tried

| Lead | Result |
|---|---|
| megazip.net, both Jazz pages | Both now open the shop's general Honda page. No drawing |
| hondziarze.duckdns.org | Not opened: recorded in `docs-ecu.md` as an unauthorised copy of Honda's manual |
| hondafitjazz.com, missing pages | Not fetched, same reason |
| LuK clutch guide, techtips.ie | Not opened: the site's robots file shuts out Claude's crawlers by name |
| Search for photos of Jazz door and tailgate wiring | Nothing for this car |
| Bulletins in B2 and B3 | Plug sizes only, no routes |

## 18. Honda's 2008 American manual (read 1 January 2027)

A copy of Honda's manual for the American Fit 2007-2008 (1.5, left-hand drive), read from the user's own download. It names every plug on every harness, which the saved UK drawings do not. Level: RELATED. Picture numbers are given as in that copy. Cabin harness, fuse box and column are mirrored on our car at most; nothing there is proven.

### What it settles together with the UK drawings

| Question | Answer | Sources |
|---|---|---|
| What hangs on the crossing under the front seats | Two plugs at each front seat, and the plug in the middle is the **airbag unit's floor plug**. The fuel sub-harness plug (C702) is a separate one further back and serves American tank parts | G05456559; UK 051DBAD01 draws the same branch. INFERRED for the UK |
| Where the compressor's lead comes from | **Engine bay harness**, a long branch down the right front. Not the engine harness | G05456552 no. 29; UK 503DBAD02 draws the same lead |
| Where the fuel pump's lead comes from | **Dash harness**: through the centre console, past the handbrake switch, down through a grommet. This replaces the estimate in section 9. The UK number C217 is also in the dash group | G05456556 no. 30 |
| Rear oxygen sensor | Dash harness, in the console | G05456556 no. 33; UK number C218 |
| Rear wheel sensor plug | Front of the rear wheel arch by the foot of the rear pillar, next to the door switch | G05456559 no. 15; UK 051DBAD01 and 02 |
| Side crash sensor | On the sill at the foot of the centre pillar, just below the harness, one Torx screw | G05457111; UK drawing has one plug at the sill there |
| Tailgate harness side | The American car has it on its left, as on the drawing in section 8. So that drawing is of a left-hand drive car, and ours is taken as mirrored | G05456561 |
| Low run across the block | Chain end to gearbox end: alternator, knock sensor, oil pressure switch, starter | G05456551 |

### Earth points and what hangs on them (American car)

| Point | Place | Carries |
|---|---|---|
| G1, G2, G3 | Body beside the battery; right engine mount; gearbox to front left | Battery, engine, gearbox. Same as ours |
| G101 | Engine, gearbox end, by the thermostat | Crank and cam sensors, coils, EGR valve, speed sensor (manual), engine computer, throttle unit |
| G201 | Right front, flat on a ledge under the headlamp. Same drawing as the UK one | Right front side lamp, indicator and fog lamp, both washer pumps |
| G202 | Right front, upright panel, further in and forward | ABS unit |
| G301 | Left front, upright panel under the headlamp | Left front side lamp, indicator and fog lamp, both fans, front wiper motor |
| G401, G402, G403 | Three bolts one above the other on the dash beam behind the centre, G403 on top | Radio; instruments, headlamps, windows, locks, blower relay; rear wiper switch, mirrors, rear screen relay, socket, fuel pump, diagnostic socket |
| G404 | On the tunnel under the front of the console | Airbag unit |
| G451, G452 | Under the driver's side of the dash, near the steering control unit | Steering control unit; steering gear |
| G501 | Driver's sill behind the centre pillar | All rear lamps, number plate and boot lamps, rear screen heater, tailgate switch, belt switches. The UK car shares this between G501 and G502, in a way we do not know |

The horn, the door switches, the starter and the alternator are earthed through their own fixing.

### Plugs between harnesses (American numbers, not the UK ones)

| Plug | Ways | Joins | Place |
|---|---|---|---|
| C101 | 14 | Engine, dash | Under the dash at the engine computer |
| C102 | 1 | Engine, engine bay | By the battery |
| C201 to C204 | 3, 4, 16, 20 | Engine bay, dash | Stacked beside the cabin fuse box |
| C206, C207 | 5, 20 | Floor, dash | Same stack |
| C301 | 4 | Right front crash sensor cord, dash | Passenger's end of the dash |
| C302 | 4 | Steering torque sensor cord, steering cord | On the rack |
| C403, C404 | 2, 6 | Heater cord, dash | On the heater box, blower side |
| C501 (23) and fuse box plug (8) | | Driver's door, dash | By the cabin fuse box |
| C551 | 12 | Passenger's door, dash | Passenger's end of the dash |
| C601, C651 | 10 | Rear doors, floor | Centre pillars, level with the sleeve |
| C801 | 10 | Tailgate, floor | Boot corner on the driver's side |

The picture of the right floor branch (G05456560) has numbers 1 and 10 swapped against its table: by the left branch, 1 is the rear door plug and 10 the wheel sensor.

### Relays and control units (American car)

| Item | Place | For our car |
|---|---|---|
| Headlamp, compressor, condenser fan, horn and radiator fan relays | Under-bonnet box, same slots as we have | Confirmed order |
| Lock, two unlock, tail lamp, ignition coil, engine main 1 and 2 relays | Column of relays down one side of the cabin box | Box shape differs from the UK drawing |
| Starter cut, window, blower relays | Middle of the cabin box | as above |
| Rear screen, front fog and throttle relays | Small extra box clipped to the cabin box | Not proven |
| Steering control unit | On the bulkhead by the column, three M6 nuts, 9.8 Nm, plugs on its outer side | Side mirrored, estimated |
| Immobiliser unit | Round the ignition lock | Same |
| Imoes unit | Just above the steering control unit | UK page puts ours behind the centre vents |
| Key receiver | Side panel beside the cabin box | Same as the UK page |
| Flasher, door lock logic | Inside the instrument cluster | Likely the same |
| Window control unit | Inside the driver's window switch | Likely the same |

### Doors and roof

Front doors (G05456563, 64): sleeve between the hinges, one branch down to the speaker, one up to the mirror, then along above the armrest past the motor and switches and down to the lock. Rear doors (G05456565, 66): plug in the centre pillar, sleeve, **down behind the speaker**, up to the motor and switch, then to the lock. Roof (G05456562): from the top of the cabin fuse box up the windscreen pillar on that side to the lamp. On our car the box is on the right, so the right pillar is the likely one.

Not found in it: inertia switch (the American car has none), rear fog lamp, side repeaters, headlamp level motors.

### What the 3D model draws since 2027-01-01

- Compressor lead: on the engine bay harness, past the right end of the radiator. Honda's right-hand drive drawing shows the lead but does not name its plug; the American one does.
- Side crash sensors: on the sill's inner wall at the foot of the centre pillar. Source: Honda's SRS Component Location Index for right-hand drive (SAA2EK4H464), which draws the plug to the front on the right and to the rear on the left, and the UK floor drawings.
- New runs: cabin to engine bay (grommet place estimated), front wiper motor, washer pumps, horn, G202, G301, four door switches, dash harness (right to left, plug at the left door, plug at the radio).
- Left as they were, estimated: the console plug and the start of the fuel pump lead. Only the American manual names them.
- Not drawn: earth points G401, G402, G451 and the other dash branches. No source of ours shows their side on a right-hand drive car.
