# Missing and disagreeing torques

Car: UK Jazz GD, 2008, 1.4 i-DSI (L13A5), manual gearbox, right-hand drive, rear discs. Collected 31 December 2026.

## Sources

- **US08**: Honda's workshop manual for the US car, as copied by workshop-manuals.com. Its pages say "2008 Honda Fit, L4-1.5L". That is the right year and body family, but a different engine (1.5, 16 valves), left-hand drive and rear drums. `US08 557001` means picture Page-557001; the page addresses are in the last section.
- **SAA2E**: the 2002–2005 manual already used in torques.ts. Its engine pages are for "L12A/L13A without ETCS", meaning a cable throttle. This car has an electronic throttle.
- **Part lists**: UK 2008 and US 2008 (`docs-parts/parts_uk.csv`, `parts_us.csv`). "Same number" below means the same Honda part number in both.

No torque page for a UK 2008 car was found.

**Levels**
- **A**: read in US08, and both the bolt or nut and the part or joint it belongs to are tied to this car by part number (stated per row).
- **B**: read in US08, but the held part has another number, or the UK number was not found. Probable only. Show it as "estimated" or leave it out.

Figures were read by eye from the drawings. For every row from US08, N·m agrees with the printed kgf·m and lbf·ft within rounding.

## 1. The four disagreeing torques

| Fastener | Figures | Result |
|---|---|---|
| Rear mount, long bolt | 59 (SAA2E gearbox page), 69 (SAA2E rack page), **69** (US08 557001 and 557002) | **69.** Bolt 90164-SAA-000, 12x100, is the same number in the UK and US 2008 lists. The mount itself differs. The manual-gearbox drawing prints the thread as 10 x 1.25; the automatic one prints 12 x 1.25, which fits the bolt. |
| Top gearbox mount, two nuts and short bolt | 39, 49 | **Open**, but see section 6: 49 for the same nuts. US08 gives 59, but for a different mount held by three bolts, so it settles nothing. |
| Steering rack bracket, long bolts | 39, 49 | **Open.** No third source. US rack bolts have other numbers. Steering: do not choose one. |
| A/C compressor bolts | 22, 24 | **Open.** The bolt is the same in both lists (90023-PWA-000), and the 2008 manual prints both figures too (section 6). |

## 2. Rows, level A (13), plus one from SAA2E

`what | value | thread | how to tighten | page | fixing | same bolt in rebuild.ts`

```
@engineMount
Rear mount, long bolt through it | {69} | 12 x 1.25 mm | New bolt. | US08 557001 K0F18100057111KCAD05 | | rearMount
Front stopper, long bolt into the bracket | {64} | 12 x 1.25 mm | | US08 557001
Front stopper, nut on the long bolt | {54} | 12 x 1.25 mm | New nut. | US08 557001
@belt
Idler pulley bolt | {24} | 8 x 1.25 mm | | US08 586005 619001 | belt-idler
@chainCase
Chain case bolts, 8 mm | {31} | 8 x 1.25 mm | | US08 586004
Chain case bolts, 6 mm | {12} | 6 x 1.0 mm | | US08 586004
@chain
Tensioner arm pivot bolt | {22} | 8 x 1.25 mm | | US08 586002
Chain guide bolts | {12} | 6 x 1.0 mm | | US08 586002
Tensioner bolt | {12} | 6 x 1.0 mm | | US08 586003
@exhaustManifold
Manifold to cylinder head, bolts and nuts | {44} | 10 x 1.25 mm | New bolts, nuts and gasket. | US08 660001
@doorLatch
Striker screws on the body, front and rear doors | {18} | 8 x 1.25 mm | | US08 1923001 1930001
@windowRegulator
Rear window regulator bolts | {8} | 6 x 1.0 mm | | US08 1934003 00J54400020371KBAD05
@body
Tailgate latch bolts | {9.8} | 6 x 1.0 mm | | US08 1950002 K0J18573958301KBAD01
Tailgate latch, outer lock cylinder | {9.8} | | | 00J18573958351KBAD03
```

