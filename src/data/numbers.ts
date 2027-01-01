/**
 * Honda part numbers by card, for a UK Jazz of 2008, 1.4 i-DSI SE, 5-speed manual, right-hand drive. Each one was read in the Honda parts list
 * for that car: rows without a mark are in research/parts_uk.csv, 'g' ones in research/docs-gearbox.md and docs-rebuild.md. 'us' is a US number, and its name says so.
 * 's' is from a UK seller's page for the 1.4 i-DSI, engine L13A5, because the UK list at hand lacks that page: winparts.co.uk p319834 (pump) and p320228 (thermostat); the wheel nut: research/numbers-last.md; the front mainshaft bearing: research/numbers-next.md.
 * 'e' is probable and shown as "Estimated"; research/numbers-gaps.md, numbers-gearbox.md and numbers-last.md say why.
 * 'eu' is the same, with the number read in Honda's 2008 list for the US car (1.5 engine).
 * 'n' is a Honda standard number that spells out the size which the UK list prints for that place: research/numbers-gearbox.md.
 *
 * @card,card
 * name | number, no dashes (* = two letters for the colour follow) | how many on the car, if the list says | note | older number it replaces | mark
 */
export const NUMBERS = `
@highBrakeLight
High brake light | 34302SAAG03 | 1
Cover for the high brake light | 34271SAAG01 | 1
@rearWiper
Rear wiper blade | 76730S2X003 | 1 | | 76730S7SJ01
Rear wiper rubber | 76632S2K004 | | | 76622S7SJ01
Rear wiper arm | 76720SAA004 | 1
Cover for the rear wiper arm | 76721SAA004 | 1
Rear wiper motor | 76710SAA014 | 1
Rear wiper cap | 76711SAA004 | 1
Rear washer jet | 76850SAA004
@hvEvapDuct,hvFlaps,hvLinkage,hvMatrixCover
Heater unit, complete | 79106SAA013 | 1 | Not listed on its own: comes with the whole unit
@absFrontLead
Sensor with its wire, right (driver's side) | 57450SELT02 | 1
Sensor with its wire, left (passenger's side) | 57455SELT02 | 1
@absRearLead
Sensor with its wire, right (driver's side) | 57470SAAJ51 | 1
Sensor with its wire, left (passenger's side) | 57475SAA003 | 1
@absRing
Front wheel bearing, with the ring | 44300SAA003 | 2
Rear hub, with bearing and ring | 42200SAAG51 | 2
@absRingRear
Rear hub, with bearing and ring | 42200SAAG51 | 2
@pulley
Crankshaft pulley | 13810PWA013 | 1 | | 13810PWA003 | e
@piston
Piston ring set, 73 mm bore | 13011PWAG01 | | | | e
@radio
Radio and CD player | 39100SAAE310M1 | 1 | Several versions were sold: read the number on the old one. A used radio needs its code | | e
@rearSillTrim
Trim, right | 84211SAA003ZA | 1 | | | eu
Trim, left | 84261SAA003ZA | 1 | | | eu
@grabHandles
Handle | 83240SCC900ZA | | The one with the coat hook is another part | | eu
Cap over the screw | 83422SH3000YC | | | | eu
Screw | 90132SCC000 | | | | eu
@sunvisors
Clip that holds the visor | 88217S04003ZA | 2 | | | eu
@block
Cylinder block | 11000PWA000
Sealing bolt, 24 mm | 11106PWA300
Washer for the 24 mm sealing bolt | 11107PWA300
Breather cover | 11850PWA020
Crankshaft oil seal, gearbox end, 80 x 98 x 10 mm | 91214PWA003
@head
Cylinder head | 12200PWA030
Head bolt, 9 x 155 mm | 90008PWA003 | 10
Camshaft thrust cover | 12230PWA000 | 1
Sealing bolt, 16 mm | 12208PWA003 | 1
Washer for the 16 mm sealing bolt | 12209PWA000 | 1
@headGasket
Head gasket | 12251PWAJ01
@valveCover
Valve cover | 12310PWA010
Valve cover gasket set | 12030PWA000
Valve cover gasket | 12341PWA000
Valve cover bolt | 90011PWA000
Washer for the bolt | 90442P0A000
@oilCap
Oil filler cap | 15610PFB000
Seal for the cap | 15613PC6000 | 1
@sump
Oil pan | 11200PWA020
Engine oil drain plug, 14 mm | 90009PY3000 | 1
Washer for the drain plug, 14 mm | 9410914000 | 1
Oil pan gasket | 11252PWA000 | 1
O-ring, 17.8 x 2.4 mm | 11203PWA003 | 1
@chainCase
Chain case | 11410PWA000
Crankshaft oil seal, 40 x 55 x 7 mm | 91212PWA003 | 1
Sealing bolt, 12 mm | 12208PHM300 | 1
Washer for the 12 mm sealing bolt | 12209PHM300 | 1
@valveIn
Intake valve | 14711PWA000
Intake valve spring | 14761PWA004
Spring retainer | 14765RGA000 | 8 | 8 for the whole engine
Valve cotter | 14781RGMA01 | 16 | 16 for the whole engine
Stem seal A, Arai make | 12210PZ1003 | | The list does not say which valves take A and which take B
Stem seal A, NOK make | 12210PZ1004
Stem seal B, NOK make | 12211PZ1004 | | | 12211PZ1003
Valve spring seat | 14775P08000
@valveEx
Exhaust valve | 14721PWA000
Exhaust valve spring | 14762PWA014 | | Two versions are listed. The other: 14762-PWA-017
Spring retainer | 14765RGA000 | 8 | 8 for the whole engine
Valve cotter | 14781RGMA01 | 16 | 16 for the whole engine
Stem seal A, Arai make | 12210PZ1003 | | The list does not say which valves take A and which take B
Stem seal A, NOK make | 12210PZ1004
Stem seal B, NOK make | 12211PZ1004 | | | 12211PZ1003
Valve spring seat | 14775P08000
@cam
Camshaft | 14110PWA010
Timing sensor plate | 14221PWEG01
Bolt for the timing sensor plate | 14222PWA004
@rocker
Rocker arm | 14621PWA000
Rocker shaft | 14631PWA000
Rocker shaft bolt | 90006PWA003
Valve clearance screw | 14744PM3000 | 8
Valve clearance locknut | 90206PM3004 | 8
Rocker arm spring | 14645PWA000
@chain
Timing chain | 14401PWA004
Chain tensioner | 14510PWA004
Chain slider | 14512PWA000
Chain guide | 14530PWA014
Crankshaft sprocket for the chain | 14211PWA000 | 1
Tensioner pivot bolt | 90003PNA000 | 1
@plugIn,plugEx
Spark plug, NGK BKR6E-11 | 980795614E | | Either make fits. The engine takes 8
Spark plug, Denso K20PR-U11 | 980795615E | | Either make fits. The engine takes 8
@coils
Ignition coil A | 30520PWAS01 | | The list does not say which row takes A and which takes B. Read the number on the old one | 30520PWA003
Ignition coil B | 30521PWAS01 | | The list does not say which row takes A and which takes B. Read the number on the old one | 30521PWA003
Noise condenser | 30510SAAJ01 | 1
@coilsFront,coilsRear
Ignition coil A | 30520PWAS01 | | The list does not say which row takes A and which takes B. Read the number on the old one | 30520PWA003
Ignition coil B | 30521PWAS01 | | The list does not say which row takes A and which takes B. Read the number on the old one | 30521PWA003
@intake
Intake manifold | 17100PWEG00
Intake manifold gasket | 17105PWA007
Engine cover | 17121PWA000
Rubber for the engine cover | 17115PWA000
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
Throttle body, electronic | 16400PWEG01
Throttle body gasket | 16176PWEG01
Water hose, in | 19506PWEG00
Water hose, out | 19507PWEE00
@airbox
Air filter | 17220PWA505 | 1 | | 17220PWAJ10
Lid | 17210PWAJ10 | 1
Air cleaner case set | 17201PWEG10
Lid clip | 17217P2J300
Air tube | 17212PWAJ10 | 1
Rubber joint to the throttle | 17228PWAJ10
Air intake silencer | 74156SAA003 | 1
@injectors
Injector | 16450PWEG01
Clip for the injector | 16451PWEG01
O-ring for the injector | 91301PWEG01
O-ring | 91301PDFE01
Pulsation damper set | 16610PWEG02
Cover for the pulsation damper | 16682PWA003 | 1
Insulator for the fuel pipe | 16638PH7000
@exhaustManifold
Exhaust manifold | 18100PWAG01
Exhaust manifold gasket | 18115PWA004 | | | 18115PWA003
Heat shield | 18120PWA000
Stay | 11942PWA000
@alternator
Alternator | 31100RSH004 | 1
Pulley | 31141PWA004 | 1
Voltage regulator | 31150RSH004 | 1
Brush | 31140P64902 | 2
@compressor
Compressor | 38810PWAJ02
Clutch set | 38900PWAJ01
Clutch coil | 38924PWAJ01
Mounting bolt, 8 x 102 mm | 90023PWA000 | 4
Safety valve | 38801PCA006
Thermal protector set | 38908PWA016
Shim set | 38912P06006
@belt
Accessory belt | 38920PWA506 | | The list calls it the compressor belt | 38920PWAJ01
Idler pulley | 38942PWA004 | 1
Idler pulley bolt | 38946PWA000 | 1
Collar for the idler pulley | 38944PWA000 | 1
Second collar for the idler pulley | 38945PHM000 | 1
Bearing cover | 38947PWA000 | 1
@oilFilter
Oil filter | 15400RBAF01 | 1 | | 15400RTA003,15400RTA004
Threaded holder for the filter | 90015PH1013 | 1
@egr
EGR valve set | 18011PWA050
Gasket for the valve | 18715PB2000 | 1
EGR passage | 18711PWA000 | 1
Gasket for the passage | 18714PWA004 | 1
@oilPump
Oil pump | 15100PWA003 | 1
Oil strainer | 15220PWAG00
Seal for the strainer | 15221PZ1000
Relief valve | 15231413020 | 1
Relief valve spring | 15232PHM003 | 1
Sealing bolt, 18 mm | 15233PFB003 | 1
@bearingBridge
Bearing cap bolt, 10 x 112 mm | 90008PM0003 | 10 | The bridge itself has no number of its own in the list
@engineMount
Right (timing chain) end, rubber | 50826SAAE01
Right (timing chain) end, bracket | 50823SAAE01
Weight on the right mount | 50830SAAE01
Left (gearbox) end, rubber | 50805SAA013
Left (gearbox) end, bracket | 50825SAA013
Rear mount, rubber | 50810SAA003
Rear mount, bracket | 50827SAA030
Front stopper | 50840SAA003 | 1
Front stopper, bracket | 50845SAAE01
@loom
Engine wiring loom | 32110PWEE03
Dashboard loom | 32117SAAE54
Floor loom, one version | 32107SAAE24 | | The list has two versions and does not say which car takes which. Read the number on the old one
Floor loom, other version | 32107SAAE25 | | Read the number on the old one
Engine bay loom, with battery cable | 32200SAAE14
Interior lead | 32156SAA901
Tailgate lead | 32109SAAE52
Driver's door loom | 32751SAAE01
Passenger's door loom | 32752SAAE51
Rear door loom | 32753SAAE10
Earth cable, transmission | 32601SEL920 | 1
Earth cable, second | 32610SAA010
@dipstick
Dipstick | 15650PWA000 | 1
Dipstick tube | 15200PWA000 | 1
O-ring for the tube, 8.8 x 1.9 mm | 91302GE0000 | | | 91308PH9000
@crankSensor
Crankshaft sensor | 37500PNB003
O-ring, 15 x 1.9 mm | 91333PNA003 | 1
@camSensor
Camshaft (TDC) sensor | 37510PWEG01
O-ring, 15 x 1.9 mm | 91333PNA003 | 1
@knockSensor
Knock sensor | 30530PWEG01
@oilSwitch
Oil pressure switch | 37240PHM003 | 1
@mapSensor
Intake pressure sensor | 37830PWEG01
O-ring | 37831PDFE01
@purgeValve
Purge valve | 36162PWAG01
Stay A | 36163PWA000
Stay B | 36164PWA000
Hose A | 36165PWEG00
Hose B | 36167PWEG00
Hose C | 36168PWEG00
Joint | 36166PAAA01
@pedalSensor
Accelerator pedal sensor | 37975PWEG01
Stay | 37972PWEE00
Bracket | 37974PWEE01
Cover | 37996PWEE00
@o2Front
Oxygen sensor, front | 36531PWEE01
@o2Rear
Oxygen sensor, rear | 36532PWEG01
@exhaust
Pipe B | 18220SAA023 | | The list does not say which section this is
Silencer set | 18030SAA010 | | The list does not say which of the silencers it includes
Gasket, 52.5 mm | 18393SH3S00 | 1
Joint bolt | 18231SR3A22
Joint spring | 18230SA0930
Gasket for the flexible pipe | 18229SAAJ01
Gasket for the flexible pipe, other version | 18229SNAA01 | | The list does not say which one goes here: match the old one
Mounting rubber, first kind | 18215S84A30 | | Three kinds are listed: match the old one | 18215SL5A00
Mounting rubber, second kind | 18215SZ5003
Mounting rubber, third kind | 18215S5AJ01
Heat plate A, floor | 74601SAA030
Heat plate B, floor | 74602SAAG40
Heat plate B, floor, assembly | 74600SAAG40
Baffle beside the floor, front | 74603SAAJ00
Baffle beside the floor, rear | 74604SAA000
Baffle A beside the floor | 74606SAAJ01
Silencer baffle plate | 74605SAAJ00
@catalyst
Catalyst | 18160PWAG02
Lower cover | 18181PWA010
Upper cover | 18182PWAG01
@rearSilencer
Silencer set | 18030SAA010 | | The list does not say which of the silencers it includes
@brakeF
Front pads, axle set | 45022SAAE51 | 1 | One set does both front wheels
Front disc, left or right | 45251SAAG50 | 2
Caliper, right (driver's side) | 45018SAAE50 | 1
Caliper, left (passenger's side) | 45019SAAE50 | 1
Caliper seal kit | 01463SAA901 | | | 01463SAA900
Shim set | 06455SAA900
Guide pin A | 45235S0A003 | 2
Guide pin B | 45262S0A003 | 2
Pad retainer | 45237SAAE51
Splash guard | 45255SAAG50 | 2
Bleed screw | 43352SM4951 | 2
Cap for the bleed screw | 43353SD5003 | 2
Caliper piston, front | 45216S5A003
@brakeR
Rear pads, axle set | 43022SAAE52 | 1 | One set does both rear wheels | 43022SAAE51
Rear disc, left or right | 42510SR3A11 | 2
Caliper, right (driver's side) | 43018SAAJ51 | 1
Caliper, left (passenger's side) | 43019SAAJ51 | 1
Caliper seal kit | 01473S04010 | | | 01473S04000
Shim set | 06435SAAJ50
Pad spring | 43227SF1003
Splash guard, right | 43253SAAJ50 | 1
Splash guard, left | 43254SAAJ50 | 1
Bleed screw | 43352SM4951 | 2
Cap for the bleed screw | 43353SD5003 | 2
Hub with bearing | 42200SAAG51 | 2
Caliper piston, rear | 43215SH3931
@brakePipes
Hose, right front | 01464SAAG01 | 1
Hose, left front | 01465SAAG01 | 1
Hose, right rear | 01466SAAJ51 | | The list has two for this side: also 01466-SAA-000
Hose, left rear | 01468SAAJ50 | | The list has two for this side: also 01468-SAA-000
Banjo bolt | 46462SE0000
Washer for the banjo bolt | 46472568000 | | Two for each banjo bolt
Pipe C | 46330SAA010
Pipe D | 46340SAA010
Pipe E, right | 46331SAAJ51
Pipe E, left | 46361SAAJ51
Pipe U | 46374SAA952
Pipe V | 46375SAA952
Pipe W | 46376SAA953
Pipe X | 46377SAAE52
@servo
Servo set, 9 inch | 01469SAB000
Master cylinder | 46100SAAJ51
Master cylinder seal kit | 01462S04J73 | | | 01462S04J71
Vacuum hose | 46402SAAE01
Seal between servo and master cylinder | 46185S04J01 | 1 | The list calls it a rod seal
Master cylinder primary piston | 46120S04J71
Master cylinder secondary piston | 46122S04J12
@brakeFluid
Reservoir set | 46661SAA000
Cap | 46662S9A003 | 1
Filter in the reservoir | 46666S2K003 | 1
Diaphragm under the cap | 46669S5A003 | 1
@wheel
Wheel nut, M12 x 1.5, 19 mm | 90304SC2000 | 16 | From UK parts sellers' pages for this engine, not from Honda's list. Match the seat of the old nut | | s
Wheel stud | 90113S5H005 | 16
@absUnit
ABS unit | 57110SAAJ50
Bracket | 57115SAAG00
@absFront
Sensor, right (driver's side) | 57450SELT02 | 1
Sensor, left (passenger's side) | 57455SELT02 | 1
@absRear
Sensor, right (driver's side) | 57470SAAJ51 | 1
Sensor, left (passenger's side) | 57475SAA003 | 1
@handbrake
Lever | 47105SAAG02ZA | | | 47105SAAG01ZA
Cable, right (driver's side) | 47510SAAJ54 | 1
Cable, left (passenger's side) | 47560SAAJ54 | 1
Warning lamp switch | 47342SAA014 | 1
Equaliser | 47360SB2000 | 1
Adjusting nut | 47522594000 | 1
@battery
Battery, 38B19L | 31500TF3G13 | | | 31500SAAE01,31500SAAE02
Starter cable | 32410SAAE01
Earth cable | 32600SAA900
@batteryTerminals
Terminal bolt | 32601SK7900 | 2
Terminal nut | 32602SK7900 | 2
Terminal cover | 32418PLA300
@batteryTray
Clamp plate | 31512SAA000
Box | 31521SEL000
Cover | 31522SEL010
@hvFilter
Pollen filter | 80291SAA506HE | | | 80291SAAE01
@flywheel
Flywheel | 22100PWA005 | | | | g
Flywheel bolt, 12 mm | 90011PM0000 | | | | eu
@clutch
Clutch disc | 22200PWA005 | | | | g
Clutch cover (pressure plate) | 22300PWA005 | 1 | One maker also shows 22300-PWA-015. Check by VIN, or buy cover, disc and bearing as one kit | | e
Clutch cover bolt, 8 mm, twelve-point | 90034689000 | | | | eu
@gbPilotBearing
Pilot bearing | 91006PWA008 | 1 | | | g
@gbReleaseBearing
Release bearing | 22810PLW005 | 1 | NSK make. Fujikoshi make: 22810-RPF-003 | | g
@synchro
5th gear synchro set | 23626REM305 | 1 | | | g
@gbHub5,gbSleeve5,gbRing5,gbSpring5,gbRingR,gbSpringR
5th gear synchro set | 23626REM305 | 1 | Hub and sleeve come as a set. Whether the rings and springs are in it was not confirmed | | g
@diff,gbCarrier
Differential carrier, complete | 41100PWLA01 | 1 | | | g
@gbSealInput
Oil seal, 26 x 40 x 7 mm | 91216PHR003 | 1 | | | g
@gbBearingMainFront
Ball bearing, 26 x 52 x 15 mm | 91002PHR013 | 1 | The newer number is from parts sellers' pages, not from Honda's list | 91002PHR003 | s
@gbBearingMainRear
Ball bearing, 26 x 72 x 15.5 mm | 91004PLWA01 | 1 | | | g
@gbNeedle3,gbNeedle4,gbNeedle5
Needle bearing, 35 x 39 x 24 mm | 91105PHR003 | | The gearbox has 3 of these | | g
@gbCollar45
Collar, 29 x 35 x 52 mm | 23915PHR010 | 1 | | | g
@gbCollar5
Collar, 26 x 35 x 12 mm | 23916PLW000 | 1 | | | g
@gbNeedleCounter
Needle bearing, 34 x 59 x 20 mm | 91101PHR003 | 1 | | | g
@gbNeedle1
Needle bearing, 38 x 43 x 22 mm | 91103PHR003 | 1 | | | g
@gbNeedle2
Needle bearing, 40 x 45 x 22.5 mm | 91104PHR003 | 1 | | | g
@gbCollar2
Collar, 34 x 40 x 27.5 mm | 23912PHR000 | 1 | | | g
@gbDamper2
Friction damper | 91212PHR003 | 1 | | | g
@gbBearingCounterIn
Ball bearing, 6205 special | 91006PHR003 | 1 | | | g
@gbBearingCounterOut
Ball bearing, 25 x 52 mm | 91003P21003 | 1 | | | g
@gbLocknut
Locknut, 22 mm, left-hand thread | 90201PB6020 | 1 | From gearbox number 4009203. Up to 4009202: 90201-PB6-010 | | g
@gbReverseFork
Reverse shift holder | 24230PWL010 | 1 | | | g
@gbReverseForkBolt,gbLockCamBolt
Special bolt, 6 x 22.5 mm | 90028PB6010 | 2 | | | g
@gbBolt8,gbBoltArm
Special bolt, 8 x 24 mm | 90029611010 | 1 | The same number serves the shift piece and the shift arm, but the manual gives them different threads. Check the thread first | | g
@gbSealShift
Oil seal, 18 x 30 x 7 mm | 91215PHR003 | 1 | | | g
@gbDustSeal
Dust seal, 16 x 23 x 5 mm | 91209PE9003 | 1 | Two makes are listed. The other: 91209-PE9-005 | | g
@gbSealDiffR
Oil seal, 35 x 58 x 8 mm | 91206PHR003 | 1 | | | g
@gbSealDiffL
Oil seal, 35 x 56 x 8 mm | 91205PL3A01 | 1 | Two makes are listed. The other: 91205-PL3-A02 | | g
@gbBearingDiffR,gbBearingDiffL
Sealed ball bearing, 6207 | 91005PHR003 | | The same bearing on both sides | | g
@gbBreatherPlug
Breather tube plug | 21321689000 | 1 | | | g
@gbBreatherBracket
Bracket | 21323PWL000 | 1 | | | g
@gbHarnessStay
Stay | 32746PWA000 | 1 | | | g
@gbVssBody
Speed sensor | 78410SAA003 | 1 | | | g
@gbVssGear
Sensor gear | 78415SAA003 | 1 | | | g
@gbSpeedoGear
Drive gear | 41312PL3A00 | 1 | | | g
@gbSlaveBody
Slave cylinder | 46930SAA013 | 1 | | | g
Mounting bolt, 8 x 30 mm | 90106S7AE00 | 2 | | | g
@driveshaft,gbShaftBar
Driveshaft, left (passenger's side) | 44306SAAE00 | 1 | | | g
Driveshaft, right (driver's side) | 44305SAAE00 | 1 | | | g
@gbOuterJoint
Outer joint, car built in Japan | 44014SABN21 | | Joints differ by where the car was built. The VIN tells | | g
Outer joint, car built in China | 44014SENP00 | | Joints differ by where the car was built. The VIN tells | | g
@gbInnerJoint
Inner joint | 44310S5AJ00 | | Two versions are listed. The other: 44310-S5A-300 | | g
@gbShaftBoot
Outer boot | 44018SABN20 | | Boots differ by where the car was built. The VIN tells | | g
@gbBreatherClamp,gbBreatherClip
Clamp, one kind | 41936PFMF01 | 1 | One kind sits at each end of the tube. The list does not say which | | g
Clamp, other kind | 41936PDZ003 | 1 | One kind sits at each end of the tube. The list does not say which | | g
@gbPipeClip
Pipe clip, one kind | 46997S04C01 | | The list does not say which one sits on the gearbox | | g
Pipe clip, other kind | 50933SZ3003 | | The list does not say which one sits on the gearbox | | g
@waterPump
Water pump | 19200PWA003 | 1 | From a UK parts seller's page for this engine, not from Honda's list | | s
@thermostat
Thermostat | 19301PZA305 | 1 | From a UK parts seller's page for this engine, not from Honda's list | 19301PWA305 | s
@body
Front wing, right (driver's side) | 60211SAAG10ZZ | 1
Front wing, left (passenger's side) | 60261SAAG10ZZ | 1
Roof panel | 62100SAAQ00ZZ | 1 | | 62100SAAG00ZZ
Outer panel, right rear | 04636SAAZ10ZZ | | | 04636SAAZ20ZZ
Outer panel, left rear | 04646SAAZ10ZZ
Outer panel, right front | 04635SAA910ZZ
Outer panel, left front | 04645SAAJ00ZZ
Side sill panel, right | 04631SAAJ01ZZ
Side sill panel, left | 04641SAAJ01ZZ
Rear air outlet | 75450SAA013
@ceilingLamp
Lens | 34251S5A003 | 1
Base, grey | 34252S5A003ZA | 1
Bulb, 8 W, 10 x 31 mm | 04110SWA305 | | | 34253671003
@gbMountStud
Stud, 10 x 70 mm | 90380SAA000
@gbWasher14
Washer, 14 mm | 9410914000 | 1 | | | n
@gbWasher20
Washer, 20 mm | 9410920000 | 1 | | | n
@gbWasher12
Washer, 12 mm | 9410912000 | 2 | | | n
@gbWasher18
Washer, 18 mm (US car) | 90401P8AA00 | 1 | Number for the 2007 US car. Ask by VIN | | us
@gbVssRing
O-ring (US car) | 78419S2R003 | 1 | Number for the 2007 US car. Ask by VIN | | us
@gbVssERing
E-ring (US car) | 78417S2R003 | 1 | Number for the 2007 US car. Ask by VIN | | us
@clutchFluid
Clutch master cylinder, right-hand drive | 46920SAAJ04 | 1 | The reservoir's own number was not found | | g
@gbFluidDamper
Damper | 46985SAA013 | 1 | | | g
@gbFluidBracket
Bracket | 46995SAAE03 | 1 | | | g
@gbBanjoBolt
Banjo bolt | 46963SD4020 | 1 | | | g
@gbBanjoWasher
Sealing washer | 46472568000 | 2
@gbHeatCover
Heat cover | 44517SCC000 | 1 | | | g
@gbHeatCoverBolt
Bolt, 6 x 14 mm, one kind | 90156SAA023 | | | | g
Bolt, 6 x 14 mm, other kind | 934040601408 | | | | g
@reverseSwitch
Reversing light switch | 28700PWL013 | 1 | From gearbox number 4007452. Before that: 28700-PWL-003 | | g
@strut
Damper unit, right (driver's side) | 51605SAA014 | 1
Damper unit, left (passenger's side) | 51606SAA014 | 1
Strut assembly, right | 51601SAAE93 | 1
Strut assembly, left | 51602SAAE93 | 1
Spring | 51401SAAE91 | 2
Top mount rubber | 51920SAA015
Top bearing | 51726SAA013 | 2
Bump stop | 51722SAAE02
Dust cover | 51686SAAE02
Hub carrier, right | 51210SAAE10 | 1
Hub carrier, left | 51215SAAE10 | 1
Wheel bearing | 44300SAA003 | 2
Hub | 44600SAAG50 | 2
Upper spring seat, second part | 51402SAAE01 | | The list shortens the name to "SEAT, FR. SPRING UPPER CL"
Upper spring seat | 51688SCC004
Cap on top | 51608SAA003
Rebound stop | 51925SAA005
@lowerArm
Lower arm, right (driver's side) | 51350SAAE01 | 1 | | 51350SAAE11
Lower arm, left (passenger's side) | 51360SAAJ01 | 1 | | 51360SAAE11
Ball joint boot | 51225S2H003 | 2
Ball joint nut, 12 mm | 90363S47000 | 2
Lock pin for the ball joint nut | 90701SX0003 | 2 | The list calls it an upper arm clip
@subframe
Subframe | 50200SAA305 | | | 50200SAAE02
Anti-roll bar | 51300SAAJ01 | 1
Bush for the bar | 51306SAAJ01
Clamp for the bush | 51308SAA000 | 2
Link, right (driver's side) | 51320SAAJ01 | 1
Link, left (passenger's side) | 51321SAAJ01 | 1
Gearbox stay, front | 50210SAA000
Gearbox stay, rear | 50211SAA000
Bolt, 14 x 67 mm | 90160SAA000 | 2
@subframeWeight
Weight | 50401SAA000 | 1
@rack
Steering rack, right-hand drive | 53601SAAE72
Track rod end, right (driver's side) | 53540SAA003 | 1
Track rod end, left (passenger's side) | 53560SAA003 | 1
Inner track rod A | 53010SEL003 | | The list does not say which side A is
Inner track rod B | 53011SEL003 | | The list does not say which side B is
Boot A | 53534SEL003 | 1 | The list does not say which side A is
Boot B | 53535SEL003 | 1 | The list does not say which side B is
Boot for the track rod end | 53546S84003 | 2
Rack bolt | 90108SAA000
Heat guard | 53692SEL003
Rack guide spring | 53413S50003
@eps
Motor | 53602SAG013 | | | 53602SAG003
O-ring for the motor | 91351SEN003 | | Two makes are listed. The other: 91351-S3Y-003
Control unit | 39980SAAQ12
Steering column | 53200SAA013
Lower joint of the column | 53323SEN013 | 1
@rearBeam
Rear axle beam | 42100SAAG15
Weight on the beam | 42115SEL015
Support bracket, right | 52450SAAG00 | 1
Support bracket, left | 52460SAAG00 | 1
Stub axle, right | 52200SAAE00 | 1
Stub axle, left | 52210SAAE00 | 1
Rubber at the anti-roll bar | 52315SAA000
@rearSpring
Spring | 52441SAAN21 | 2
Damper | 52610SAAE12 | 2
Lower bush of the damper | 52622SAA005
Upper rubber for the spring | 52691SAA000 | 2
Upper nut of the damper, 10 mm | 90364SG0004 | 2
@radiator
Radiator | 19010PWAE01
Drain tap | 19011PH2004 | 1
O-ring for the drain tap | 19012PD2004 | 1
Upper hose | 19501PWAJ00
Lower hose | 19502PWAJ00
Radiator fan | 19020PMET01
Radiator fan motor | 19030PWAJ51
Radiator fan shroud | 19015PWAJ51
Air conditioning fan | 38611PWAJ01 | 1
Air conditioning fan motor | 38616PWAJ01 | 1
Air conditioning fan shroud | 38615PWAJ01
Condenser | 80110SAA013 | 1
Drier (filter in the condenser) | 80101SFE003 | | | 80101SAA003
Condenser cover | 74149SAAJ00
Bracket, right upper, condenser | 80115SAA020 | 1
Bracket, left upper, condenser | 80116SAA020 | 1
Upper condenser seal | 80117SAA000 | 1
Upper condenser mount | 80107SCC003
Condenser mount | 80175SAA003
Upper radiator bracket | 74171SAAJ00
@radiatorCap
Radiator cap | 19045PWA004 | 1
Filler neck | 19050PWAJ52 | 1
Hose to the filler neck | 19508PWAJ00
@coolantTank
Reserve tank | 19101PWAJ00 | 1
Cap | 19102PM5A00 | 1
Hose, 210 mm | 19103PWAJ00 | 1
@hvMatrix
Heater matrix | 79110SAAJ01 | 1
@hvCase
Heater unit | 79106SAA013 | 1
@hvEvaporator
Evaporator | 80213SAA003 | 1
@hvEvapTray
Tray | 80230SAAE01 | 1
@hvValve
Expansion valve | 80221SAA013 | 1
O-ring, 5/8 inch | 80871SN7003
O-ring, 1/2 inch | 80872SN7003
O-ring, 8 mm | 80873SN7003
@hvValveCover
Cover | 79027SAAE01 | 1
@hvAcPipes
Pipe at the expansion valve | 80212SAA003
Grommet in the bulkhead | 80380SAAE00
Suction hose | 80311SAA003
Discharge hose | 80315SAA013
Suction pipe | 80321SAAE01
Receiver pipe A | 80341SAA023
Receiver pipe B | 80342SAAE03
Pressure switch | 80440S3N003 | 1
Cap for the high-pressure valve | 80865SN7003
Cap for the low-pressure valve | 80866SAA003
@hvSensor
Evaporator sensor | 80432SAAE01 | 1 | The list calls it a thermostat
@hvDrain
Drain hose | 80271SAA900 | 1
Clamp for the hose | 80272SAA901
@hvResistor
Blower resistor | 79330SAAJ01 | 1
@hvBlower
Blower, complete | 79300SAAE01 | 1
Blower housing | 79305SAA013 | 1
@hvFan
Blower motor with fan | 79310SAA003 | 1
@hvFilterTray
Lid with tray | 80292SAAJ01 | 1
@hvIntake
Intake duct | 79810SAAJ01 | 1
@hvDucts
Duct | 77400SAA013 | 1
@hvCables
Temperature cable | 79680SAA003 | 1
Air direction cable | 79685SAA003 | 1
Fresh or recirculated air cable | 79675SAA003 | 1
@hvRear
Duct, right | 83331SAA003 | 1
Duct, left, lower part | 83332SAA003 | 1
Duct, upper part | 83333SAAG01 | 1
@hvFeet
Outlet, driver's side | 79891SAA003 | 1
Outlet, passenger's side | 79892SAA003 | 1
@hvHoses
Hose to the heater | 79721SAA900 | 1
Hose from the heater | 79725SAA000 | 1
Grommet in the bulkhead | 79731SAAE00
@heater
Knob | 79581SAA003ZD
Fan switch | 79570SAA003 | 1
Air conditioning switch | 80410SAAE02ZD | 1
Panel base | 79501SAA003ZD | 1
Rear demister switch | 35500SAAE11ZA | 1
@ecu
Engine control unit | 37820PWEG08 | 1 | | 37820PWEG07
Bracket A | 37821PWEE02
Bracket B | 37822PWEE00
@fuseBox
Upper cover | 38251SAAN13
Lower cover | 38252SAA003
Bracket | 38251SAAJ00
Fuse, 80 A block | 38216SM4003 | 1
Electrical load detector | 38255S5A003 | 1
Fuse, 40 A block | 38212SM4003
Fuse, 40 A block, other version | 38231S04961
Small fuse, 10 A | 9820041000
Small fuse, 15 A | 9820041500
Small fuse, 20 A | 9820042000
Small fuse, 30 A | 9820043000
Fuse, 50 A block | 38213SM4003 | 1
@fuseBoxCabin
Fuse box | 38200SAAJ01 | 1
Fuse puller | 38235SX8003 | 1
Small fuse, 7.5 A | 9820040750
Small fuse, 10 A | 9820041000
Small fuse, 15 A | 9820041500
Small fuse, 20 A | 9820042000
Fuel pump relay | 39794SDA004 | 1
Engine control relay | 39794SDA902 | 1
Remote locking receiver | 38385S9AG21 | | | 38385SAAG01
@fuseCover
Fuse cover | 77592SAA000ZA | 1
@horn
Horn, low note | 38100SAAJ02 | 1
Bracket | 38101SAAJ00 | 1
@brakeSwitch
Brake light switch | 36750SMA013 | 1 | | 36750SMA003
@wiperMotor
Motor | 76505SAAE11
Rod A | 76540SAA004
Rod B | 76550SAA004
Link frame | 76530SAA004
Wiper linkage A | 76520SLA004 | | | 76520SAA004
@washerBottle
Bottle | 76840SAAE14 | 1
Cap | 76802SAA004 | 1
Pump, windscreen | 76806SAAE01 | 1
Pump, rear window | 76806SE0J01 | 1
Windscreen washer jet | 76810SAAE01
Rear washer hose | 76825SAA004
@srsUnit
Airbag control unit | 77960SAAE81 | 1
@impactSensor
Front sensor, right | 77930SELN81 | 1
Front sensor, left | 77940SELN81 | 1
Side sensor | 77970SAAN92 | 2
@airbag
Driver's airbag | 06770SAAG20ZC | 1 | | 06770SAAG81ZC
Passenger's airbag | 06780SAAE80ZA | 1
Cable reel behind the wheel | 77900SAAG51 | 1
@sideAirbag
Side airbag, right (driver's seat) | 06783S6AG80ZE | 1
Side airbag, left (passenger's seat) | 06788S6AG80ZE | 1
@pretensioner
Front belt with reel, right | 81450SAAE11ZA | 1
Front belt with reel, left | 81850SAAE11ZA | 1
Buckle, right front | 81455SAAG11ZA | 1
Buckle, left front | 81855SAAG21ZA | 1
@seatBelts
Front belt with reel, right | 81450SAAE11ZA | 1
Front belt with reel, left | 81850SAAE11ZA | 1
Buckle, right front | 81455SAAG11ZA | 1
Buckle, left front | 81855SAAG21ZA | 1
Rear belt, right | 82450SAAG01ZA | 1
Rear belt, left | 82850SAAG01ZA | 1
Rear belt, middle | 82480SAAG01ZA | 1
Buckle, right rear | 82455SAA004ZA | 1
Buckle, left rear | 82855SAAG01ZA | 1
@doorHinges
Front right, upper | 67410S3N003ZZ | 1
Front right, lower | 67420S3N003ZZ | 1
Front left, upper | 67450S3N003ZZ | 1
Front left, lower | 67460S3N003ZZ | 1
Rear right, upper | 67910S5A003ZZ | 1
Rear right, lower | 67920S5A003ZZ | 1
Rear left, upper | 67950S5A003ZZ | 1
Rear left, lower | 67960S5A003ZZ | 1
@checkStrap
Front right | 72340SAAJ01 | 1
Front left | 72380SAAJ01 | 1
Rear right | 72840SAAJ01 | 1
Rear left | 72880SAAJ01 | 1
@striker
Striker | 72135S5A003
@acLabel
Air conditioning caution label | 80050SP0000 | 1
@beltAdjuster
Height adjuster | 81460S4KA02ZD | 2
Cover | 81461S4KA02ZD | 2
@steering
Wheel, grey trim | 78501SAAJ61ZA | 1
Centre bolt | 90161SV4003 | 1
Audio switch | 35880SAAG02 | 1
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
Instrument panel | 78120SAAD22 | 1 | The list also has 78120-SAA-C22. Which one this car has is not known
Lens | 78156SAA601 | 1
Hood over the instruments | 77200SAA003ZA
Panel round the instruments | 77210SAA003ZF
Lower surround | 77215SAA003ZA
Visor of the instrument panel | 78155SAA601
@pedals
Accelerator pedal | 17800SAA023 | 1
Accelerator cable | 17910SAAE14 | 1
Brake pedal | 46600SEL003 | 1
Clutch pedal | 46900SAA013 | 1
Rubber for the brake and clutch pedals | 46545538010 | 2
@lever
Boot for the lever | 83414SAA003ZC | 1
@console
Console, grey | 83403SAAG02ZA | 1
Cover for the handbrake | 83442SAA003ZA | 1
Aux socket | 39112SAAJ02ZA | 1
Power socket | 39620SAAG01
Ashtray | 77700S2H003ZC
Cap | 83402SAA003ZA
Knob of the cigarette lighter | 39610SAA003 | | The list calls it only a knob
@dash
Dash panel | 77103SAA010ZC | 1
Centre vents | 77610SAA013ZC | 1
Vent, driver's end | 77620SAA003ZA | 1
Vent, passenger's end | 77630SAA003ZA | 1
Lower cover, driver's side | 77305SAA003ZB | 1
Lower cover, passenger's side | 77345SAA003 | 1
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
Lid | 77510SAA003ZA | 1
Stay | 77511SAA003 | 1
Rubber stop | 77506SAA003 | | The list also has a stop B, 77507-SAA-003
Striker | 77541SAA000 | 1
Pen holder | 77512SAA003ZA
@gloveInner
Inner box | 77515SAA003ZA | 1
@seats
Seat frame, right (driver's seat) | 81136SAAE32 | 1
Seat frame, left (passenger's seat) | 81536SAAG01 | 1
Headrest, grey | 81140SAAG02ZA | 2
Backrest frame, right (driver's seat) | 81126SAAQ32
Backrest frame, left (passenger's seat) | 81526SAAQ32
Backrest cover with padding, right | 81122SAAE32ZA | | Side airbag in this seat: only the cover made for it
Backrest cover with padding, left | 81522SAAG32ZA | | Side airbag in this seat: only the cover made for it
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
@seatFootCovers
Driver's seat, front inner | 81194SAAG01ZA | 1
Driver's seat, front outer | 81197SAAG01ZA | 1
Driver's seat, rear inner | 81196SAAG01ZA | 1
Driver's seat, rear outer | 81195SAAG01ZA | 1
Passenger's seat, front inner | 81594SAAG01ZA | 1
Passenger's seat, front outer | 81597SAAG01ZA | 1
Passenger's seat, rear inner | 81596SAAG01ZA | 1
Passenger's seat, rear outer | 81595SAAG01ZA | 1
@magic
Lock, right backrest | 82220SAAG01ZA | 1
Lock, left backrest | 82620SAAG01ZA | 1
Striker for the backrest | 82225SAA003
Headrest | 82140SAAR01ZA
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
@mapLamp
Lens, one side | 34401S5A003 | 1
Lens, other side | 34402S5A003 | 1
Base, grey | 34403S5A013ZA | 1
Bulb | 04110SWA305 | | Listed once for all lamps in this view | 34253671003
@bonnetRelease
Lever | 74135SM4003ZA | 1
Cable | 74130SAAE02 | 1
@bonnetCatch
Bonnet lock | 74120SAAG03 | 1
@bonnetStay
Bonnet stay | 74145SAAE00 | 1
@bonnetStayClip
Bush for the bonnet stay | 91604S5A003 | 1
@bonnetSeal
Rear bonnet seal | 74144SAA000 | 1
@bonnet
Bonnet, not painted | 60100SAGH00ZZ | 1 | | 60100SAAG01ZZ
Hinge, right | 60120SAA000ZZ | 1
Hinge, left | 60170SAA000ZZ | 1
Insulation pad | 74141SAAN02 | 1
Front seal | 74142SAA000 | 1
@hingeCovers
Cover, driver's side | 74212SAAE00 | 1
Cover, passenger's side | 74222SAAE00 | 1
@cowlCover
Cover, driver's side | 74210SAAE01ZA | 1
Cover, passenger's side | 74220SAAE00ZA | 1
Lid | 74213SAAE00ZA | 1
Splash deflector | 74221SAA000
Drain valve | 74231SAA000 | 1
@wipers
Arm, driver's side | 76600SAAE01 | 1
Arm, passenger's side | 76610SAAE01 | 1
Blade, driver's side | Y766ASAA305 | 1 | | 76620SAAE01
Blade, passenger's side | Y766AS6A305 | 1 | | 76630SAAE01
Nut for the arm, 10 mm | 94001100800S | 2
Rubber, first blade | Y766AS6M003 | | | 76622SAAE01
Rubber, second blade | Y766BSAAE01 | | | 76632SAAE01
@headlamps
Headlamp, right (driver's side) | 33101SAAE52 | 1
Headlamp, left (passenger's side) | 33151SAAE52 | 1
@headlightBulb
Bulb, H4 | 33111S6DG01HE | 2 | | 33115SM4003,33115SV4G01,33115SV4003
Rubber cover behind the bulb | 33126S0A003 | 2
@sidelightBulb
Bulb, W5W | 34901S6DG01HE | 2 | | 33301SA0741
Holder, two-pin | 34303SX0003 | 2 | The list does not name the bulb, but the indicator has its own holder
@frontIndicatorBulb
Bulb, 12 V 21 W | 33303S2R003 | 2
Holder | 33303SAA003 | 2
@headlampAdjusters
Adjuster motor | 33130SJKJ01 | 2
Guide, right | 33131SAAE01 | 1
Guide, left | 33181SAAE01 | 1
@tailLamps
Lamp, right (driver's side) | 33501SAAE11 | 1
Lamp, left (passenger's side) | 33551SAAJ01 | 1
Bulb, tail and brake light, 21/5 W | 34906ST5003 | 2 | | 34906S2K003
Gasket | 33502SAA003
Bulb, 12 V 21 W | 33303S30003 | | The list gives it at three places in the lamps and does not say which | 33303S2R901
Bulb holder (W4) | 33513SAA003
Bulb holder (S2) | 33515SAA003 | 1
Bulb holder (S2), other version | 33515SAAG01
Bulb holder (S3) | 33514SAA003
@plateLamps
Lamp | 34100S60013 | 2
Lens | 34101S60013 | 2
Bulb, W5W | 34901S6DG01HE | 2 | | 33301SA0741
Housing | 34102S60003
Gasket | 34103S60003
@frontBumper
Bumper cover | 71101SAA900* | 1 | Two letters for the paint colour follow. Some colours are now replaced by 04711-SAA-900ZZ
Lower grille | 71103SAA900 | 1
Cover for the towing eye | 71104SAA900* | 1 | Two letters for the paint colour follow
Upper beam, right | 71140SAA000
Upper beam, left | 71190SAA000
Side spacer, right | 71193SAA003
Side spacer, left | 71198SAA003
@rearBumper
Bumper cover | 71501SAA900* | 1 | Two letters for the paint colour follow. Some colours are now replaced by 04715-SAA-900ZZ
Side bracket | 71505SAA000 | 2
Beam behind the bumper | 71550SAAG00ZZ
Side spacer, right | 71593SAA013 | 1
Side spacer, left | 71598SAA013 | 1
@grille
Grille base | 71121SAA901 | 1
Badge | 75700SDN000 | 1
@fuelFlap
Flap | 74480SAA000* | 1 | Two letters for the paint colour follow
Opening motor | 74700SAAJ01
@fuelCap
Fuel cap | 17670SJFE02 | 1
@tank
Tank | 17500SAA013 | 1
Strap | 17520SAA000
Pump set | 17040SAA000 | 1
Level sensor | 17630SAA003 | 1
Pump seal | 17574S3Y003 | 1
Pump locking ring | 17719S3Y003 | 1
Fuel strainer | 16010SAA000
Fuel pressure regulator | 16015SAA000
Fuel filter in the pump unit | 17516SAA000
Cover in the floor over the pump | 74660SAAJ01
Filler pipe A | 17660SAAG02
Filler pipe B | 17650SAA033
@canister
Canister | 17300SAA013 | 1
Two-way valve | 17371SAA003 | 1
@splashShield
Undertray | 74111SAAJ00 | 1
@innerFender
Arch liner, right (driver's side) | 74101SAA900 | 1
Arch liner, left (passenger's side) | 74151SAA901 | 1
Closing piece behind the wing, right | 74105SAA000 | 1
Closing piece behind the wing, left | 74155SAA000 | 1
@undertray
Cover, right | 74291SAAG00 | 1
Cover, left | 74292SAAG00 | 1
@doorTrim
Front trim, right (driver's door) | 83533SAAE13ZA | 1
Front trim, left (passenger's door) | 83583SAAE13ZA | 1
Rear trim, right | 83733SAAE22ZA | 1
Rear trim, left | 83783SAAE22ZA | 1
Window switches, driver's door | 35755SAA306 | 1 | | 35750SAAE12ZA
Window switch, other doors | 35760S6A003ZC | 3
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
@windowRegulator
Front, right (driver's door) | 72210SAAJ04 | 1
Front, left (passenger's door) | 72250SAAJ04 | 1
Rear, right | 72712SAAJ02 | 1
Rear, left | 72752SAAJ02 | 1
Rear motor, right | 72713SAAJ02 | 1
Rear motor, left | 72753SAAJ02 | 1
@doorLatch
Front, right (driver's door) | 72110SAAE02 | 1
Front, left (passenger's door) | 72152SAAE02 | 1
Rear, right | 72610SAAE01 | 1
Rear, left | 72650SAAE01 | 1
Striker | 72135S5A003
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
@doorHandle
Front, right (driver's door) | 72140SAAJ02* | 1 | Two letters for the paint colour follow
Front, left (passenger's door) | 72180SAAJ11* | 1 | Two letters for the paint colour follow
Rear, right | 72640SAAJ01* | 1 | Two letters for the paint colour follow
Rear, left | 72680SAAJ01* | 1 | Two letters for the paint colour follow
@doorHandleIn
Handle, right doors | 72120SAAJ01ZA | 2
Handle, left doors | 72160SAAJ01ZA | 2
@doorSeal
Front, right | 72310SAAE01 | 1
Front, left | 72350SAAE01 | 1
Rear, right | 72810SAAE01 | 1
Rear, left | 72850SAAE01 | 1
@doorFR
Door, not painted | 67010SAAG01ZZ | 1
Upper hinge | 67410S3N003ZZ | 1
Lower hinge | 67420S3N003ZZ | 1
Check strap | 72340SAAJ01 | 1
Glass | 73300SAAG01 | 1
Outer skin | 67111SAA315ZZ | 1
Glass channel seal | 72235SAA023 | 1
Lower guide for the glass | 72231SAAE01
Seal over the hole in the door | 72321SAA000
@doorFL
Door, not painted | 67050SAAG01ZZ | 1
Upper hinge | 67450S3N003ZZ | 1
Lower hinge | 67460S3N003ZZ | 1
Check strap | 72380SAAJ01 | 1
Glass | 73350SAAG01 | 1
Outer skin | 67151SAA315ZZ | 1
Glass channel seal | 72275SAA023 | 1
Guide for the glass | 72271SAA003 | 1
Seal over the hole in the door | 72361SAA000
@doorRR
Door, not painted | 67510SAAG01ZZ | 1
Upper hinge | 67910S5A003ZZ | 1
Lower hinge | 67920S5A003ZZ | 1
Check strap | 72840SAAJ01 | 1
Glass | 73400SAAG01 | 1
Outer skin | 67611SAA305ZZ | 1
Glass channel seal | 72735SAA013 | 1
Rear guide for the glass | 72731SAAJ01 | 1
Seal over the hole in the door | 72821SAA010
Trim in the corner of the window | 72940SAA003ZA | 1
@doorRL
Door, not painted | 67550SAAG01ZZ | 1
Upper hinge | 67950S5A003ZZ | 1
Lower hinge | 67960S5A003ZZ | 1
Check strap | 72880SAAJ01 | 1
Glass | 73450SAAG01 | 1
Outer skin | 67651SAA305ZZ | 1
Glass channel seal | 72775SAA013 | 1
Rear guide for the glass | 72771SAAJ01 | 1
Seal over the hole in the door | 72861SAA010
Trim in the corner of the window | 72980SAA003ZA | 1
@tailgate
Tailgate, not painted | 68100SAAE10ZZ | 1
Hinge | 68210SAA000ZZ | 2
Seal | 74440SAA023 | 1
Lock | 74801SAAE21 | 1
Handle | 74810S6A003 | 1
Striker | 74813SAA003 | 1
Rear wiper motor | 76710SAA014 | 1
Rear wiper arm | 76720SAA004 | 1
Rear wiper blade | 76730S2X003 | 1 | | 76730S7SJ01
H badge | 75701SAA003 | 1
Number plate trim | 74890SAA013* | | Two letters for the paint colour follow
Lock motor | 74896SAAE01 | 1
Opener cable | 74830SAA003 | 1
Protector cover | 74803SAAE01
Rear wiper cap | 76711SAA004 | 1
Cover for the rear wiper arm | 76721SAA004 | 1
Rear washer jet | 76850SAA004
Rear wiper rubber | 76632S2K004 | | | 76622S7SJ01
High brake light | 34302SAAG03 | 1
Cover for the high brake light | 34271SAAG01 | 1
Rubber stop | 74828SX0000
@gasStruts
Strut set, right | 04741SAA010 | 1
Strut set, left | 04746SAA010 | 1
@frBeam
Beam | 71130SAAJ00 | 1
@frPanel
Panel set over the radiator | 04602SAAG40ZZ
@frRail
Rail, right (driver's side) | 60810SAAE71ZZ | 1
Rail, left (passenger's side) | 60910SAAE70ZZ | 1
@frSupport
Radiator frame, complete | 60400SAAG42ZZ | 1
@frBPillar
Right (driver's side) | 63210SAA300ZZ | 1
Left (passenger's side) | 63610SAA300ZZ | 1
@frBPillarIn
Right (driver's side) | 64220SAA300ZZ | 1
Left (passenger's side) | 64620SAA300ZZ | 1
@frRoofRailIn
Right (driver's side) | 64211SAA300ZZ | 1
Left (passenger's side) | 64611SAA300ZZ | 1
@frAPillarIn
Upper part, right (driver's side) | 64121SAAE00ZZ | 1
Upper part, left (passenger's side) | 64521SAA300ZZ | 1
@frAPostIn
Right (driver's side) | 64130SAAE10ZZ | 1
Left (passenger's side) | 64530SAAE00ZZ | 1
@frSill
Right (driver's side) | 63220SAAE10ZZ | 1
Left (passenger's side) | 63620SAAE00ZZ | 1
@frSillIn
Right (driver's side) | 65140SAAE70ZZ | 1
Left (passenger's side) | 65191SAAE70ZZ | 1
@frRear
Rear panel | 66100SAAG00ZZ | 1
@frFloor
Front floor | 65100SAAE71ZZ | 1
Rear floor set | 04655SAAG03ZZ | 1
@frHousing
Right (driver's side) | 64330SAAG03ZZ | 1
Left (passenger's side) | 64730SAAE00ZZ | 1
@frRearRail
Right (driver's side) | 65610SAAG00ZZ | 1
Left (passenger's side) | 65660SAAG00ZZ | 1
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
@coolantSensor
Coolant temperature sensor | 37870PLC004 | | From a UK parts seller's page for this engine, not from Honda's list | | s
@frUpperRail
Member, right | 60614SAA300ZZ | | | | e
Member, left | 60714SAAJ00ZZ | | | | e
@frLampPanel
Panel set, right | 04601SAAG40ZZ | | | | e
Panel set, left | 04611SAAG40ZZ | | | | e
@frAPillar
Outer reinforcement, right | 63120SAAE00ZZ | | | | e
Outer reinforcement, left | 63520SAA300ZZ | | | | e
@frQuarterIn
Inner panel, right | 64300SAAG13ZZ | | | 64300SAAG03ZZ | e
Inner panel, left | 64700SAAE01ZZ | | | | e
@frGauge
Outrigger set, right | 04600SAAE02ZZ | | | | e
Outrigger set, left | 04605SAAE02ZZ | | | | e
@bootTrim
Lens of the boot lamp | 34261S5A003 | | | | e
Bulb of the boot lamp, 12 V 5 W | 34901S6DG01HE | | | 34295SJ8003 | e
Cover behind the right tail lamp | 84602SAA003ZA | 1 | | | eu
Cover behind the left tail lamp | 84652SAA003ZA | 1 | | | eu
Cover over the right damper | 84603SAA003ZA | 1 | | | eu
Cover over the left damper | 84653SAA003ZA | 1 | | | eu
Lid of the side pocket | 84604SAA003ZA | 1 | | | eu
Cap for the parcel shelf, right | 84605SAA003ZA | 1 | | | eu
Cap for the parcel shelf, left | 84655SAA003ZA | 1 | | | eu
Trim along the rear panel | 84640SAA003ZA | 1 | | | eu
@starter
Starter motor | 31200PWAG01 | | Read the number on the old one | | e
Starter motor, other version | 31200PWAG51 | | Read the number on the old one | | e
@centreMirror
Holder | 76403SAA000 | | | | eu
@toolKit
Tool set | 89000SAA000 | | | | eu
Tool bag | 84702ST5000 | | | | eu
Wheel wrench | 89211S05003 | | | | eu
Jack | 89310S5A013 | | | | eu
Jack handle | 89320S2G003 | | | | eu
@gateTrim
Lower trim | 84440SAA003ZA | | | | eu
@gbBall
Steel ball, 5/16 in | 9621110000 | 2 | | | n
@gbFiller
Filler plug, 20 mm | 9280020000 | 1 | | | n
@gbJointBolt
Flange bolt, 8 x 40 mm | 957010804008 | 14 | | | n
@gbDowel14,gbDowelEngine
Dowel, 14 x 20 mm | 9430114200 | | Two between the cases, two to the engine | | n
@gbCableBracketBolt
Flange bolt, 8 x 45 mm | 957010804508 | 3 | | | n
@gbBreatherBracketBolt
Flange bolt, 6 x 12 mm | 957010601208 | 1 | | | n
@gbRoller
Roller, 4 x 19.8 mm | 9622040198 | 1 | | | n
@gbRollerBolt
Flange bolt, 6 x 8 mm | 957010600808 | 1 | | | n
@gbShiftCoverBolt
Flange bolt, 6 x 20 mm | 957010602008 | 4 | | | n
@gbDowel8
Dowel, 8 x 10 mm | 9430108100 | 2 | | | n
@gbVssBolt
Flange bolt, 6 x 20 mm | 957010602008 | 1 | | | n
@gbConeRing
Tapered cone ring | 23647PLW000 | 1 | | | eu
@gbWasher36
Spring washer, 36 mm | 23927PL3000 | 1 | | | eu
@gbWasher26
Spring washer, 26 mm | 23928PL3000 | 1 | | | eu
@gbIdlerShaft
Reverse gear shaft | 23261PL3000 | 1 | | | eu
@gbOilGuideM
Oil guide plate, gearbox case | 21104PHR000 | 1 | | | eu
@gbOilGuideC
Oil guide plate, clutch case | 21103PLW000 | 1 | | | eu
@gbGutter
Oil gutter plate | 21211PWL000 | 1 | | | eu
@gbDrain
Drain plug, 14 mm | 90081PB6000 | 1 | | | eu
@gbSealingScrew
Sealing screw, 32 mm | 90081PX5000 | 1 | | | eu
@gbShiftArm
Shift arm | 24411PWL010 | 1 | | 24411PWL000 | eu
@gbSelectSpring
Select return spring | 24464PLW000 | 1 | | | eu
@gbSelectSpringCollar
Spring collar | 24466PHR000 | 1 | | | eu
@gbSelectSpringPlate
Spring plate | 24467PLW000 | 1 | | | eu
@gbSelectLever
Select lever | 24460PWL000 | 1 | | | eu
@gbShiftLever
Shift lever on the gearbox | 24470PWL000 | 1 | | | eu
@gbShiftCover
Shift arm cover | 21500PWL000 | 1 | | | eu
@gbDustCover
Dust cover | 24475PWL000 | 1 | | | eu
@gbBreather
Breather tube | 21322PWL010 | 1 | | | eu
@gbWasherArm,gbWasher8
Conical spring washer, 8 mm | 90412679000 | 1 | | | eu
@gbCotterPin
Split pin, 2.0 x 18 mm | 9420120180 | 3 | Two at the gearbox, one at the gear lever | | n
@gbForkBoot
Release fork boot | 22841PWL000 | 1 | | | eu
@gbReleaseFork
Release fork | 22821PWL000 | 1 | The fork differs by where the car was built. The VIN tells | | eu
@gbReleaseForkBolt
Release fork bolt | 22825PX5A00 | 1 | | | eu
@gbReleaseSpring
Release fork spring | 22835PWL000 | 1 | | | eu
@gbBleeder
Bleed screw | 43352568003 | 1 | | | eu
@gbBleederCap
Bleed screw cap | 43353SD5003 | 1 | | | eu
@gbSlaveORing
Seal ring, one of two | 46943S5A003 | 1 | The other: 46949-S5A-003. Match the old one | | eu
@gbRollPin
Roll pin | 46931S5A003 | 2 | | | eu
@gbCableWasher
Shift cable washer, 1.6 mm | 90555SF1000 | | | | eu
Shift cable washer, 0.5 mm | 90556SF1000 | | | | eu
Select cable washer, 0.5 mm | 90558SF1000 | | | | eu
`

