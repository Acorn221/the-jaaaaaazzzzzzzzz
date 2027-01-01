# Part numbers still missing

Car: UK Honda Jazz GD, 2008, facelift, 1.4 i-DSI SE, engine L13A5, 5-speed manual, right-hand drive, rear discs, ABS, air conditioning.
Written on 31 December 2026. The gearbox is left to its own agent (108 cards).

260 certain rows, 42 probable rows. No test was run on them; numbers were compared by script with the UK list and with the numbers already entered.

How sure:

- **Certain:** the number is in the UK list for this exact car, or a UK seller's page names this engine or, for a part that does not depend on the engine, this year and side.
- **Probable:** the source names a near relative (other year, engine, area), gives several numbers, or the number is exact but the card is matched by name only. Do not enter these as Honda's number for this car.

## 1. Certain rows, ready to paste

Add the rows to a card that exists already; make the card's block if it does not. `coolantSensor`, `mirrors`, `acCondenser`, `acHigh`, `acLow`, `acPipes`, `acSwitch`, `bonnetCable` had no numbers before.

Quantity is filled only where the US list says 1 for the same number. Other counts are left out, because the US car has another engine and other lamps.

### 1a. From the UK list (256 rows)

Source of every row: `research/parts_uk.csv`, the list for a 2008 Jazz 1.4 SE, 5-speed manual, right-hand drive, rear discs. Line numbers are in section 5.