The first row replaces the existing one. The last row (lock cylinder) is not level A: it comes from the 2002–2005 manual only, was not compared by part number, and has the same standing as the other SAA2E rows. `@body` is a suggestion: there is no tailgate latch card.

What ties each row to this car:

| Row | Same number in UK and US 2008 | Different |
|---|---|---|
| Rear mount long bolt | bolt 90164-SAA-000 | mount and bracket |
| Front stopper | bolt 90131-S2H-000, nut 90372-SR3-003, stopper 50840-SAA-003, washer 90504-SR3-010 | its bracket |
| Idler pulley | pulley 38942-PWA-004, collars, bolt 38946-PWA-000 | - |
| Chain case | 8 mm bolts 90015-PF0-000, 90021-PWA-003, 90107-P4V-000; 6x16 and 6x30 | case (UK 11410-PWA-000) |
| Chain | pivot bolt 90003-PNA-000; 6x16 and 6x30 | tensioner, arm and guide |
| Exhaust manifold | gasket 18115-PWA-004, nut 90212-SA5-003, bolt 95701-10022-08 | manifold |
| Door strikers | striker 72135-S5A-003, bolt 90120-SV4-000 | - |
| Rear window regulator | regulators 72712/72752-SAA-J02, bolts 6x10 and 6x16 | - |
| Tailgate latch | latch 74801-SAA-E21, bolt 90107-S2G-003 | - |

Chain case, chain and exhaust manifold are the weaker A rows: the joint is matched by its bolts (and gasket), not by the large part.

## 3. Rows, level B: probable only (14)

```
@waterPump
Pump bolts | {12} | 6 x 1.0 mm | | US08 618001
Pulley bolts | {14} | 6 x 1.0 mm | | US08 619001
@thermostat
Thermostat cover bolts | {12} | 6 x 1.0 mm | | US08 649002
@intake
Manifold to cylinder head | {24} | 8 x 1.25 mm | | US08 575001
@exhaustManifold
Bracket bolts | {24} | 8 x 1.25 mm | | US08 660001
Cover bolts | {9.8} | 6 x 1.0 mm | | US08 660001
@alternator
Bracket bolts at the chain case | {24} | 8 x 1.25 mm | | US08 586005
@gbFluidBolt,gbFluidDamper,gbFluidBracket
Bracket to the gearbox side | {22} | 8 x 1.25 mm | | US08 1303002
Damper to its bracket | {9.8} | | | US08 1303002
@gbBanjoBolt
Banjo bolt | {29} | | Two new sealing washers. | US08 1303002
@gbFluidDamper
Pipe union at the damper | {22} | | | US08 1303002
@doorLatch
Latch screws, front and rear doors | {5} | 6 x 1.0 mm | | US08 1921002 1928001
@windowRegulator
Front window regulator bolts | {8} | 6 x 1.0 mm | | US08 1926001
@body
Bonnet latch bolts | {9.8} | 6 x 1.0 mm | | US08 1938001
```

Why only B:
- **Water pump, thermostat, alternator bracket**: no UK 2008 numbers found to compare.
- **Clutch damper**: UK 46985-SAA-013, banjo bolt 46995-SAA-E03. The US numbers are not in our list, and the pipes run differently on a right-hand-drive car.
- **Intake manifold, door latches, front regulator, bonnet latch**: the UK part has another number. The latch screws (93600-06028-0A) and the regulator's 6x10, 6x12 and 6x16 bolts are the same.
- **Exhaust manifold**: the bracket bolts are the same, the bracket is not; the cover and its bolts both differ.

## 4. New conflicts with rows already entered

Both figures are Honda's. None of these is settled.