/** Bolts, screws and clips with a mark on the car: id in fixings.ts without number and side | number */
export const FIXING_NUMBERS = `
oil-drain | 90009PY3000
cover-f | 90011PWA000
cover-r | 90011PWA000
coil-rear | 957010602508
coil-front | 957010602508
disc-screw | 93600060140H
caliper-bolt | 45240SC2003
bracket-bolt | 90107SM4000
hose-banjo | 46462SE0000
rear-hub | 90163SAA000
strut-nut | 90213SAA000
arm-front | 90118SAAJ00
ball-joint | 90363S47000
bar-clamp | 957010801808
subframe-front | 90160SAA000
subframe-rear | 90118SAA000
rear-damper-lower | 90172SAA010
tank-strap | 17525SAA003
exhaust-joint | 18231SR3A22
belt-idler | 38946PWA000
tail-nut | 9405005080
door-front-clip | 91560S84A01
door-rear-clip | 91560S84A01
fuel-flap | 93913153G0
air-lid | 17217P2J300
filter-holder | 90015PH1013
egr-bolt-front | 957010802508
egr-bolt-rear | 957010802508
pan-front-m8 | 957010803508
console-rear | 90137SH3000
console-front | 91560SAAJ01
hand-bolt-front | 934020802008
hand-bolt-rear | 934020802008
hand-switch-screw | 9390334210
liner-clip | 91501S04003
bonnet-pad | 91501STK003
lamp-side | 90101SAA003
rear-top-bolt | 90149SAA003
wiper-nut-driver | 94001100800S
wiper-nut-passenger | 94001100800S
battery-clamp-front | 9405006080
battery-clamp-rear | 9405006080
washer-bolt | 934050601608
engine-cover | 90001PWA000
track-rod | 9403010080
link-top | 90002S10000
link-low | 90212SA5003
axle-pivot | 90185SAA020
damper-top | 90364SG0004
exhaust-mid | 90212SA5003
hand-guide-bolt | 934020802008
rear-window | 957010601008
front-latch | 93600060280A
rear-latch | 93600060280A
striker-front | 90120SV4000
striker-rear | 90120SV4000
strap-front | 90141S04000
centre-bolt | 90133SM4003
hv-resistor | 79121SW5003
hinge-bonnet | 90108S0A003
bonnet-hinge | 90108S0A003
gate-wiper-nut | 94001060800S
gate-wiper-motor | 934010601608
rail-nut | 9405006080
glass-front | 957010601608
glass-rear | 957010601608
gate-latch | 90107S2G003
gate-strut | 90106SAA000
strut-body | 90106SAA000
column-cover | 938930501408
column-nut | 90361SR3000
column-bolt | 934030802008
joint-bolt-upper | 90135SZT000
joint-bolt-lower | 90135SZT000
wheel-bolt | 90161SV4003
airbag-nut | 90321SP0A80
srs-bolt | 90137S84A01
`