```
@loom
Dashboard loom | 32117SAAE54
Floor loom, one version | 32107SAAE24 | | The list has two versions and does not say which car takes which
Floor loom, other version | 32107SAAE25
Engine bay loom, with battery cable | 32200SAAE14
Interior lead | 32156SAA901
Tailgate lead | 32109SAAE52
Driver's door loom | 32751SAAE01
Passenger's door loom | 32752SAAE51
Rear door loom | 32753SAAE10
Earth cable, transmission | 32601SEL920 | 1
Earth cable, second | 32610SAA010
@coils
Noise condenser | 30510SAAJ01 | 1
@intake
PCV valve | 17130PWA003
Grommet for the PCV valve | 11855P72000
PCV hose A | 17131PWA000
PCV hose B | 17133PWAG00
Breather pipe | 17135PWEG10
Breather hose | 17153PWEG00
Stay A | 17132PWA000
Stay B | 17134PWA000
EGR plate | 17145PWA000
Gasket for the EGR plate | 17146PWA004 | 1
@throttle
Water hose, in | 19506PWEG00
Water hose, out | 19507PWEE00
@purgeValve
Hose A | 36165PWEG00
Hose B | 36167PWEG00
Hose C | 36168PWEG00
Joint | 36166PAAA01
@injectors
Cover for the pulsation damper | 16682PWA003 | 1
Insulator for the fuel pipe | 16638PH7000
@rocker
Rocker arm spring | 14645PWA000
@valveIn,valveEx
Valve spring seat | 14775P08000
@compressor
Safety valve | 38801PCA006
Thermal protector set | 38908PWA016
Shim set | 38912P06006
@belt
Collar for the idler pulley | 38944PWA000 | 1
Second collar for the idler pulley | 38945PHM000 | 1
Bearing cover | 38947PWA000 | 1
@radiator
Condenser cover | 74149SAAJ00
Bracket, right upper, condenser | 80115SAA020 | 1
Bracket, left upper, condenser | 80116SAA020 | 1
Upper condenser seal | 80117SAA000 | 1
Upper condenser mount | 80107SCC003
Condenser mount | 80175SAA003
Upper radiator bracket | 74171SAAJ00
@hvAcPipes
Suction hose | 80311SAA003
Discharge hose | 80315SAA013
Suction pipe | 80321SAAE01
Receiver pipe A | 80341SAA023
Receiver pipe B | 80342SAAE03
Pressure switch | 80440S3N003 | 1
Cap for the high-pressure valve | 80865SN7003
Cap for the low-pressure valve | 80866SAA003
@brakePipes
Pipe C | 46330SAA010
Pipe D | 46340SAA010
Pipe E, right | 46331SAAJ51
Pipe E, left | 46361SAAJ51
Pipe U | 46374SAA952
Pipe V | 46375SAA952
Pipe W | 46376SAA953
Pipe X | 46377SAAE52
@brakeFluid
Filter in the reservoir | 46666S2K003 | 1
Diaphragm under the cap | 46669S5A003 | 1
@tank
Fuel strainer | 16010SAA000
Fuel pressure regulator | 16015SAA000
Fuel filter in the pump unit | 17516SAA000
Cover in the floor over the pump | 74660SAAJ01
Filler pipe A | 17660SAAG02
Filler pipe B | 17650SAA033
@fuelFlap
Opening motor | 74700SAAJ01
@ecu
Bracket A | 37821PWEE02
Bracket B | 37822PWEE00
@fuseBoxCabin
Fuse puller | 38235SX8003 | 1
Fuel pump relay | 39794SDA004 | 1
Engine control relay | 39794SDA902 | 1
Remote locking receiver | 38385S9AG21 | | | 38385SAAG01
@fuseBox
Electrical load detector | 38255S5A003 | 1
Fuse, 40 A block | 38212SM4003
Fuse, 50 A block | 38213SM4003 | 1
@steering
Upper cover of the column | 77350SAAG02ZB
Lower cover of the column | 77360SAAG02ZB
Lights and indicator switch | 35255SAAG02
Wiper switch | 35256SAAG01 | 1
Body for the switches | 35251SCCJ11 | 1
Ignition switch | 35130SAAJ51 | 1
Steering lock | 35100SAAE01
Lock and key set | 06350SAAE80
Key with immobiliser | 35111SAH305 | | The key has to be paired with the car
Remote key | 35113SAA307 | | The key has to be paired with the car
Battery for the remote key | 72148S0A000HE | | | 72148S0A000
Cover in the wheel | 78518SAAJ62ZA
Cap for the cover | 78512SAAJ61ZA
Damper in the wheel | 78520SAAJ61
Lid, right | 78570SAAJ61ZA
Immobiliser unit | 39730S2AG01 | | A new unit has to be paired with the car
@cluster
Hood over the instruments | 77200SAA003ZA
Panel round the instruments | 77210SAA003ZF
Lower surround | 77215SAA003ZA
Visor of the instrument panel | 78155SAA601
@dash
Hazard light switch | 35510SAA003
Headlamp height switch | 35820SAAG21ZA
Mirror switch | 35190S9AJ11ZA
Centre lower cover | 77290SAA000ZC
End lid, right | 77211SAA000ZA | 1
End lid, left | 77216SAA000ZA | 1
Driver's side tray | 77590SAA000ZA
Trim for the driver's tray | 77593SAA000ZA
Passenger's side tray | 77595SAA003ZA
Lid for the passenger's tray | 77596SAA003ZA
Steering support beam | 61310SAAE03ZZ
Fuel cut-off (inertia) switch | 35910S04G01
@glovebox
Pen holder | 77512SAA003ZA
@console
Ashtray | 77700S2H003ZC
Cap | 83402SAA003ZA
Knob of the cigarette lighter | 39610SAA003 | | The list calls it only a knob
@mapLamp
Bulb | 04110SWA305 | 1 | Listed once for all lamps in this view | 34253671003
@doorTrim
Front window seal, right | 72335SAA003 | 1
Front window seal, left | 72375SAA003 | 1
Rear window seal, right | 72835SAA003 | 1
Rear window seal, left | 72875SAA003 | 1
Panel round the driver's switches | 83543SAAE31ZB
Panel round the front passenger's switch | 83593SAAJ01ZE
Panel round the right rear switch | 83743SAAJ01ZD
Panel round the left rear switch | 83793SAAJ01ZD
Grip base, driver's door | 83541SAAJ01ZA | 1
Grip cover, driver's door | 83542SAAG01ZA
Grip base, front passenger's door | 83591SAAJ01ZA | 1
Grip cover, front passenger's door | 83592SAAG01ZA
Grip base, right rear | 83741SAAJ01ZA | 1
Grip cover, right rear | 83742SAAJ01ZA | 1
Grip base, left rear | 83791SAAJ01ZA | 1
Grip cover, left rear | 83792SAAJ01ZA | 1
Lock button | 72137SP0003ZA
@doorLatch
Lock motor, driver's door | 72115SAAE01
Lock motor, front passenger's door | 72155SAAE01
Lock motor, right rear | 72615SAAE01
Lock motor, left rear | 72655SAAE01
Key cylinder, driver's door | 72145SAAE02
Switch on the key cylinder | 72142SAAE01
Door switch for the interior lamp | 35400S6A003
Rod to the inside handle, driver's door | 72131SAAG01 | 1
Rod to the inside handle, front passenger's door | 72171SAAG01 | 1
Rod to the inside handle, right rear | 72631SAAG01 | 1
Rod to the inside handle, left rear | 72671SAAG01 | 1
@doorFR
Outer skin | 67111SAA315ZZ | 1
Glass channel seal | 72235SAA023 | 1
Lower guide for the glass | 72231SAAE01
Seal over the hole in the door | 72321SAA000
@doorFL
Outer skin | 67151SAA315ZZ | 1
Glass channel seal | 72275SAA023 | 1
Guide for the glass | 72271SAA003 | 1
Seal over the hole in the door | 72361SAA000
@doorRR
Outer skin | 67611SAA305ZZ | 1
Glass channel seal | 72735SAA013 | 1
Rear guide for the glass | 72731SAAJ01 | 1
Seal over the hole in the door | 72821SAA010
Trim in the corner of the window | 72940SAA003ZA | 1
@doorRL
Outer skin | 67651SAA305ZZ | 1
Glass channel seal | 72775SAA013 | 1
Rear guide for the glass | 72771SAAJ01 | 1
Seal over the hole in the door | 72861SAA010
Trim in the corner of the window | 72980SAA003ZA | 1
@tailgate
H badge | 75701SAA003 | 1
Number plate trim | 74890SAA013* | | Two letters for the paint colour follow
Lock motor | 74896SAAE01 | 1
Opener cable | 74830SAA003 | 1
Protector cover | 74803SAAE01
Rear wiper cap | 76711SAA004 | 1
Cover for the rear wiper arm | 76721SAA004 | 1
Rear washer jet | 76850SAA004
Rear wiper rubber | 76632S2K004 | 1 | | 76622S7SJ01
High brake light | 34302SAAG03 | 1
Cover for the high brake light | 34271SAAG01 | 1
Rubber stop | 74828SX0000
@tailLamps
Gasket | 33502SAA003
Bulb, 12 V 21 W | 33303S30003 | | The list gives it at three places in the lamps and does not say which | 33303S2R901
Bulb holder (W4) | 33513SAA003
Bulb holder (S2) | 33515SAA003 | 1
Bulb holder (S2), other version | 33515SAAG01
Bulb holder (S3) | 33514SAA003
@plateLamps
Housing | 34102S60003
Gasket | 34103S60003
@headlamps
Bulb holder, two-pin | 34303SX0003 | | The list does not say for which bulb
@frontBumper
Upper beam, right | 71140SAA000
Upper beam, left | 71190SAA000
Side spacer, right | 71193SAA003
Side spacer, left | 71198SAA003
@rearBumper
Beam behind the bumper | 71550SAAG00ZZ
Side spacer, right | 71593SAA013 | 1
Side spacer, left | 71598SAA013 | 1
@cowlCover
Splash deflector | 74221SAA000
Drain valve | 74231SAA000 | 1
@washerBottle
Windscreen washer jet | 76810SAAE01
Rear washer hose | 76825SAA004
@seats
Backrest frame, right (driver's seat) | 81126SAAQ32
Backrest frame, left (passenger's seat) | 81526SAAQ32
Backrest cover with padding, right | 81122SAAE32ZA
Backrest cover with padding, left | 81522SAAG32ZA
Cushion cover with padding, right | 81132SAAE22ZA
Cushion cover with padding, left | 81532SAAG02ZA
Height handle, driver's seat | 81221S3NJ11ZF
Recliner knob, right | 81231S5A013ZC
Recliner knob, left | 81631S5A013ZC | 1
Recliner cover, right | 81238S5AJ11ZB
Recliner cover, left | 81638S5AJ01ZC
Centre cover, right | 81115SAAJ11ZA
Centre cover, left | 81515SAAJ01ZA | 1
Headrest guide with lock | 81144S0AJ01ZF | 1
Headrest guide without lock | 81143SM4J01ZA | 1
@magic
Backrest frame, right | 82126SAAG02
Backrest frame, left | 82526SAAG02
Cushion frame, right | 82136SAA013 | 1
Cushion frame, left | 82536SLNA01 | 1
Backrest cover with padding, right | 82122SAAR01ZA
Backrest cover with padding, left | 82522SAAR01ZA
Cushion cover with padding, right | 82132SAAR01ZA
Cushion cover with padding, left | 82532SAAR01ZA
Leg under the cushion, right | 82171SAA003 | 1
Leg under the cushion, left | 82571SAA003 | 1
Cable, right | 82173SAAJ02 | 1
Cable, left | 82573SAAJ02 | 1
Lock cover | 82222SAA003ZA | 1
@body
Outer panel, right rear | 04636SAAZ10ZZ | | | 04636SAAZ20ZZ
Outer panel, left rear | 04646SAAZ10ZZ
Outer panel, right front | 04635SAA910ZZ
Outer panel, left front | 04645SAAJ00ZZ
Side sill panel, right | 04631SAAJ01ZZ
Side sill panel, left | 04641SAAJ01ZZ
Rear air outlet | 75450SAA013
@innerFender
Closing piece behind the wing, right | 74105SAA000 | 1
Closing piece behind the wing, left | 74155SAA000 | 1
@airbox
Air intake silencer | 74156SAA003 | 1
@rack
Heat guard | 53692SEL003
Rack guide spring | 53413S50003
@rearBeam
Rubber at the anti-roll bar | 52315SAA000
@servo
Master cylinder primary piston | 46120S04J71
Master cylinder secondary piston | 46122S04J12
@brakeF
Caliper piston, front | 45216S5A003
@brakeR
Caliper piston, rear | 43215SH3931
@strut
Upper spring seat, second part | 51402SAAE01 | | The list shortens the name to "SEAT, FR. SPRING UPPER CL"
Upper spring seat | 51688SCC004
Cap on top | 51608SAA003
Rebound stop | 51925SAA005
@wiperMotor
Wiper linkage A | 76520SLA004 | 1 | | 76520SAA004
@wipers
Rubber, first blade | Y766AS6M003 | | | 76622SAAE01
Rubber, second blade | Y766BSAAE01 | | | 76632SAAE01
@acSwitch
Pressure switch | 80440S3N003 | 1
@acLow
Cap | 80866SAA003
@acHigh
Cap | 80865SN7003
@acCondenser
Condenser | 80110SAA013 | 1
@acPipes
Suction hose | 80311SAA003
Discharge hose | 80315SAA013
Suction pipe | 80321SAAE01
Receiver pipe A | 80341SAA023
Receiver pipe B | 80342SAAE03
@bonnetCable
Cable | 74130SAAE02
```

Two rows need a choice: the list has two floor looms (32107SAAE24 and 32107SAAE25) and two S2 bulb holders (33515SAA003 and 33515SAAG01), and does not say which car or place takes which.

### 1b. From sellers (4 rows)

The two lamp rows have no mark, because `s` stands for a page that names engine L13A5. They need a mark of their own or the note as it is.

**The thermostat row replaces the present one**, 19301PWA305.

```
@coolantSensor
Coolant temperature sensor | 37870PLC004 | | From a UK parts seller's page for this engine, not from Honda's list | | s
@thermostat
Thermostat | 19301PZA305 | 1 | From a UK parts seller's page for this engine, not from Honda's list | 19301PWA305 | s
@mirrors
Indicator lamp, right (driver's side) | 34300SAA013 | | From a UK Honda dealer's listing for the Jazz of 2005 to 2008, not from Honda's list | 34300SAA003
Indicator lamp, left (passenger's side) | 34350SAA013 | | From a UK Honda dealer's listing for the Jazz of 2005 to 2008, not from Honda's list | 34350SAA003
```