| Existing row | SAA2E | US08 2008 | Comment |
|---|---|---|---|
| Rear mount to the subframe | 44 | 59, 59, 58 | US08 marks two as "Replace". Matching bolt numbers appear in both lists; the mount differs. Which bolt goes where was not checked. |
| Timing-chain-end mount, bolts / nuts | 49 / 39 | 59 / 54 | Nut number the same; the mount differs. Upper nut 74 agrees. |
| Catalyst nuts at the rear | 31 | 33 | Same nut, 90212-SA5-003; catalyst differs. |
| EGR valve | 21 | 24 | US08 shows bolts and nuts. The existing row is already marked as another version. |
| Front caliper bolts | 22 | 23 | Same bolt, 45240-SC2-003; caliper differs. Keep 22. |
| Alternator pulley nut | 111 | 110 | Rounding. |

US08 agrees with the existing figures for: alternator 44/24/8, starter 44/64/9, oil pan 24/12, flywheel 118, pressure plate 25, slave cylinder 22, clutch master nuts 13, battery tray 22, spark plugs 18, lambda sensors 44, front and rear sprung exhaust joints 22, subframe 93, front ball joint 49–59, drop links 29/38, strut top nut 44 and shaft nut 34, rear damper lower bolt 54, driveshaft nut 181. The strut-to-hub nuts are 103 there because the US car uses 14 mm bolts; keep 69.

## 5. Still open

**Rear disc brake and hub: no source for this car, so no figure to enter.** For whoever searches next, not for display:
- Caliper bolts: the UK rear disc view lists 45240-SC2-003, the bolt this car also has at the front (22). Other Hondas with rear discs: 22 (Acura RSX 2.0), 23 / 17 lbf·ft (1997 del Sol VTEC).
- Hose bolt 34 and bleed screw 9 (RSX); 25 lbf·ft and 5.1 lbf·ft (del Sol).
- Bracket bolt 90103-SN7-003, 10x25: nothing found with this part number. The RSX's 10 mm bracket bolt is 55, but whether it is the same bolt is unknown.
- Hub nut 90305-S50-003: 162 is for the drum car (00B44100032511KBAD04). US08's 181 is for the US axle. Neither page covers the disc car.
- Hub bolts 90163-SAA-000, 10x30, and slide pins: nothing found.

**Seat belts**: US08 gives 32 for the 7/16 in anchor bolts and 22 for the height adjuster (1868002 to 1869004). One bolt (90135-S1F-003) and the adjuster are shared, but the UK belts differ. Left open under the safety rule.

**Throttle body, electronic**: open. US08 contradicts itself, 22 (576001) against 24 (1081001), and that body uses 8x60 bolts. The UK list shows 6x50.

**Nothing found**: purge valve on this throttle body, release fork bolt, oil pump, door, bonnet and tailgate hinges, tailgate striker, front wing, door mirror, wiper arms and motor, seat bolts, radiator and fan.

- The tailgate striker uses the door striker's bolt (90120-SV4-000), but no page gives its torque there, so 18 is not carried over.

**Settled later from the 2008 manual (section 6)**: purge valve, oil pump, door hinges, door mirror, tailgate striker, radiator and fan, seat belt height adjuster. Still nothing for this car: throttle body, release fork bolt, and everything on the rear disc brake.

## 6. Honda 2008 US manual, picture by picture (1 January 2027)

The whole manual was gone through for chassis, brakes, steering, body, seats, belts, airbags, wipers, cooling, fuel, exhaust, air conditioning, heater, mounts, starter, alternator and clutch. A seven-digit number is the picture number without its leading G0. Figures were read by eye from the drawings.

### Same part or bolt number in the UK and US 2008 lists: entered as they stand

