/**
 * Torques by card. Every figure was read on the page named in the last-but-one place, from a third-party copy of Honda's workshop manual
 * for 2002 to 2005 cars; the full page name is SAA2E + that key. No page of that manual is dated 2008.
 * US08 and picture numbers: Honda's 2008 manual for the US car (Fit, 1.5), where the bolt or the part has the same number as on this car. Seven digits are the number of its picture, G0 before them. Nothing here is a typical or worked-out value.
 *
 * @card,card
 * what | value | thread | how to tighten | page | fixing (its id without number and side) | same bolt in rebuild.ts FASTENERS | tool | e: read for a part that differs from this car's, shown as "Estimated"
 *
 * A bolt for which two pages of the manual differ (or the European and the US one, for the same bolt) has both figures in one sentence, and both pages. rebuild.ts says the same.
 * {29} is 29 N·m, {49-59} a range; the lbf·ft are worked out on screen. A value that starts with a word is not an answer: it says why there is none.
 * Bolts that have a mark on the car keep their figure in fixings.ts, gearbox bolts in rebuild.ts: torques.test.ts fails when one differs from here.
 */
export const TORQUES = `
@head,headGasket
Cylinder head bolts | {29}, then a further 130° | | Oil the threads and under the heads. In the manual's order, slowly. If a bolt makes a noise, loosen it and start it again from the first step. New head gasket. | 90A14600000000KCAT00
@cam,chain
Camshaft sprocket bolt | {56} | | Hold the camshaft with an open-ended spanner. | 90A14600000000KCAT00
@rocker
Rocker shaft bolts | {29} | | Oil the threads and flange. Two turns at a time, in the manual's order. | 90A14666300000KCAT00
@rod
Connecting rod bolts | {9.8}, then a further 90° | | Oil the threads and flange. | 00A18316600000KCAT00
@bearingBridge,crank
Main bearing bridge bolts | {25}, then a further 40° | | Oil the threads and flange. In the manual's order. | 00A18316600000KCAT00
@pulley,crank
Crankshaft pulley bolt | {54}, then a further 90° | | With a new bolt or a new crankshaft: first {177}, loosen it, then {54} and 90°. Hold the pulley. No impact wrench. | 00A14673217531KDAT00
@valveCover
Valve cover bolts | {12} | | In two or three steps, the last one in the manual's order. | 90A14600017811KCAT00 | cover-f,cover-r,cover-end
@sump
Drain plug | {39} | | Do not overtighten. New washer. | 00A32200043701KBAD01 | oil-drain
Oil pan bolts | {12} | 6 mm | In two or three steps, in the manual's order. New gasket. | 00A18300043401KCAT00 | pan-front,pan-rear
Long bolt beside the gearbox | {24} | 8 mm | First in the manual's order. | 00A18300043401KCAT00 | pan-front-m
@oilFilter
Filter, Japanese make, ¾ turn | {12} | | Oil the rubber seal. The make and the turn are printed on the filter. | 00A32200043301KBAT00
Filter, Japanese make, ⅞ turn | {22} | | Oil the rubber seal. | 00A32200043301KBAT00
Filter, French make, ¾ turn | {22} | | Oil the rubber seal. | 00A32200043301KBAT00
Threaded holder for the filter | {74} | | Only when a new holder goes in. | 00A32200043311KBAT00 | filter-holder
@plugIn,plugEx
Spark plugs | {18} | | A little anti-seize on the threads. Finger-tight first. | MAA26100055901MAAT00 | spark-in,spark-ex
@coils,coilsFront,coilsRear
Coil bolts | {9.8} | 6 x 1.0 mm | | 90A26100034101KDAD01 | coil-front,coil-rear
@injectors
Fuel rail nuts | {12} | | New O-rings, with clean engine oil. | 95A20326927801KBAD01 | rail-nut
@throttle
Throttle body nuts and bolts | No torque found
@purgeValve
Purge valve screws | {6} | | | US08 5454903 | | | | e
@airbox
Air cleaner bolt | {12} | | | M3A20336312601KBAD01
@egr
EGR valve bolts | {21} | | New gasket. Given for another version of this valve. | 07A20323525401KBAD01 | egr-bolt-front,egr-bolt-rear
EGR passage nuts | {24} | 8 x 1.25 mm | New gasket. Honda 2008 US manual, same passage. | US08 5454404
@o2Front
Sensor | {44} | | | 07A20326931311KBAD01
@o2Rear
Sensor | {44} | | | 07A20326931312KBAD01
@alternator
Lock bolt | {24} | 8 x 1.25 mm | | 07A14100012901KBAD02 | alternator-lock
Mounting bolt | {44} | 10 x 1.25 mm | | 07A14100012901KBAD02 | alternator-mount
Cable nut | {8} | 6 x 1.0 mm | | 07A14100012901KBAD01 | alternator-cable
Pulley locknut | {111} | | | 00A14100012901LAAT00
@belt
Idler pulley bolt | {24} | 8 x 1.25 mm | Honda 2008 US manual, same bolt. | US08 586005 619001 | belt-idler
@starter
Mounting bolt, 10 mm | {44} | 10 x 1.25 mm | | 07A46500056901KBAD01 | starter-bolt-10
Mounting bolt, 12 mm | {64} | 12 x 1.25 mm | | 07A46500056901KBAD01 | starter-bolt-12
Cable nut | {9} | 8 x 1.25 mm | | 07A46500056901KBAD01 | starter-cable
@acPipes
Hose bolts at the compressor | {9.8} | 6 x 1.0 mm | New O-rings, with refrigerant oil. | 07G10110100000KBAD01
@compressor
Mounting bolts | Two figures: {22} or {24}. Check your manual. | 8 x 1.25 mm | Honda gives both again in its 2008 US manual, for the same bolt. | 07G10110100000KBAD02 95A18223800000KCAD09
Pipe bolts | {9.8} | 6 x 1.0 mm | New O-rings, with refrigerant oil. | 07G10110100000KBAD01
Clutch centre bolt | {17.6} | | | 00G10110112011LAAD01
@engineMount
Bracket at the timing chain end, bolts | {49} | 10 x 1.25 mm | Before the nuts. | 95A18223800000KCAD19 | mount-right
Bracket at the timing chain end, nuts | {39} | 10 x 1.25 mm | After the bolts. | 95A18223800000KCAD19 | mount-right-arm
Bracket at the timing chain end, upper nut | {74} | 12 x 1.25 mm | | 95A18223800000KCAD18 | mount-right-mid
Front stopper, long bolt into the bracket | {64} | 12 x 1.25 mm | Honda 2008 US manual, same bolt. Check your manual. | US08 557001 | mount-front-mid
Front stopper, nut on the long bolt | {54} | 12 x 1.25 mm | New nut. Honda 2008 US manual, same bolt. | US08 557001
Front stopper bolts | {39} | 10 x 1.25 mm | | 01E34150100000KCAD04 | mount-front-body,mount-front-gear | frontMount
Rear mount bracket to the gearbox | {44} | 10 x 1.25 mm | | 01E34150100000KCAD06 | mount-rear-gear | rearBracket
Rear mount to the subframe | {44} | 10 x 1.25 mm | | 01E34150100000KCAD08 | mount-rear | rearMountSubframe
Rear mount, long bolt through it | Two figures: {59} or {69}. Check your manual. | 12 x 1.25 mm | Honda's 2008 US manual gives {69} and a new bolt, for the same bolt. | 01E34150100000KCAD06 K0F18100057111KCAD05 | mount-rear-long | rearMount
Gearbox end, long bolt through the rubber | {44} | 10 x 1.25 mm | | 01E34150100000KCAD14 | mount-top-long | topMountThrough
Gearbox end, two nuts and the short bolt | Two figures: {39} or {49}. Check your manual. | 10 x 1.25 mm | Honda's 2008 US manual gives {49} and new nuts, for the same nuts. | 01E34150100000KCAD14 95A18223800000KCAD06 | gearbox-mount,mount-top-short | topMountNut
@oilPump
Pump to the block, bolts | {9.8} | 6 x 1.0 mm | Honda 2008 US manual, same pump. New O-ring. | US08 5454369
Strainer, bolts and nuts | {9.8} | 6 x 1.0 mm | Honda 2008 US manual, same pump. New gasket. | US08 5454369
Pump cover screws | {6} | 6 mm | Honda 2008 US manual, same pump. | US08 5454364
Plug over the relief valve | {39} | | Honda 2008 US manual, same plug. | US08 5454364
@exhaustManifold
Manifold to the cylinder head, bolts and nuts | {44} | 10 x 1.25 mm | New bolts, nuts and gasket. | US08 660001 | | | | e
Bracket bolts | {24} | 8 x 1.25 mm | | US08 660001 | | | | e
Cover bolts | {9.8} | 6 x 1.0 mm | | US08 660001 | | | | e
@chainCase
Bolts, 8 mm | {31} | 8 x 1.25 mm | | US08 586004 | | | | e
Bolts, 6 mm | {12} | 6 x 1.0 mm | | US08 586004 | | | | e
@waterPump
Pump bolts | {12} | 6 x 1.0 mm | | US08 618001 | | | | e
Pulley bolts | {14} | 6 x 1.0 mm | | US08 619001 | | | | e
@thermostat
Cover bolts | {12} | 6 x 1.0 mm | | US08 649002 | | | | e
@intake
Manifold to the cylinder head | {24} | 8 x 1.25 mm | | US08 575001 | | | | e
@chain
Tensioner arm pivot bolt | {22} | 8 x 1.25 mm | | US08 586002 | | | | e
Chain guide bolts | {12} | 6 x 1.0 mm | | US08 586002 | | | | e
Tensioner bolt | {12} | 6 x 1.0 mm | | US08 586003 | | | | e
@catalyst
Sprung bolts at the front | {22} | 8 x 1.25 mm | New gasket and bolts. A little at a time, from side to side. Check your manual. | 95A18223800000KCAD08 | exhaust-front
Nuts at the rear | {31} | 10 x 1.25 mm | New self-locking nuts and a new gasket. Check your manual. | 95A18223800000KCAD08 | exhaust-mid
@exhaust,rearSilencer
Rear joint, sprung bolts | {22} | 8 x 1.25 mm | New gasket and bolts. A little at a time, from side to side. From Honda's fitting sheet for the US car. | US AII 37490 | exhaust-joint
Heat shield bolts and nuts | {9.8} | 6 x 1.0 mm | Honda 2008 US manual, same bolts. | US08 5454384 5454835
@battery,batteryTray
Battery base bolts | {22} | 8 x 1.25 mm | | 01E34150100000KCAD20 | | batteryTray
@flywheel
Flywheel bolts | {118} | 12 x 1.0 mm | Finger-tight, then crosswise in several steps. | 01E34116300000KBAD13 | | flywheel
@clutch
Pressure plate bolts | {25} | | Finger-tight, then crosswise in several steps. | 01E34116300000KBAT00 | | pressurePlate
Gearbox to engine bolts | {64} | 12 x 1.25 mm | | 01E34150100000KCAD02 | | engineJoint
@gearCase
Gearbox to engine bolts | {64} | 12 x 1.25 mm | | 01E34150100000KCAD02 | | engineJoint
Casing joint bolts | {27} | 8 x 1.25 mm | Finger-tight, then crosswise in several steps, in the manual's order. | 91E34150700000MBAT00 | gearbox-joint | joint
Drain plug | {39} | | New washer. | 01E34100041701MDAD01 | gearbox-drain | drain
Filler plug | {44} | | New washer. | 01E34100041701MDAD01 | gearbox-filler | filler
@gbDrain
Drain plug | {39} | | New washer. | 01E34100041701MDAD01 | gearbox-drain | drain
@gbFiller
Filler plug | {44} | | New washer. | 01E34100041701MDAD01 | gearbox-filler | filler
@gbJointBolt
Casing joint bolts | {27} | 8 x 1.25 mm | Finger-tight, then crosswise in several steps, in the manual's order. | 91E34150700000MBAT00 | gearbox-joint | joint
@gbSealingScrew
Sealing screw | {25} | | Liquid gasket on the thread. | 01E34150100000LCAD02 | gearbox-sealing | sealingScrew
@gbSetScrew
Set screws | {22} | | New washers. | 01E34150100000LCAD02 | | setScrew
@reverseSwitch
Switch | {29} | | New washer. Given for the switch with the older number. | 01E34100014001FEAD01 | | reverseSwitch
@gbShiftCoverBolt,gbShiftCover
Shift arm cover bolts | {12} | 6 x 1.0 mm | | 01E34150100000LCAD02 | shift-cover | shiftCover
@gbReverseForkBolt,gbReverseFork
Reverse shift fork bolts | {15} | 6 x 1.0 mm | | 01E34150100000LCAD01 | | reverseFork
@gbLockCamBolt,gbLockCam
Reverse lock cam bolts | {15} | 6 x 1.0 mm | | 01E34150100000LCAD01 | | lockCam
@gbBolt8,gbPiece5R
Shift piece bolt | {31} | 8 x 1.0 mm | | 01E34150354901MFAD01 | | piece5R
@gbBoltArm,gbShiftArm
Shift arm bolt | {31} | 8 x 1.25 mm | The manual prints only 3.2 kgf·m here. | 01E34150339122MFAD01 | | shiftArm
@gbRollerBolt,gbRoller
Roller bolt | {9.8} | 6 x 1.0 mm | | 01E34150339122MFAD01 | | roller
@gbVssBolt,gbVssBody
Speed sensor bolt | {9.8} | | | 01E34150100000LCAD01 | | speedSensor
@gbBreatherBracketBolt,gbBreatherBracket
Bracket bolt | {12} | 6 x 1.0 mm | | 01E34150100000LCAD01 | | breatherBracket
@gbLocknut,countershaft,gbCountershaft
Countershaft locknut | {108}, loosen, then {108} again | 22 mm, left-hand | New nut. Stake its tab into the groove. | 01E34150200000LDAT00 | | locknut
@gbFinalBolt,gbFinalGear,diff
Final driven gear bolts | {101} | 10 x 1.0 mm, left-hand | Crosswise, in several steps. | 01E34150727002KBAD01 | | finalGear
@gbCableBracketBolt,gbCableBracket
Cable bracket bolts | {27} | 8 x 1.25 mm | | 01E34150100000KCAD17 | | cableBracket
@gbLowerPlateBolt,gbLowerPlate
Cover bolts | {12} | 6 x 1.0 mm | | 01E34150100000KCAD05 | | lowerPlate
@gbHanger
Hanger bolts | {27} | 8 x 1.25 mm | | 91E34150700000MBAT00 | gearbox-hanger | joint
@gbMountStud
Nuts on the studs | Two figures: {39} or {49}. Check your manual. | 10 x 1.25 mm | Honda's 2008 US manual gives {49} and new nuts, for the same nuts. | 01E34150100000KCAD14 95A18223800000KCAD06 | gearbox-mount | topMountNut
@gbReleaseForkBolt,gbReleaseFork
Release fork bolt | No torque found
@gbFluidBolt,gbFluidDamper,gbFluidBracket
Bracket to the side of the gearbox | {22} | 8 x 1.25 mm | | US08 1303002 | | | | e
Damper to its bracket | {9.8} | | | US08 1303002 | | | | e
@gbBanjoBolt
Banjo bolt | {29} | | Two new sealing washers. | US08 1303002 | | | | e
@gbSlaveBody
Mounting bolts | {22} | 8 x 1.25 mm | | 01E34150100000KCAD19 | | slave
Bleed screw | {8} | | Do not go over it. | 01E34116317081KBAT00 | | bleeder
@gbBleeder
Bleed screw | {8} | | Do not go over it. | 01E34116317081KBAT00 | | bleeder
@gbHeatCoverBolt,gbHeatCover
Heat cover bolts | {9.8} | 6 x 1.0 mm | The two upper ones first, then the lower one. | 00E16226600000KCAD02 | | heatCover
@clutchFluid
Clutch master cylinder nuts | {13} | 8 x 1.25 mm | New O-ring. | 01E34116317031LAAD01 | | masterNuts
@lever
Lever housing bolts | {22} | 8 x 1.25 mm | | 01E34150339122KBAD01 | lever-bolt | leverHousing
Gear knob | {8} | | | 01E34150339122KBAD01
Cable bracket under the lever, nuts | {9.8} | 6 x 1.0 mm | | US08 5454953 | | | | e
@driveshaft,gbOuterJoint
Driveshaft nut | {181} | 22 x 1.5 mm | New nut, a little engine oil on its seat. Then stake its shoulder against the shaft. | 00B20200036401KBAD01 | spindle-nut | spindle
Lower ball joint nut | {49-59} | 12 x 1.25 mm | To the lower figure, then only on to the next pin hole. Never loosen it to line up. New nut and lock pin. | 00E16226600000KCAD01 | ball-joint | lowerArm
@brakeF
Caliper bolts | {22} | 8 x 1.0 mm | | 00D14300014711LAAD01 | caliper-bolt
Caliper bracket bolts | {108} | 12 x 1.25 mm | | 00D14300014711LAAD01 | bracket-bolt
Brake hose bolt | {34} | | Two new sealing washers. | 00D14300014751KBAD05 | hose-banjo
Bleed screw | {8} | | | 00D14300014711LAAD01
Disc screws | {9.8} | 6 x 1.0 mm | | 00B20200036401KBAD05 | disc-screw
Splash guard screws | {6} | 5 mm | | 00B20200036401KBAD01
Driveshaft nut | {181} | 22 x 1.5 mm | Only to take the hub off. New nut, a little engine oil on its seat. Then stake its shoulder against the shaft. | 00B20200036401KBAD01 | spindle-nut | spindle
@brakeR
Caliper bolts | No torque found: the manual covers rear drums | 8 x 1.0 mm | They have the same number as the front caliper bolts, which take {22}.
Bracket and hub bolts | No torque found: the manual covers rear drums
Bleed screw and hose bolt | No torque found: the manual covers rear drums | | They have the same numbers as at the front, where the bleed screw takes {8} and the hose bolt {34}.
@brakePipes
Pipe unions | {15} | | | 00D14300014751MAAD01
Front hose to caliper | {34} | | Two new sealing washers. | 00D14300014751KBAD05 | hose-banjo
Front hose bracket, at the damper | {22} | 8 x 1.25 mm | | 00B20200036401KBAD03
@servo
Master cylinder nuts | {15} | | New rod seal, with the grease from the seal kit. | M0D14300014781KDAD02
Pipe unions | {15} | | | M0D14300014781KDAD02
@wheel
Wheel nuts | {108} | | In a cross pattern. | 00B20200036401KBAD02 | wheel-front,wheel-rear | wheel
@brakePipeNuts
Brake pipe nuts | {15} | | | 00D14300014751MAAD01
@absUnit
Pipe unions | {15} | | | 00D14300014751MAAD01
@absFront
Sensor bolt | {9.8} | 6 mm | | 06D10600065301KBAD01
@absRear
Sensor bolt | {9.8} | 6 mm | | 06D10600065301KBAD02
@handbrake
Lever bolts | {22} | 8 x 1.25 mm | Given for cars with rear drums. | 00D00060845111KBAD01 | hand-bolt-rear
Cable clamp nuts | {22} | 8 x 1.25 mm | Given for cars with rear drums. | US08 5456043
Cable guide bolt | {22} | 8 x 1.25 mm | Honda 2008 US manual, same guide and bolt. | US08 5456043 | hand-guide-bolt
@strut
Top nut | {44} | | With the weight of the car on the wheel. | 00B20200019101KBAD03 | strut-top
Damper to hub nuts | {69} | 12 x 1.25 mm | With the weight of the car on the wheel. | 00B20200019101KBAD02 | strut-nut
Damper shaft nut, strut taken apart | {34} | 12 x 1.25 mm | Hold the shaft with a hex key. The spring must be held by a compressor. | 00B20200019101KBAD09
@lowerArm
Front bolt | {69} | 12 x 1.25 mm | New bolt. With the weight of the car on the wheel. | 00B20200037701KBAD02 | arm-front
Rear bolt, also holds the subframe | {93} | 14 x 1.5 mm | New bolt. | 00B20200037701KBAD02 | subframe-rear | subframe
Ball joint nut | {49-59} | 12 x 1.25 mm | To the lower figure, then only on to the next pin hole. Never loosen it to line up. New nut and lock pin. | 00B20200037701KBAD01 | ball-joint | lowerArm
@subframe
Subframe bolts | {93} | 14 x 1.5 mm | New bolts. | 90J20170700000KBAD01 | subframe-front | subframe
Anti-roll bar clamps | Two figures: {22} or {34}. Check your manual. | 8 x 1.25 mm | Honda's European manual gives {22} and its 2008 US manual {34}, for the same bolts and clamps. If yours does not say, ask a Honda dealer. | 00B20200056851KBAD01 US08 5455902 | bar-clamp
Anti-roll bar link, upper nut | {29} | 10 x 1.25 mm | New nut. Hold the pin with a hex key. | 00B20200056861KBAD03 | | stabilizer
Anti-roll bar link, lower nut | {38} | 10 x 1.25 mm | New nut. Hold the pin with a hex key. Tighten it again after 5 minutes of driving. | 00B20200056861KBAD03
@rack
Track rod end nut | {43} | 10 x 1.25 mm | New split pin. | K0F18100057111KCAD09 | | trackRod
Inner track rod to the rack | {74} | | New lock washer, then stake it. | 21F18100057111LAAD01
Rack clamp bolts | {44} | 10 x 1.25 mm | | 01E34150100000KCAD10 | | steeringClamp
Rack bracket, short bolts | {49} | 10 x 1.25 mm | | 01E34150100000KCAD09 | | steeringShort
Rack bracket, long bolts | Two figures: {39} or {49}. Check your manual. | 10 x 1.25 mm | | 01E34150100000KCAD09 K0F18100057111KCAD03 | | steeringLong
Track rod locknut | {44} | 12 x 1.25 mm | Hold the track rod end. Have the tracking checked. Honda 2008 US manual, same nut. | US08 5455872 5455848
Rack guide locknut | {44} | | Hold the screw still: it sets the play of the rack. Honda 2008 US manual, same nut and screw. | US08 5455751
@eps
Motor bolts | {20} | 8 x 1.25 mm | One after the other, a little at a time. New O-ring. | 00F18100025145KBAD01
Column joint bolts | {28} | 8 x 1.25 mm | | 00F00000057101KDAD02 | joint-bolt-upper,joint-bolt-lower
Column to the body, bolts | {22} | 8 x 1.25 mm | | 00F00000057101KDAD01 | column-bolt
Column to the body, nuts | {13} | 8 x 1.25 mm | | 00F00000057101KDAD01 | column-nut
@steering
Centre bolt | {39} | | New bolt. | K0F00000057161KCAD03 | wheel-bolt
Column joint bolts | {28} | 8 x 1.25 mm | | 00F00000057101KDAD02 | joint-bolt-upper,joint-bolt-lower
@rearBeam
Beam to bracket bolts | {69} | 12 x 1.25 mm | With the weight of the car on the wheels. | 00B44100013601KBAD04
Support bracket bolts | {29} | 10 x 1.25 mm | | 00B44100057298KBAD01
Weight on the beam | {9.8} | 6 x 1.0 mm | | 00B44100022501KBAD01 | beam-weight
Hub bolts | No torque found: the manual covers rear drums | 10 x 1.25 mm | | | rear-hub
@rearSpring
Damper, top nut | {29} | 10 x 1.25 mm | Hold the shaft with a hex key. With the weight of the car on the wheel. | 00B44100019102KBAD08
Damper, lower bolt | {54} | 10 x 1.25 mm | With the weight of the car on the wheel. | 00B44100019102KBAD07 | rear-damper-lower
@tank
Strap bolts | {38} | | | 07A20326428501KBAD01 | tank-strap
Guard bolts | {21} | | | 07A20326428501KBAD01
Locking ring of the pump unit | {93} | | New ring and seal. Honda uses a special tool. | US08 5454813 | | | | e
@hvBlower
Mounting bolts and nut | {9.8} | 6 x 1.0 mm | | 00G24113600000KDAD01 | hv-blower
@hvCase
Mounting bolts and nut | {9.8} | 6 x 1.0 mm | | A0G24100031461KBAD02 | hv-mount
@airbag
Driver's airbag, Torx bolts | {9.8} | | New bolts. Honda 2008 US manual, same bolt. | US08 5457076
Passenger's airbag, nuts | {9.8} | |  | 00H46400012803KBAD03 | airbag-nut
@sideAirbag
Mounting nuts | {6.3} | | New nuts. | 00H46400055381KBAD03
@srsUnit
Torx bolts | {9.8} | | Turn them in square, so that the heads sit flat. | 00H46400056801KBAD02 | srs-bolt
@impactSensor
Front sensors, Torx bolts | {9.8} | | New bolts. | 00H46400027195KBAD02
Side sensors, Torx bolt | {9.8} | | New bolt. | 00H46400055411KBAD02
@pretensioner,beltAdjuster,seatBelts
Front belt, upper and lower anchor bolts | {32} | 7/16-20 UNF | | K0J26273400000KDAD01 | belt-front-upper,belt-front-lower
Rear belt, upper and lower anchor bolts | {32} | 7/16-20 UNF | | K0J26273400000KDAD02 K0J26273400000KDAD03 | belt-rear-upper,belt-rear-lower
Buckle bolts | {32} | 7/16-20 UNF | | US08 5456811 5456834 | | | | e
Height adjuster bolts | {22} | 8 x 1.25 mm | Honda 2008 US manual, same adjuster. | US08 5456799 5456807
Belt reel, upper screw | {3.4} | 6 x 1.0 mm | Honda 2008 US manual, same screw. | US08 5456798 5456825
@seats
Seat to floor bolts | {34} | 10 x 1.25 mm | | 00J46127053901KDAD03 | seat-front-inner,seat-front-outer,seat-rear-inner,seat-rear-outer
Backrest bolts | {47} | 10 x 1.25 mm | | 00J46127053901MFAD01
@magic
Seat to floor bolts | {34} | 10 x 1.25 mm | | 00J46166453902KDAD02 | rear-seat
Backrest bolts, 10 mm | {47} | 10 x 1.25 mm | | 00J46166453902MFAD01
Backrest bolts, 8 mm | {22} | 8 x 1.25 mm | | 00J46166453902MFAD01
Backrest striker bolts | {22} | 8 x 1.25 mm | | 00J46166454031KBAD01 | seatback-catch
Foot guide bolts | {22} | 8 x 1.25 mm | Honda 2008 US manual, same bolt. | US08 5456333 | foot-guide-bolt-right,foot-guide-bolt-left
Backrest lock bolts | {22} | 8 x 1.25 mm | | US08 5456342 | | | | e
@dash
Beam behind the dash, bolts | {22} | 8 x 1.25 mm | | K0J26220200000KDAD16 | dash-end
Dash panel bolts and nuts | {9.8} | 6 x 1.0 mm | | K0J26220200000KDAD01
Glovebox lid bolts | {5} | 5 x 0.8 mm | | 00J26220230103KDAD01 | glovebox
@glovebox
Lid bolts | {5} | 5 x 0.8 mm | | 00J26220230103KDAD01 | glovebox
@radio
Centre panel bolts, from below | {5} | 5 x 0.8 mm | | M0J26220219291KDAD04 | centre-bolt
@grabHandles
Handle screws | {5} | 5 x 0.8 mm | | 00J26200031201KDAD02 | handle-front,handle-rear
@bootTrim
Tie-down hook bolts | {9.8} | 6 x 1.0 mm | | K0J26273400000KDAD02 | tie-down
@wiperMotor
Link frame bolts | {9.8} | | | 00J54300065721KBAD02
Crank arm nut | {22} | | | 00J54300065721KBAD03
@wipers
Arm nuts | {18} | | | 00J54300065721KBAD01
@washerBottle
Mounting bolts | {9.8} | | | 00J54300065001KBAD02
@doorLatch
Latch screws | {5} | 6 x 1.0 mm | | 00J16126720801KBAD07
Striker screws | {18} | 8 x 1.25 mm | Honda 2008 US manual, same bolt. | US08 1923001 1930001
Rear door latch screws | {5} | 6 x 1.0 mm | Honda 2008 US manual, same screw. | US08 5456126 | rear-latch
@striker
Striker screws | {18} | 8 x 1.25 mm | Honda 2008 US manual, same bolt. | US08 1923001 1930001 | striker-front,striker-rear
@windowRegulator
Regulator bolts | {8} | 6 x 1.0 mm | | 00J54400020371KBAD02 | front-window
Front glass bolts | {9.8} | 6 x 1.0 mm | | 00J54400020371KBAD01 | glass-front
Rear glass bolts | {9.8} | 6 x 1.0 mm | | 00J54400020371KBAD04 | glass-rear
Rear regulator bolts | {8} | 6 x 1.0 mm | | 00J54400020371KBAD09 | rear-window
Rear glass channel, bolts and nut | {8} | 6 x 1.0 mm | | 00J54400020371KBAD05 | channel-rear
@doorFR,doorFL,doorRR,doorRL,doorHinges
Hinge bolts and nuts | {29} | 8 x 1.25 mm | New bolts. Honda 2008 US manual, same bolts and nuts. | US08 5456146 5456147 | hinge-door-front,hinge-door-rear,hinge-body-front
@bonnetCatch
Catch bolts | {9.8} | 6 x 1.0 mm | | 00J18533231801KBAD01 | bonnet-lock
@bonnetRelease
Lever bolt | {9.8} | 6 x 1.0 mm | | 00J18533232101KBAD01
@bonnet
Hinge bolts | {9.8} | 6 x 1.0 mm | | 00J18533200000MBAD01 | hinge-bonnet,bonnet-hinge
@tailgate
Hinge bolts and nuts | {22} | 8 x 1.25 mm | | 00J18573900000MBAD01 | gate-hinge,lid-hinge-nut
Handle nuts | {9.8} | 6 x 1.0 mm | | 00J18573958101KBAD01 | gate-handle
Rear wiper arm nut | {8} | |  | 00J54300065722KBAD01 | gate-wiper-nut
Rear wiper motor bolts | {9} | |  | 00J54300065722KBAD02 | gate-wiper-motor
Latch bolts | {9.8} | 6 x 1.0 mm | Honda 2008 US manual, same bolt. | US08 1950002
Lock cylinder outside | {9.8} | | | 00J18573958351KBAD03
@rearWiper
Rear wiper arm nut | {8} | |  | 00J54300065722KBAD01 | gate-wiper-nut
Rear wiper motor bolts | {9} | |  | 00J54300065722KBAD02 | gate-wiper-motor
@gasStruts
Mounting bolts | {9.8} | 6 x 1.0 mm | | 00J18573958551KBAD01 | gate-strut,strut-body
@frontBumper,splashShield
Screws from below | {9.8} | 6 x 1.0 mm | | 00J18513415011KDAD01 | tray-screw
@rearBumper
Bolts at the top corners | {9.8} | 6 x 1.0 mm | | 00J18513415012KDAD01 | rear-top-bolt
@camSensor
Sensor bolt | {12} | | New O-ring. | US08 5454655 | | | | e
@crankSensor
Sensor bolt | {12} | | New O-ring. | US08 5454656 | | | | e
@knockSensor
Sensor | {31} | | | US08 5454658 | | | | e
@coolantSensor
Sensor | {12} | | New O-ring. Honda 2008 US manual, same sensor. | US08 5454650
@oilSwitch
Switch | {18} | | Honda 2008 US manual, same switch. | US08 5454356
@ecu
Bracket bolts | {9.8} | 6 x 1.0 mm | | US08 5454663 | | | | e
@radiator
Upper bracket bolts | {12} | 6 x 1.0 mm | | US08 5454409 | | | | e
Fan frame bolts | {7} | 6 x 1.0 mm | | US08 5454414 | | | | e
Fan blade nut | {5.4} | | | US08 5454414 | | | | e
@radiator,coolantTank
Reserve tank bolt | {12} | 6 x 1.0 mm | Honda 2008 US manual, same tank and bolt. | US08 5454405 5454414 | reserve-bolt
@radiator,acCondenser
Condenser bracket bolts | {9.8} | 6 x 1.0 mm | Honda 2008 US manual, same bracket and bolt. | US08 5456520
@acCondenser
Pipe bolt and nut | {9.8} | 6 x 1.0 mm | New O-rings, with refrigerant oil. Honda 2008 US manual, same condenser. | US08 5456519 5456462
@hvValve,hvAcPipes
Long bolts through the pipe flange and the valve | {3.7} | 5 x 0.8 mm | New O-rings, with refrigerant oil. Honda 2008 US manual, same valve and bolts. | US08 5456502
@subframeWeight
Bolts | {22} | 8 x 1.25 mm | Honda 2008 US manual, same weight and bolts. | US08 5456424
@floorBeam
Beam bolts | {22} | 8 x 1.25 mm | | US08 5456422 | | | | e
@fillerGuard
Cover bolts | {22} | 8 x 1.25 mm | | US08 5456423 | | | | e
@checkStrap
Bolt on the body | {29} | 8 x 1.25 mm | Thread lock on the bolt. Honda 2008 US manual, same strap and bolt. | US08 5456113 5456140 | strap-front
@doorHandle
Handle bolts | {9.8} | 6 x 1.0 mm | | US08 5456100 5456122 | handle-outer-front,handle-outer-rear | | | e
@mirrors
Mirror nuts | {9.8} | 6 x 1.0 mm | | US08 5456152 | mirror-nut | | | e
@centreMirror
Foot screws | {4} | 5 x 0.8 mm | | US08 5456156 | mirror-foot | | | e
@sunvisors
Pivot screws | {3.4} | 5 x 0.8 mm | | US08 5456233 | visor | | | e
@aerial
Nut under the roof | {2.9} | | | US08 5456791 | | | | e
`