| Number | Source | What it says about year and engine | Level |
|---|---|---|---|
| 37870PLC004 | winparts.co.uk p1059027 | Jazz II (GD, GE3, GE2) 03.2002 to 10.2008, 1.4 iDSI, 1339 cc, L13A6 and L13A5. Also lists 37870PNA003 and 37870RAAA01 | certain |
| 19301PZA305 | autopartsprime.com page of 19301PWA305 ("Replaced By"); winparts.co.uk p320228 | winparts lists both numbers for the Jazz II 03.2002 to 10.2008, 1.4 iDSI, L13A6 and L13A5 | certain |
| 34300SAA013 | hondadirectparts.co.uk, read in a search index only | Jazz 2005 to 2008, right side. Engine not named; the lamp does not depend on it | certain by year and side |
| 34350SAA013 | hondadirectparts.co.uk, read in a search index only | Jazz 2005 to 2008, left side. Engine not named; the lamp does not depend on it | certain by year and side |

## 2. Probable rows

Not in paste format on purpose. "UK:n" is a line of `research/parts_uk.csv`. megazip pages were read in a search index, not opened.

| Card | Part | Number | Source, year and engine | Why not certain |
|---|---|---|---|---|
| frUpperRail | Member, right | 60614SAA300ZZ | UK:314, exact car, view front bulkhead/dashboard | Number exact; that it is this card is read from its name (US list adds "UPPER") |
| frUpperRail | Member, left | 60714SAAJ00ZZ | UK:320, exact car | As above |
| frLampPanel | Panel set, right | 04601SAAG40ZZ | UK:302, exact car | Number exact; card matched by name (US list calls it "Stay Set, FR. Bulkhead Side") |
| frLampPanel | Panel set, left | 04611SAAG40ZZ | UK:306, exact car | As above |
| frAPillar | Outer reinforcement, right | 63120SAAE00ZZ | UK:1408, exact car | Number exact; card matched by name (US list adds "UPPER") |
| frAPillar | Outer reinforcement, left | 63520SAA300ZZ | UK:1414, exact car | As above |
| frQuarterIn | Inner panel, right | 64300SAAG13ZZ | UK:1294, exact car; older 64300SAAG03ZZ | Number exact; card matched by name ("panel, right rear inside") |
| frQuarterIn | Inner panel, left | 64700SAAE01ZZ | UK:1302, exact car | As above |
| frGauge | Outrigger set, right | 04600SAAE02ZZ | UK:301, exact car | Number exact; card matched by name only |
| frGauge | Outrigger set, left | 04605SAAE02ZZ | UK:305, exact car | As above |
| bootTrim | Boot lamp lens | 34261S5A003 | UK:137, exact car, view interior light | Number exact; that this lens is the boot lamp is not said in the list |
| bootTrim | Boot lamp bulb, 12 V 5 W | 34901S6DG01HE | UK:138, exact car; older 34295SJ8003 | As above |
| starter | Starter motor | 31200PWAG01 | winparts.co.uk p581306: Jazz II 03.2002 to 10.2008, 1339 cc, engines L13A6 and L13A5 | Same page also lists 31200PWAG51, 31200PWA003 and 31200PWC901 |
| starter | Starter motor, other number | 31200PWAG51 | Same page, same years and engines | The Denso page (p1122849, same engines) lists 31200PWAG52 and 31200RSHE01. Read the number on the old starter |
| pulley | Crankshaft pulley | 13810PWA013 | winparts.co.uk p1496089 and p1416517: Jazz II 2002 to 2008, 1339 cc, engine L13A1. Older number 13810PWA003 | Engine L13A5 not named |
| crank | Crankshaft | 13310PWA000 | mymotorlist.com L13A page: 8-valve L13A1, Jazz GD 2002 to 2008; globalparts.co.uk: "City Civic Jazz", no year | L13A5 not named. A City of 2005 has another crankshaft (13310RECY00) |
| rod | Connecting rod | 13210PWA000 | mymotorlist.com as above; megazip: City GD6 2005, engine L13A | L13A5 not named |
| rod | Connecting rod bolt | 13204PWA003 | mymotorlist.com as above; US list 2008 Fit 1.5, 8 on the car | Not from a Jazz 1.4 list |
| piston | Piston set | 13010PWAG01 | mymotorlist.com as above. First oversize 13020PWAG01 | L13A5 not named |
| piston | Ring set | 13011RMX004 | hondapartsnow.com: replaces 13011PWAG01, 13011PWA004, 13011PZAA01; page names only the Civic 2003 to 2011. Old number for the Jazz GD from mymotorlist.com | Two steps, L13A5 not named |
| piston | Piston pin | 13111PWA000 | US list 2008 Fit 1.5, 4 on the car | US number, other engine size |
| mirrors | Cap, right | 76205SAAJ52* | hondadirectparts.co.uk (search index): Jazz 2002 to 2008 | Trim not named; colour letters needed |
| mirrors | Cap, left | 76255SAAJ52* | hondadirectparts.co.uk (search index): Jazz 2005 to 2008 | Trim not named; colour letters needed |
| mirrors | Glass, right, heated | 76203SAAG41 | megazip: Jazz GE2 1.2 of 2008, area KG (not UK) | Other engine and area |
| mirrors | Glass, left | 76253SAAE41 | megazip: same page | Other engine and area |
| mirrors | Motor, right | 76210SAAJ11 | megazip: same page | Other engine and area |
| mirrors | Motor, left | 76260SAAJ11 | megazip: same page | Other engine and area |
| mirrors | Complete, left | 76250SAAE63* | hondadirectparts.co.uk (search index): Jazz 2002 to 2008 | 76250SAAE62 and E64 exist too; which one the UK SE has is not said |
| centreMirror | Holder | 76403SAA000 | megazip: Jazz GE2 of 2007 and 2008; also US list 2008 | Neither is the UK 1.4 |
| wheel | Wheel nut | 90304SC2000 | hondadirectparts.co.uk (search index): Jazz 1.4 S 2002 to 2008 | S, not SE; US list has 90304SA5013 chromed |
| spareWheel | Spare wheel, 14 x 4T | 42700SAAG41 | megazip: Jazz GE2 of 2006 from VIN ending 63202670; before that 42700SAAG51 | 1.2 engine, German-area page |
| toolKit | Tool set | 89000SAA000 | megazip: Jazz GD1 1.4 LS of 2004 (L13A, CVT); same in US list 2008 | 2004 car |
| toolKit | Tool bag | 84702ST5000 | As above | As above |
| toolKit | Wheel wrench | 89211S05003 | As above | As above |
| toolKit | Jack | 89310S5A013 | As above | As above |
| toolKit | Jack handle | 89320S2G003 | As above | As above |
| rearSillTrim | Right (driver's side) | 84211SAA003ZA | megazip: Jazz GD1 2004, GE3 2005, GD1 1.4 ES 2006 (area KG, L13A) | 2008 and UK not named |
| rearSillTrim | Left (passenger's side) | 84261SAA003ZA | As above | As above |
| gateTrim | Lower trim | 84440SAA003ZA | megazip: Jazz GD3 1.5 of 2008; US list 2008; hondapartsnow.com: Fit 2007 to 2008 | Other engine size |
| gateTrim | Pull handle | 84441SAET00ZA | hondadirectparts.co.uk (search index): Jazz 2007 to 2008 | Trim and engine not named |
| cabinTrim | Kick trim, right | 83111SAAG02ZA | US list 2008 (left-hand drive) | Right-hand drive cars may differ |
| cabinTrim | Kick trim, left | 83161SAAG02ZA | US list 2008 (left-hand drive) | As above |

## 3. Cards sorted

**(a) Not a single part, or no number of its own**

- `frWelds`: spot welds, not a part.
- `frWellJoint`: a welded flange, part of the rear floor.
- `impactBeam`: no number in the UK list; it seems to come only with the door shell.
- `hvMatrixCover`, `hvEvapDuct`, `hvFlaps`, `hvLinkage`: the UK list has only the whole heater unit, 79106SAA013 (`research/cabin_air_parts.csv`).
- `hvSeal`: only in the US list, not in the UK one.
- `absPlug`, `brakePipeNuts`: places on other parts. `bayRibbed`: not yet known what it is.

**(b) In the UK list under another name**

- Certain, in section 1: `acCondenser`, `acHigh`, `acLow`, `acPipes`, `acSwitch`, `bonnetCable`.
- Probable, in section 2: `frUpperRail`, `frLampPanel`, `frAPillar`, `frQuarterIn`, `frGauge`, `bootTrim` (lamp).
- Numbers that fit no card for certain: crossmember, middle floor 65700SAAG00ZZ (UK:1317); crossmember, rear floor 65751SAA300ZZ (UK:1318); crossmember, front floor centre 74611SAA020 (UK:1320); hole plug 90851SA6000 (UK:1322). They may belong to `frTankFront`, `frTankRear`, `frSeatBack`, `frWellMember`, `frSeatMount` or `frPlugs`, but the list does not say.

**(c) Needs a source**

- Probable number in section 2: `starter`, `pulley`, `crank`, `rod`, `piston`, `centreMirror` (holder), `spareWheel`, `toolKit`, `rearSillTrim`, `gateTrim`, `cabinTrim` (kick trims).
- Nothing usable: see section 4.

## 4. What stays open

- **Engine:** main and big-end bearings (chosen by the size code stamped on the engine); which starter is fitted.
- **Cabin:** `radio` (39100SAAE310M1, E410 and G310 are sold for 2006 to 2008, trim not settled), `roofLining`, `sunvisors`, `grabHandles`, `bootFloor`, boot side linings, pillar trims, interior mirror itself.
- **Outside:** windscreen, rear and quarter glass, alloy wheel, mirror glass and motors for the UK 1.4, roof mouldings.
- **Body steel:** `frPlugs`, `frAPost`, `frRoofRail`, `frQuarter`, `frHeader`, `frBowB`, `frBows`, `frRearHeader`, `frGate`, `frTankFront`, `frTankRear`, `frHeel`, `frRailEnd`, `frWheelFront`, `frSeatMount`, `frSeatBack`, `frWellMember`, `frDamper`. Some may only be sold inside a larger panel.

The UK list at hand has no pages for crankshaft and pistons, starter, water pump, mirrors, fixed glass, roof lining, boot lining, wheels, tools and radio. A Honda dealer can read those pages from the VIN; that would settle nearly all of this.

**Sources that did not work:** hondaspareparts.co.uk stopped at a bot check, so nothing from it is used. partsouq, amayama, 7zap, nengun and others refused. hondadirectparts.co.uk refused one of the two fetch tools; its sitemaps and two pages were then fetched with the other before stopping. Its numbers here come only from a search index.

## 5. Line of each UK-list row

| Card | Number | Line | View | Name in the list |
|---|---|---|---|---|
| loom | 32117SAAE54 | UK:1972 | WIRE HARNESS (RH) | HARNESS, INSTRUMENT WIRE |
| loom | 32107SAAE24 | UK:1969 | WIRE HARNESS (RH) | HARNESS, FLOOR WIRE (INCLUDE WASHER TUBE) |
| loom | 32107SAAE25 | UK:1970 | WIRE HARNESS (RH) | HARNESS, FLOOR WIRE (INCLUDE WASHER TUBE) |
| loom | 32200SAAE14 | UK:1974 | WIRE HARNESS (RH) | HARNESS, ENGINE ROOM WIRE (INCLUDE CABLE) |
| loom | 32156SAA901 | UK:1973 | WIRE HARNESS (RH) | CORD, INTERIOR |
| loom | 32109SAAE52 | UK:1971 | WIRE HARNESS (RH) | CORD, TAILGATE |
| loom | 32751SAAE01 | UK:1975 | WIRE HARNESS (RH) | HARNESS, DRIVER DOOR WIRE |
| loom | 32752SAAE51 | UK:1976 | WIRE HARNESS (RH) | HARNESS, PASSENGER DOOR WIRE |
| loom | 32753SAAE10 | UK:1977 | WIRE HARNESS (RH) | HARNESS, RR. DOOR WIRE |
| loom | 32601SEL920 | UK:2032 | ENGINE WIRE HARNESS (RH) | CABLE ASSY., MISSION EART |
| loom | 32610SAA010 | UK:2033 | ENGINE WIRE HARNESS (RH) | CABLE, SUB EARTH |
| coils | 30510SAAJ01 | UK:1968 | WIRE HARNESS (RH) | CONDENSER & RESISTOR COMP |
| intake | 17130PWA003 | UK:1783 | BREATHER PIPE | VALVE ASSY., PCV |
| intake | 11855P72000 | UK:1782 | BREATHER PIPE | GROMMET, PCV VALVE |
| intake | 17131PWA000 | UK:1784 | BREATHER PIPE | TUBE A, PCV |
| intake | 17133PWAG00 | UK:1785 | BREATHER PIPE | TUBE B, PCV |
| intake | 17135PWEG10 | UK:1786 | BREATHER PIPE | PIPE COMP., BREATHER |
| intake | 17153PWEG00 | UK:1787 | BREATHER PIPE | TUBE, BREATHER |
| intake | 17132PWA000 | UK:1800 | INTAKE MANIFOLD (2) | STAY COMP. A, INTAKE MANI |
| intake | 17134PWA000 | UK:1801 | INTAKE MANIFOLD (2) | STAY ASSY. B, INTAKE MANI |
| intake | 17145PWA000 | UK:1802 | INTAKE MANIFOLD (2) | PLATE, EGR |
| intake | 17146PWA004 | UK:1803 | INTAKE MANIFOLD (2) | GASKET, EGR PLATE |
| throttle | 19506PWEG00 | UK:1919 | WATER HOSE (2) | HOSE, THROTTLE BODY IN. |
| throttle | 19507PWEE00 | UK:1920 | WATER HOSE (2) | HOSE, THROTTLE BODY OUTLET |
| purgeValve | 36165PWEG00 | UK:2015 | THROTTLE BODY (2) | TUBE A, PURGE |
| purgeValve | 36167PWEG00 | UK:2017 | THROTTLE BODY (2) | TUBE B, PURGE |
| purgeValve | 36168PWEG00 | UK:2018 | THROTTLE BODY (2) | TUBE C, PURGE |
| purgeValve | 36166PAAA01 | UK:2016 | THROTTLE BODY (2) | JOINT, PURGE |
| injectors | 16682PWA003 | UK:1797 | INTAKE MANIFOLD (2) | COVER, PULSATION DAMPER |
| injectors | 16638PH7000 | UK:1796 | INTAKE MANIFOLD (2) | INSULATOR, FUEL PIPE |
| rocker | 14645PWA000 | UK:1034 | VALVE/ROCKER ARM | SPRING, ROCKER ARM |
| valveIn,valveEx | 14775P08000 | UK:1043 | VALVE/ROCKER ARM | SEAT, VALVE SPRING |
| compressor | 38801PCA006 | UK:953 | AIR CONDITIONER (COMPRESSOR) (KEIHIN) | VALVE SUB ASSY., SAFETY |
| compressor | 38908PWA016 | UK:956 | AIR CONDITIONER (COMPRESSOR) (KEIHIN) | PROTECTOR SET, THERMAL |
| compressor | 38912P06006 | UK:957 | AIR CONDITIONER (COMPRESSOR) (KEIHIN) | SHIM SET |
| belt | 38944PWA000 | UK:963 | AIR CONDITIONER (COMPRESSOR) (KEIHIN) | COLLAR, IDLE PULLEY |
| belt | 38945PHM000 | UK:964 | AIR CONDITIONER (COMPRESSOR) (KEIHIN) | COLLAR, IDLE PULLEY (B) |
| belt | 38947PWA000 | UK:968 | AIR CONDITIONER (COMPRESSOR) (KEIHIN) | COVER, BEARING |
| radiator | 74149SAAJ00 | UK:508 | AIR CONDITIONER (CONDENSER) | COVER, CONDENSER |
| radiator | 80115SAA020 | UK:512 | AIR CONDITIONER (CONDENSER) | BRACKET, R. UPPER CONDENS |
| radiator | 80116SAA020 | UK:513 | AIR CONDITIONER (CONDENSER) | BRACKET, L. UPPER CONDENS |
| radiator | 80117SAA000 | UK:514 | AIR CONDITIONER (CONDENSER) | SEAL, CONDENSER UPPER |
| radiator | 80107SCC003 | UK:510 | AIR CONDITIONER (CONDENSER) | MOUNT, CONDENSER UPPER |
| radiator | 80175SAA003 | UK:515 | AIR CONDITIONER (CONDENSER) | MOUNT, CONDENSER |
| radiator | 74171SAAJ00 | UK:553 | RADIATOR HOSE/RESERVE TAN K | BRACKET, RADIATOR UPPER |
| hvAcPipes | 80311SAA003 | UK:1170 | AIR CONDITIONER (HOSES/PIPES)(RH) | HOSE COMP., SUCTION |
| hvAcPipes | 80315SAA013 | UK:1171 | AIR CONDITIONER (HOSES/PIPES)(RH) | HOSE COMP., DISCHARGE |
| hvAcPipes | 80321SAAE01 | UK:1172 | AIR CONDITIONER (HOSES/PIPES)(RH) | PIPE COMP., SUCTION |
| hvAcPipes | 80341SAA023 | UK:1173 | AIR CONDITIONER (HOSES/PIPES)(RH) | PIPE COMP. A, RECEIVER |
| hvAcPipes | 80342SAAE03 | UK:1174 | AIR CONDITIONER (HOSES/PIPES)(RH) | PIPE COMP. B, RECEIVER |
| hvAcPipes | 80440S3N003 | UK:1180 | AIR CONDITIONER (HOSES/PIPES)(RH) | SWITCH ASSY., PRESSURE (D |
| hvAcPipes | 80865SN7003 | UK:1181 | AIR CONDITIONER (HOSES/PIPES)(RH) | CAP H, VALVE |
| hvAcPipes | 80866SAA003 | UK:1182 | AIR CONDITIONER (HOSES/PIPES)(RH) | CAP L, VALVE |
| brakePipes | 46330SAA010 | UK:1212 | BRAKE LINES (ABS) (RH) (DISK) | PIPE COMP. C, BRAKE |
| brakePipes | 46340SAA010 | UK:1214 | BRAKE LINES (ABS) (RH) (DISK) | PIPE COMP. D, BRAKE |
| brakePipes | 46331SAAJ51 | UK:1213 | BRAKE LINES (ABS) (RH) (DISK) | PIPE COMP. E, R. BRAKE |
| brakePipes | 46361SAAJ51 | UK:1215 | BRAKE LINES (ABS) (RH) (DISK) | PIPE COMP. E, L. BRAKE |
| brakePipes | 46374SAA952 | UK:1216 | BRAKE LINES (ABS) (RH) (DISK) | PIPE COMP. U, BRAKE |
| brakePipes | 46375SAA952 | UK:1217 | BRAKE LINES (ABS) (RH) (DISK) | PIPE COMP. V, BRAKE |
| brakePipes | 46376SAA953 | UK:1218 | BRAKE LINES (ABS) (RH) (DISK) | PIPE COMP. W, BRAKE |
| brakePipes | 46377SAAE52 | UK:1219 | BRAKE LINES (ABS) (RH) (DISK) | PIPE COMP. X, BRAKE |
| brakeFluid | 46666S2K003 | UK:1009 | BRAKE MASTER CYLINDER/ MASTER POWER (RH) | FILTER, BRAKE RESERVOIR |
| brakeFluid | 46669S5A003 | UK:1010 | BRAKE MASTER CYLINDER/ MASTER POWER (RH) | DIAPHRAGM |
| tank | 16010SAA000 | UK:90 | FUEL TANK | STRAINER SET, FUEL |
| tank | 16015SAA000 | UK:91 | FUEL TANK | REGULATOR ASSY. |
| tank | 17516SAA000 | UK:103 | FUEL TANK | FILTER COMP., FUEL PUMP |
| tank | 74660SAAJ01 | UK:122 | FUEL TANK | CAP ASSY., FLOOR MAINTENA |
| tank | 17660SAAG02 | UK:118 | FUEL TANK | PIPE COMP. A, FUEL FILLER |
| tank | 17650SAA033 | UK:108 | FUEL TANK | PIPE COMP. B, FUEL FILLER |
| fuelFlap | 74700SAAJ01 | UK:1442 | OUTER PANELS/REAR PANEL | ACTUATOR ASSY., FUEL LID |
| ecu | 37821PWEE02 | UK:1825 | CONTROL UNIT (CABIN) (RH) | BRACKET COMP. A, ENGINE CONTROL MODULE |
| ecu | 37822PWEE00 | UK:1826 | CONTROL UNIT (CABIN) (RH) | BRACKET COMP. B, ENGINE CONTROL MODULE |
| fuseBoxCabin | 38235SX8003 | UK:1828 | CONTROL UNIT (CABIN) (RH) | PULLER, MINI FUSE (TAIHEI |
| fuseBoxCabin | 39794SDA004 | UK:1834 | CONTROL UNIT (CABIN) (RH) | RELAY ASSY., FUEL PUMP (D |
| fuseBoxCabin | 39794SDA902 | UK:1836 | CONTROL UNIT (CABIN) (RH) | RELAY ASSY., ENGINE CONTR |
| fuseBoxCabin | 38385S9AG21 (older 38385SAAG01) | UK:1829 | CONTROL UNIT (CABIN) (RH) | RECEIVER UNIT, KEYLESS EN |
| fuseBox | 38255S5A003 | UK:1684 | CONTROL UNIT(ENGINE ROOM) (RH) | DETECTOR UNIT, ELECTRONIC |
| fuseBox | 38212SM4003 | UK:1677 | CONTROL UNIT(ENGINE ROOM) (RH) | FUSE, BLOCK (40A) |
| fuseBox | 38213SM4003 | UK:1678 | CONTROL UNIT(ENGINE ROOM) (RH) | FUSE, BLOCK (50A) |
| steering | 77350SAAG02ZB | UK:790 | INSTRUMENT PANEL GARNISH (DRIVER SIDE) (RH) | COVER, COLUMN UPPER *NH59 |
| steering | 77360SAAG02ZB | UK:791 | INSTRUMENT PANEL GARNISH (DRIVER SIDE) (RH) | COVER ASSY., COLUMN LOWER |
| steering | 35255SAAG02 | UK:1252 | COMBINATION SWITCH (RH) | SWITCH ASSY., LIGHTING & |
| steering | 35256SAAG01 | UK:1253 | COMBINATION SWITCH (RH) | SWITCH ASSY., WIPER |
| steering | 35251SCCJ11 | UK:1251 | COMBINATION SWITCH (RH) | BODY COMP., SWITCH |
| steering | 35130SAAJ51 | UK:1250 | COMBINATION SWITCH (RH) | SWITCH COMP., STEERING |
| steering | 35100SAAE01 | UK:1241 | COMBINATION SWITCH (RH) | LOCK ASSY., STEERING |
| steering | 06350SAAE80 | UK:1240 | COMBINATION SWITCH (RH) | CYLINDER SET, KEY |
| steering | 35111SAH305 | UK:1245 | COMBINATION SWITCH (RH) | KEY COMP., IMMOBILIZER & |
| steering | 35113SAA307 | UK:1247 | COMBINATION SWITCH (RH) | KEY COMP., TRANSMITTER TO |
| steering | 72148S0A000HE (older 72148S0A000) | UK:1258 | COMBINATION SWITCH (RH) | BATTERY COMP (CR1 |
| steering | 78518SAAJ62ZA | UK:695 | STEERING WHEEL (SRS) (2) | COVER, BODY *NH167L * |
| steering | 78512SAAJ61ZA | UK:694 | STEERING WHEEL (SRS) (2) | CAP, BODY COVER *NH167L * |
| steering | 78520SAAJ61 | UK:696 | STEERING WHEEL (SRS) (2) | DAMPER COMP., STEERING |
| steering | 78570SAAJ61ZA | UK:698 | STEERING WHEEL (SRS) (2) | LID ASSY., STEERING R. *N |
| cluster | 77200SAA003ZA | UK:785 | INSTRUMENT PANEL GARNISH (DRIVER SIDE) (RH) | VISOR, METER UPPER *NH167L* |
| cluster | 77210SAA003ZF | UK:787 | INSTRUMENT PANEL GARNISH (DRIVER SIDE) (RH) | PANEL ASSY., METER *NH593L    1* |
| cluster | 77215SAA003ZA | UK:788 | INSTRUMENT PANEL GARNISH (DRIVER SIDE) (RH) | VISOR ASSY., METER LOWER *NH167L* |
| cluster | 78155SAA601 | UK:483 | METER COMPONENTS (NS) | VISOR ASSY., METER |
| dash | 35510SAA003 | UK:1473 | SWITCH (RH) | SWITCH ASSY., HAZARD |
| dash | 35820SAAG21ZA | UK:1474 | SWITCH (RH) | SWITCH ASSY., HEADLIGHT A |
| dash | 35190S9AJ11ZA | UK:1471 | SWITCH (RH) | SWITCH ASSY., REMOTE CONT |
| dash | 77290SAA000ZC | UK:149 | INSTRUMENT PANEL GARNISH (PASSENGER SIDE) (RH) | COVER ASSY., CENTER LOWER |
| dash | 77211SAA000ZA | UK:1155 | INSTRUMENT PANEL (RH) | LID, R. INSTRUMENT SIDE * |
| dash | 77216SAA000ZA | UK:1156 | INSTRUMENT PANEL (RH) | LID, L. INSTRUMENT SIDE * |
| dash | 77590SAA000ZA | UK:792 | INSTRUMENT PANEL GARNISH (DRIVER SIDE) (RH) | TRAY ASSY., INSTRUMENT DRIVER SIDE *NH167L* |
| dash | 77593SAA000ZA | UK:794 | INSTRUMENT PANEL GARNISH (DRIVER SIDE) (RH) | GARNISH, DRIVER TRAY *NH167L* |
| dash | 77595SAA003ZA | UK:158 | INSTRUMENT PANEL GARNISH (PASSENGER SIDE) (RH) | TRAY ASSY., INSTRUMENT PASSENGER *NH167L* |
| dash | 77596SAA003ZA | UK:159 | INSTRUMENT PANEL GARNISH (PASSENGER SIDE) (RH) | LID, PASSENGER TRAY *NH167L* |
| dash | 61310SAAE03ZZ | UK:1150 | INSTRUMENT PANEL (RH) | BEAM COMP., STEERING HANGER |
| glovebox | 77512SAA003ZA | UK:155 | INSTRUMENT PANEL GARNISH (PASSENGER SIDE) (RH) | HOLDER, PEN *NH1L * |
| console | 77700S2H003ZC | UK:1069 | CONSOLE | ASHTRAY ASSY. *NH167L * |
| console | 83402SAA003ZA | UK:1070 | CONSOLE | CAP, CONSOLE *NH167L* |
| console | 39610SAA003 | UK:1066 | CONSOLE | KNOB ASSY. |
| mapLamp | 04110SWA305 (older 34253671003) | UK:136 | INTERIOR LIGHT | BULB T10X31(8W) |
| doorTrim | 72335SAA003 | UK:705 | FRONT DOOR LINING (RH) | WEATHERSTRIP, R. FR. DOOR |
| doorTrim | 72375SAA003 | UK:706 | FRONT DOOR LINING (RH) | WEATHERSTRIP, L. FR. DOOR |
| doorTrim | 72835SAA003 | UK:523 | REAR DOOR LINING | WEATHERSTRIP, R. RR. DOOR |
| doorTrim | 72875SAA003 | UK:524 | REAR DOOR LINING | WEATHERSTRIP, L. RR. DOOR |
| doorTrim | 83543SAAE31ZB | UK:710 | FRONT DOOR LINING (RH) | PANEL, R. FR. POWER WINDOW SWITCH (MASTER) *NH593L* |
| doorTrim | 83593SAAJ01ZE | UK:714 | FRONT DOOR LINING (RH) | PANEL, L. FR. POWER WINDOW SWITCH (SUB) *NH593L* |
| doorTrim | 83743SAAJ01ZD | UK:530 | REAR DOOR LINING | PANEL, R. RR. POWER WINDO |
| doorTrim | 83793SAAJ01ZD | UK:534 | REAR DOOR LINING | PANEL, L. RR. POWER WINDO |
| doorTrim | 83541SAAJ01ZA | UK:708 | FRONT DOOR LINING (RH) | BASE, R. FR. DOOR GRIP *N |
| doorTrim | 83542SAAG01ZA | UK:709 | FRONT DOOR LINING (RH) | COVER, R. FR. DOOR GRIP * |
| doorTrim | 83591SAAJ01ZA | UK:712 | FRONT DOOR LINING (RH) | BASE, L. FR. DOOR GRIP *N |
| doorTrim | 83592SAAG01ZA | UK:713 | FRONT DOOR LINING (RH) | COVER, L. FR. DOOR GRIP * |
| doorTrim | 83741SAAJ01ZA | UK:528 | REAR DOOR LINING | BASE, R. RR. DOOR GRIP *N |
| doorTrim | 83742SAAJ01ZA | UK:529 | REAR DOOR LINING | COVER, R. RR. DOOR GRIP * |
| doorTrim | 83791SAAJ01ZA | UK:532 | REAR DOOR LINING | BASE, L. RR. DOOR GRIP *N |
| doorTrim | 83792SAAJ01ZA | UK:533 | REAR DOOR LINING | COVER, L. RR. DOOR GRIP * |
| doorTrim | 72137SP0003ZA | UK:355 | FRONT DOOR LOCKS/ OUTER HANDLE (2) | KNOB, INSIDE DOOR LOCK *N |
| doorLatch | 72115SAAE01 | UK:341 | FRONT DOOR LOCKS/ OUTER HANDLE (2) | ACTUATOR ASSY., R. DOOR L |
| doorLatch | 72155SAAE01 | UK:378 | FRONT DOOR LOCKS/ OUTER HANDLE (2) | ACTUATOR ASSY., L. DOOR LOCK (###) |
| doorLatch | 72615SAAE01 | UK:895 | REAR DOOR LOCKS/ OUTER HANDLE (2) | ACTUATOR ASSY., R. RR. DOOR LOCK (###) |
| doorLatch | 72655SAAE01 | UK:919 | REAR DOOR LOCKS/ OUTER HANDLE (2) | ACTUATOR ASSY., L. RR. DOOR LOCK (###) |
| doorLatch | 72145SAAE02 | UK:373 | FRONT DOOR LOCKS/ OUTER HANDLE (2) | CYLINDER, R. DOOR |
| doorLatch | 72142SAAE01 | UK:371 | FRONT DOOR LOCKS/ OUTER HANDLE (2) | SWITCH ASSY., R. DOOR CYLINDER |
| doorLatch | 35400S6A003 | UK:1254 | COMBINATION SWITCH (RH) | SWITCH ASSY., DOOR (DAIIC |
| doorLatch | 72131SAAG01 | UK:352 | FRONT DOOR LOCKS/ OUTER HANDLE (2) | ROD, R. FR. INSIDE HANDLE |
| doorLatch | 72171SAAG01 | UK:384 | FRONT DOOR LOCKS/ OUTER HANDLE (2) | ROD, L. FR. INSIDE HANDLE |
| doorLatch | 72631SAAG01 | UK:899 | REAR DOOR LOCKS/ OUTER HANDLE (2) | ROD, R. RR. INSIDE HANDLE |
| doorLatch | 72671SAAG01 | UK:922 | REAR DOOR LOCKS/ OUTER HANDLE (2) | ROD, L. RR. INSIDE HANDLE |
| doorFR | 67111SAA315ZZ | UK:1123 | FRONT DOOR PANELS | SKIN SET, R. FR. DOOR |
| doorFR | 72235SAA023 | UK:831 | FRONT DOOR GLASS/ DOOR REGULATOR | RUNCHANNEL, R. FR. DOOR |
| doorFR | 72231SAAE01 | UK:830 | FRONT DOOR GLASS/ DOOR REGULATOR | SASH, R. FR. DOOR CENTER LOWER |
| doorFR | 72321SAA000 | UK:1133 | FRONT DOOR PANELS | SEAL, R. FR. DOOR HOLE |
| doorFL | 67151SAA315ZZ | UK:1124 | FRONT DOOR PANELS | SKIN SET, L. FR. DOOR |
| doorFL | 72275SAA023 | UK:834 | FRONT DOOR GLASS/ DOOR REGULATOR | RUNCHANNEL, L. FR. DOOR |
| doorFL | 72271SAA003 | UK:833 | FRONT DOOR GLASS/ DOOR REGULATOR | SASH, L. FR. DOOR CENTER |
| doorFL | 72361SAA000 | UK:1136 | FRONT DOOR PANELS | SEAL, L. FR. DOOR HOLE |
| doorRR | 67611SAA305ZZ | UK:445 | REAR DOOR PANELS | SKIN SET, R. RR. DOOR |
| doorRR | 72735SAA013 | UK:1052 | REAR DOOR GLASS/ DOOR REGULATOR | RUNCHANNEL, R. RR. DOOR |
| doorRR | 72731SAAJ01 | UK:1051 | REAR DOOR GLASS/ DOOR REGULATOR | SASH, R. RR. DOOR RR. LOW |
| doorRR | 72821SAA010 | UK:458 | REAR DOOR PANELS | SEAL, R. RR. DOOR HOLE |
| doorRR | 72940SAA003ZA | UK:525 | REAR DOOR LINING | GARNISH, R. RR. DOOR QUAR |
| doorRL | 67651SAA305ZZ | UK:446 | REAR DOOR PANELS | SKIN SET, L. RR. DOOR |
| doorRL | 72775SAA013 | UK:1056 | REAR DOOR GLASS/ DOOR REGULATOR | RUNCHANNEL, L. RR. DOOR |
| doorRL | 72771SAAJ01 | UK:1055 | REAR DOOR GLASS/ DOOR REGULATOR | SASH, L. RR. DOOR RR. LOW |
| doorRL | 72861SAA010 | UK:461 | REAR DOOR PANELS | SEAL, L. RR. DOOR HOLE |
| doorRL | 72980SAA003ZA | UK:526 | REAR DOOR LINING | GARNISH, L. RR. DOOR QUAR |
| tailgate | 75701SAA003 | UK:205 | TAILLIGHT/LICENSE LIGHT | EMBLEM, RR. CENTER (H) |
| tailgate | 74890SAA013* | UK:193 | TAILLIGHT/LICENSE LIGHT | GARNISH ASSY., RR. LICENS |
| tailgate | 74896SAAE01 | UK:866 | TAILGATE | ACTUATOR ASSY., TAILGATE |
| tailgate | 74830SAA003 | UK:865 | TAILGATE | CABLE, TAILGATE OPENER |
| tailgate | 74803SAAE01 | UK:859 | TAILGATE | COVER, PROTECTOR |
| tailgate | 76711SAA004 | UK:1199 | REAR WIPER | CAP, PIVOT |
| tailgate | 76721SAA004 | UK:1201 | REAR WIPER | COVER, ARM |
| tailgate | 76850SAA004 | UK:78 | WINDSHIELD WASHER | NOZZLE ASSY., RR. WASHER |
| tailLamps | 33502SAA003 | UK:179 | TAILLIGHT/LICENSE LIGHT | GASKET, BASE |
| tailLamps | 33303S30003 (older 33303S2R901) | UK:175 | TAILLIGHT/LICENSE LIGHT | BULB (T20) (12V 21W) (KOI |
| tailLamps | 33513SAA003 | UK:180 | TAILLIGHT/LICENSE LIGHT | SOCKET (T20W W4) |
| tailLamps | 33515SAA003 | UK:181 | TAILLIGHT/LICENSE LIGHT | SOCKET (T20W S2) |
| tailLamps | 33515SAAG01 | UK:183 | TAILLIGHT/LICENSE LIGHT | SOCKET (T20W S2) |
| tailLamps | 33514SAA003 | UK:182 | TAILLIGHT/LICENSE LIGHT | SOCKET (T20W S3) |
| plateLamps | 34102S60003 | UK:188 | TAILLIGHT/LICENSE LIGHT | HOUSING COMP. |
| plateLamps | 34103S60003 | UK:189 | TAILLIGHT/LICENSE LIGHT | GASKET |
| headlamps | 34303SX0003 | UK:227 | HEADLIGHT (2) | SOCKET COMP. (2P) |
| frontBumper | 71140SAA000 | UK:599 | BUMPERS | BEAM COMP., R. FR. BUMPER |
| frontBumper | 71190SAA000 | UK:600 | BUMPERS | BEAM COMP., L. FR. BUMPER |
| frontBumper | 71193SAA003 | UK:601 | BUMPERS | SPACER, R. FR. BUMPER SID |
| frontBumper | 71198SAA003 | UK:602 | BUMPERS | SPACER, L. FR. BUMPER SID |
| rearBumper | 71550SAAG00ZZ | UK:604 | BUMPERS | EXTENSION COMP., RR. BUMP |
| rearBumper | 71593SAA013 | UK:605 | BUMPERS | SPACER, R. RR. BUMPER SID |
| rearBumper | 71598SAA013 | UK:606 | BUMPERS | SPACER, L. RR. BUMPER SID |
| cowlCover | 74221SAA000 | UK:740 | ENGINE HOOD (RH) | DEFLECTOR, SPLASH |
| cowlCover | 74231SAA000 | UK:742 | ENGINE HOOD (RH) | VALVE, DRAIN |
| washerBottle | 76810SAAE01 | UK:743 | ENGINE HOOD (RH) | NOZZLE ASSY., WINDSHIELD |
| washerBottle | 76825SAA004 | UK:69 | WINDSHIELD WASHER | TUBE, RR. WASHER |
| seats | 81126SAAQ32 | UK:648 | FRONT SEAT (R.) | FRAME COMP., R. FR. SEATB |
| seats | 81526SAAQ32 | UK:633 | FRONT SEAT (L.) | FRAME COMP., L. FR. SEATB |
| seats | 81122SAAE32ZA | UK:647 | FRONT SEAT (R.) | PAD & TRIM ASSY., R. FR. |
| seats | 81522SAAG32ZA | UK:632 | FRONT SEAT (L.) | PAD & TRIM ASSY., L. FR. SEATBACK (SIDE AIRBAG)*B136L* |
| seats | 81132SAAE22ZA | UK:650 | FRONT SEAT (R.) | PAD & TRIM ASSY., R. FR. SEAT CUSHION *B136L* |
| seats | 81532SAAG02ZA | UK:635 | FRONT SEAT (L.) | PAD & TRIM ASSY., L. FR. SEAT CUSHION *B136L* |
| seats | 81221S3NJ11ZF | UK:657 | FRONT SEAT (R.) | HANDLE COMP., HEIGHT *NH1 |
| seats | 81231S5A013ZC | UK:659 | FRONT SEAT (R.) | KNOB, R. RECLINING *NH167 |
| seats | 81631S5A013ZC | UK:636 | FRONT SEAT (L.) | KNOB, L. RECLINING *NH167 |
| seats | 81238S5AJ11ZB | UK:662 | FRONT SEAT (R.) | COVER, R. RECLINING *NH16 |
| seats | 81638S5AJ01ZC | UK:639 | FRONT SEAT (L.) | COVER, L. RECLINING *NH16 |
| seats | 81115SAAJ11ZA | UK:646 | FRONT SEAT (R.) | COVER, R. CENTER *NH167L* |
| seats | 81515SAAJ01ZA | UK:631 | FRONT SEAT (L.) | COVER, L. CENTER *NH167L |
| seats | 81144S0AJ01ZF | UK:233 | REAR SEAT (L.) | GUIDE COMP., HEADREST LOC |
| seats | 81143SM4J01ZA | UK:232 | REAR SEAT (L.) | GUIDE COMP., HEADREST FRE |
| magic | 82126SAAG02 | UK:1355 | REAR SEAT (R.) | FRAME COMP., R. RR. SEATB |
| magic | 82526SAAG02 | UK:253 | REAR SEAT (L.) | FRAME COMP., L. RR. SEATB |
| magic | 82136SAA013 | UK:1358 | REAR SEAT (R.) | FRAME COMP., R. RR. SEAT |
| magic | 82536SLNA01 | UK:255 | REAR SEAT (L.) | FRAME COMP., L. RR. SEAT |
| magic | 82122SAAR01ZA | UK:1354 | REAR SEAT (R.) | PAD & TRIM COVER, R. RR. |
| magic | 82522SAAR01ZA | UK:252 | REAR SEAT (L.) | PAD & TRIM COVER, L. RR. SEATBACK *B136L* |
| magic | 82132SAAR01ZA | UK:1357 | REAR SEAT (R.) | PAD & TRIM COVER, R. RR. |
| magic | 82532SAAR01ZA | UK:254 | REAR SEAT (L.) | PAD & TRIM COVER, L. RR. |
| magic | 82171SAA003 | UK:1361 | REAR SEAT (R.) | FOOT PIPE, R. RR. SEAT CU |
| magic | 82571SAA003 | UK:257 | REAR SEAT (L.) | FOOT PIPE, L. RR. SEAT CU |
| magic | 82173SAAJ02 | UK:1363 | REAR SEAT (R.) | CABLE, CONTROL |
| magic | 82573SAAJ02 | UK:259 | REAR SEAT (L.) | CABLE, CONTROL |
| magic | 82222SAA003ZA | UK:246 | REAR SEAT (L.) | COVER, RR. SEAT LOCK *NH1 |
| body | 04636SAAZ10ZZ (older 04636SAAZ20ZZ) | UK:1401 | OUTER PANELS/REAR PANEL | PANEL SET, R. RR. OUTSIDE |
| body | 04646SAAZ10ZZ | UK:1404 | OUTER PANELS/REAR PANEL | PANEL SET, L. RR. OUTSIDE |
| body | 04635SAA910ZZ | UK:1400 | OUTER PANELS/REAR PANEL | PANEL, R. FR. OUTSIDE |
| body | 04645SAAJ00ZZ | UK:1403 | OUTER PANELS/REAR PANEL | PANEL, L. FR. OUTSIDE |
| body | 04631SAAJ01ZZ | UK:1399 | OUTER PANELS/REAR PANEL | PANEL, R. SIDE SILL |
| body | 04641SAAJ01ZZ | UK:1402 | OUTER PANELS/REAR PANEL | PANEL, L. SIDE SILL |
| body | 75450SAA013 | UK:1444 | OUTER PANELS/REAR PANEL | OUTLET ASSY., RR. AIR |
| innerFender | 74105SAA000 | UK:674 | FRONT FENDERS | ENCLOSURE, R. FR. FENDER |
| innerFender | 74155SAA000 | UK:677 | FRONT FENDERS | ENCLOSURE, L. FR. FENDER |
| airbox | 74156SAA003 | UK:678 | FRONT FENDERS | SILENCER, AIR INTAKE |
| rack | 53692SEL003 | UK:1109 | P.S. GEAR BOX (EPS) (RH) | GUARD, HEAT |
| rack | 53413S50003 | UK:1083 | P.S. GEAR BOX (EPS) (RH) | SPRING, RACK GUIDE PRESSU |
| rearBeam | 52315SAA000 | UK:1334 | REAR AXLE | RUBBER, RR. STABILIZER |
| steering | 39730S2AG01 | UK:1255 | COMBINATION SWITCH (RH) | IMMOBILIZER UNIT |
| dash | 35910S04G01 | UK:1479 | SWITCH (RH) | SWITCH ASSY., INERTIA |
| servo | 46120S04J71 | UK:997 | BRAKE MASTER CYLINDER/ MASTER POWER (RH) | PISTON ASSY., PRIMARY |
| servo | 46122S04J12 | UK:998 | BRAKE MASTER CYLINDER/ MASTER POWER (RH) | PISTON ASSY., SECONDARY |
| brakeF | 45216S5A003 | UK:770 | FRONT BRAKE | PISTON |
| brakeR | 43215SH3931 | UK:23 | REAR BRAKE(DISK) | PISTON ASSY. |
| strut | 51402SAAE01 | UK:1492 | FRONT SHOCK ABSORBER | SEAT, FR. SPRING UPPER CL |
| strut | 51688SCC004 | UK:1499 | FRONT SHOCK ABSORBER | SEAT COMP., SPRING UPPER |
| strut | 51608SAA003 | UK:1497 | FRONT SHOCK ABSORBER | CAP, FR. DAMPER |
| strut | 51925SAA005 | UK:1503 | FRONT SHOCK ABSORBER | DAMPER COMP., REBOUND STO |
| wiperMotor | 76520SLA004 (older 76520SAA004) | UK:975 | FRONT WIPER (RH) | LINK ASSY A |
| wipers | Y766AS6M003 (older 76622SAAE01) | UK:988 | FRONT WIPER (RH) | BLADE RUBBER |
| wipers | Y766BSAAE01 (older 76632SAAE01) | UK:990 | FRONT WIPER (RH) | BLADE RUBBER |
| tailgate | 76632S2K004 (older 76622S7SJ01) | UK:1197 | REAR WIPER | BLADE RUBBER |
| tailgate | 34302SAAG03 | UK:191 | TAILLIGHT/LICENSE LIGHT | LAMP UNIT |
| tailgate | 34271SAAG01 | UK:190 | TAILLIGHT/LICENSE LIGHT | COVER |
| tailgate | 74828SX0000 | UK:864 | TAILGATE | STOPPER, TAILGATE |
| acSwitch | 80440S3N003 | UK:1180 | AIR CONDITIONER (HOSES/PIPES)(RH) | SWITCH ASSY., PRESSURE (D |
| acLow | 80866SAA003 | UK:1182 | AIR CONDITIONER (HOSES/PIPES)(RH) | CAP L, VALVE |
| acHigh | 80865SN7003 | UK:1181 | AIR CONDITIONER (HOSES/PIPES)(RH) | CAP H, VALVE |
| acCondenser | 80110SAA013 | UK:511 | AIR CONDITIONER (CONDENSER) | CONDENSER ASSY. |
| acPipes | 80311SAA003 | UK:1170 | AIR CONDITIONER (HOSES/PIPES)(RH) | HOSE COMP., SUCTION |
| acPipes | 80315SAA013 | UK:1171 | AIR CONDITIONER (HOSES/PIPES)(RH) | HOSE COMP., DISCHARGE |
| acPipes | 80321SAAE01 | UK:1172 | AIR CONDITIONER (HOSES/PIPES)(RH) | PIPE COMP., SUCTION |
| acPipes | 80341SAA023 | UK:1173 | AIR CONDITIONER (HOSES/PIPES)(RH) | PIPE COMP. A, RECEIVER |
| acPipes | 80342SAAE03 | UK:1174 | AIR CONDITIONER (HOSES/PIPES)(RH) | PIPE COMP. B, RECEIVER |
| bonnetCable | 74130SAAE02 | UK:730 | ENGINE HOOD (RH) | WIRE ASSY., HOOD |