| What | N·m | Picture | Shared number |
|---|---|---|---|
| Oil pump bolts, strainer bolts and nuts | 9.8 | 5454369 | pump 15100-PWA-003 |
| Oil pump cover screws; relief valve plug | 6; 39 | 5454364 | same pump |
| EGR passage nuts | 24 | 5454404 | passage 18711-PWA-000 |
| Coolant sensor | 12 | 5454650 | 37870-PLC-004 |
| Oil pressure switch | 18 | 5454356 | 37240-PHM-003 |
| Reserve tank bolt | 12 | 5454405 5454414 | tank and bolt |
| Condenser bracket bolts; pipe bolt and nut | 9.8 | 5456520; 5456519 | condenser and brackets |
| Expansion valve flange bolts | 3.7 | 5456502 | 90110-SAA-003 |
| Exhaust heat shields | 9.8 | 5454384 5454835 | bolts |
| Driver's airbag bolts, new | 9.8 | 5457076 | 90134-S6A-A80 |
| Door hinge bolts and nuts | 29 | 5456146 5456147 | 90101-SZ3-000, 90102-S3N-003, 90361-SR3-000 |
| Check strap to the body | 29 | 5456113 5456140 | straps, 90141-S04-000 |
| Rear door latch screws | 5 | 5456126 | 93600-06028-0A |
| Subframe weight | 22 | 5456424 | weight 50401-SAA-000 and bolt |
| Belt height adjuster; reel upper screw | 22; 3.4 | 5456799 5456807; 5456798 5456825 | adjuster; 90101-S84-A00 |
| Rear seat foot guide | 22 | 5456333 | guide 82117-SAA-003 |
| Handbrake cable guide | 22 | 5456043 | guide 47572-SAA-000, bolt 93402-08020-08 |
| Track rod locknut | 44 | 5455872 5455848 | 94030-12280 |
| Rack guide locknut | 44 | 5455751 | screw 53414-S04-003, nut 53458-S50-003 |

Setting the rack guide after a strip-down: 25, slacken, 3.9, then back 7 degrees (give or take 3), and lock the nut.

### Entered as estimated: the part or the fixing differs, or was not matched

Purge valve 6 (5454903), cam and crank sensors 12 (5454655, 5454656), knock sensor 31 (5454658), engine computer 9.8 (5454663), radiator brackets 12 (5454409), fan frame 7 and blade nut 5.4 (5454414), tank pump ring 93 (5454813), filler pipe cover 22 (5456423), floor beam 22 (5456422), outer door handle 9.8 (5456100 5456122), door mirror 9.8 (5456152), inside mirror 4 (5456156), sunvisor 3.4 (5456233), aerial 2.9 (5456791), gear cable bracket 9.8 (5454953), belt buckles 32 (5456811 5456834), backrest lock 22 (5456342).

### Disagreements: the European figure was kept

| Row | Ours | 2008 US manual | Comment |
|---|---|---|---|
| Anti-roll bar clamps | 22 | 34 (5455902) | **Clamp 51308-SAA-000 and bolt 95701-08018-08 are the same.** The card shows both. |
| Rear mount long bolt | 59 or 69 | 69 (5454150 5454980) | Same bolt. |
| Top gearbox mount nuts | 39 or 49 | 49 (5454122 5454977) | Same nut 90371-S50-000, another bracket. These are the manual-gearbox drawings; the 59 in section 1 is not. |
| A/C compressor bolts | 22 or 24 | 22 (5456507 5456462) and 24 (5454135) | Same bolt; the US manual has the same split. |
| Handbrake cable bolts | 9.8, 6 mm | 22, 8 mm (5456043) | The UK view 85189 lists no 6 mm bolt at all. The old row is doubtful. |
| Inner track rod | 74 | 93 (5455852 5455848) | Rack ends differ. |
| Caliper bolts | 22 | 23 (5456001) | Same part number, ours kept. |
| Front bleed screw | 8 | 9 (5456001) | Same part number, ours kept. |
| Crank pulley | 54 + 90° | 37 + 90° | Another engine. |
| Rear beam pivot bolts | 69 | 93 | 14 mm bolts there, 12 mm here. |
| Compressor clutch nut | 17.6 | 25.5 | |

### Left out

- Throttle body: 22 in two drawings and 24 in another, with 8x60 bolts against our 6x50.
- Pressure sensor on the manifold: 3.5 in one drawing, 6 in another.
- ABS unit to its bracket, 9: other bolts.
- Accelerator pedal nuts, 13: another mounting.

## 7. US08 page addresses

All start with `https://workshop-manuals.com/honda/fit/l4-1.5l/`.

- 557001: `engine_cooling_and_exhaust/engine/drive_belts_mounts_brackets_and_accessories/engine_mount/component_information/service_and_repair/engine_mount_replacement/`
- 557002: `engine_cooling_and_exhaust/engine/drive_belts_mounts_brackets_and_accessories/engine_mount/component_information/service_and_repair/engine_mount_replacement/page_2109/`
- 575001: `engine_cooling_and_exhaust/engine/intake_manifold/component_information/specifications/`
- 576001: `engine_cooling_and_exhaust/engine/intake_manifold/component_information/specifications/page_2155/`
- 586002: `engine_cooling_and_exhaust/engine/timing_components/timing_chain/component_information/service_and_repair/cam_chain_removal/page_2189/`
- 586003: `engine_cooling_and_exhaust/engine/timing_components/timing_chain/component_information/service_and_repair/cam_chain_removal/page_2190/`
- 586004: `engine_cooling_and_exhaust/engine/timing_components/timing_chain/component_information/service_and_repair/cam_chain_removal/page_2191/`
- 586005: `engine_cooling_and_exhaust/engine/timing_components/timing_chain/component_information/service_and_repair/cam_chain_removal/page_2192/`
- 618001: `engine_cooling_and_exhaust/engine/water_pump/component_information/specifications/`
- 619001: `engine_cooling_and_exhaust/engine/water_pump/component_information/specifications/page_2295/`
- 649002: `engine_cooling_and_exhaust/cooling_system/thermostat_engine_cooling/component_information/specifications/page_2402/`
- 660001: `engine_cooling_and_exhaust/exhaust_system/exhaust_manifold/component_information/specifications/page_2439/`
- 1081001: `powertrain_management/fuel_delivery_and_air_induction/throttle_body/component_information/service_and_repair/procedures/page_3810/`
- 1303002: `transmission_and_drivetrain/clutch_m/t/clutch_damper/component_information/service_and_repair/page_4479/`
- 1868002: `restraint_systems/seat_belt_systems/seat_belt/component_information/service_and_repair/front_seat_belt/page_7037/`
- 1869004: `restraint_systems/seat_belt_systems/seat_belt/component_information/service_and_repair/front_seat_belt/page_7049/`
- 1921002: `body_and_frame/doors_hood_and_trunk/doors/front_door/front_door_latch/system_information/service_and_repair/page_7260/`
- 1923001: `body_and_frame/doors_hood_and_trunk/doors/front_door/front_door_striker/system_information/adjustments/`
- 1926001: `body_and_frame/doors_hood_and_trunk/doors/front_door/front_door_window_regulator/system_information/service_and_repair/`
- 1928001: `body_and_frame/doors_hood_and_trunk/doors/rear_door/rear_door_latch/system_information/service_and_repair/`
- 1930001: `body_and_frame/doors_hood_and_trunk/doors/rear_door/rear_door_striker/system_information/adjustments/`
- 1934003: `body_and_frame/doors_hood_and_trunk/doors/rear_door/rear_door_window_regulator/system_information/service_and_repair/page_7310/`
- 1938001: `body_and_frame/doors_hood_and_trunk/hood/hood_latch/component_information/service_and_repair/`
- 1950002: `body_and_frame/doors_hood_and_trunk/trunk/liftgate/trunk/liftgate_latch/component_information/service_and_repair/page_7364/`
- 661001 (catalyst rear nuts, 33): `engine_cooling_and_exhaust/exhaust_system/exhaust_pipe/component_information/service_and_repair/`
- 1017001 (EGR valve bolts, 24): `powertrain_management/emission_control_systems/exhaust_gas_recirculation/egr_valve/component_information/service_and_repair/egr_valve_replacement/`
- 1018001 (EGR valve nuts, 24): `powertrain_management/emission_control_systems/exhaust_gas_recirculation/egr_valve/component_information/service_and_repair/egr_valve_replacement/page_3621/`
