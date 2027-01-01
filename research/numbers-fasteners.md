# Fasteners: numbers, sizes and tools

Written 31 December 2026 for a UK Honda Jazz GD, 2008, 1.4 i-DSI SE, manual. All 710 marks of the newest mark set (238 raw groups, here 171 rows) are covered.

| | sourced | probable | not known |
|---|---|---|---|
| Honda number, rows (marks) | 68 (291) | 60 (222) | 43 (197) |
| Tool, rows (marks) | 29 (144) | 128 (525) | 14 (41) |

## How to read the tables
- **Row name** = mark id without side and number, as `keysOf` in `lookup.ts` reads it.
- **Car / marks** = how many are on the car, and how many are marked. Where the two differ the row is in bold.
- **Level, number / tool**. *Number sourced*: the UK list names the part, or it is the only fit by name, size and quantity. That match is ours; the list has no "goes here" text. *Number probable*: right kind and view, but another number is possible. *Tool sourced*: a source names the tool for this generation. *Tool probable*: worked out from the thread, "usual for Honda", or a source for another Honda.
- Most car counts come from the US list or from Honda's 2002 to 2005 manual. Nobody counted them on a UK 2008 car.

## Sources, and the car each one speaks of
| Code | What it is | Year and engine |
|---|---|---|
| UKP | `parts_uk.csv`, with the view number | UK car, 1.4 SE. Its column "callouts in list" is not a quantity |
| US | `parts_us.csv`, quantities | US Fit 2008, 1.5. Another engine, left-hand drive |
| HM | Honda workshop manual, third-party copy on disk | Jazz for Europe, 2002 to 2005. Not confirmed for 2008 |
| AII | Honda's US fitting sheets, by number | US Fit 2007 or 2008, 1.5 |
| Metra | radio kit sheet | US Fit 2007 to 2008 |
| FF | owners on fitfreak.net, by topic number | US Fit 2007 or 2008, 1.5, unless said. 45765 is a GD1 Jazz; 73069 is a 2009 Fit, the next model |
| CJ 13950 | owner on clubjazz.org | UK Jazz 2009, the next model |
| HMB | blog of a mechanic in Indonesia, 21 February 2022 | i-DSI engine in Jazz, Fit and City; throttle cable |
| Autodoc | GD repair guides | Jazz GD, some 1.4 i-DSI. **Only search summaries were seen**: the site blocks automatic reading |
| Usual | Honda-Tech topic 1885652, page 9, list made by owners | Hondas in general, no year or engine |

"Summary" means that only the search engine's summary was seen, not the page. A tool with no better source is then probable.

## Honda's standard numbers
Five digits for the kind, three for the thread in mm, two or three for the length, the rest for the finish. `95701-06012-08` is a flange bolt, 6 mm, 12 mm long, finish 08. Checked by script on the 52 different standard numbers of the UK list whose description gives the size: all agreed.

| Start | Kind | | Start | Kind |
|---|---|---|---|---|
| 95701, 95801 | flange bolt | | 94001, 94002, 94030 | hex nut |
| 93401 to 93406 | bolt with fixed washer | | 94050 | flange nut |
| 92101, 92201 | hex bolt | | 94071 | nut with washer |
| 92900 | stud | | 94109 | sealing washer |
| 93600 | flat-head screw | | 94201 | split pin |
| 938 | screw with washer | | 95002 | hose clip |

- Tapping screws (93901 to 93914) use a code for the length, so read the size from the description: `93903-34210` is 4x10.
- Numbers that start with 90 or 91 belong to one part. They say nothing about the size.
- A different ending on a standard number is only a different finish.

**Usual heads for Honda (probable):** 5 mm thread 8 mm; 6 mm 10; 8 mm 12; 10 mm 14; 12 mm 17; 14 mm 19. Self-lock nuts can have a larger head: 8 mm 13, 10 mm 17, 12 mm 19. The exhaust joint bolt (8 mm thread, 13 mm head) is a sourced exception.

## Tables, ready to enter


### Front, outside

| Marks | Number | Size | Tool | Car / marks | Use again? | Source and remarks | Number / tool |
|---|---|---|---|---|---|---|---|
| `tray-screw` | 934050601604 | 6x16 (thread HM) | Phillips no. 3 or 10 mm socket | 2 / 2 | yes | HM 9.8 N·m 6x1.0; UKP 85349 lists only this M6 bolt-washer and 90149SAA003 | probable / probable |
| `tray-tab` | 91503SZ3003 | hole 10 mm | clip remover | **6 / 2** | clip, take spares | UKP 85349, 85260; count HM: 6 on the car, 2 marked | probable / probable |
| `tray-corner` | 91503SZ3003 | hole 10 mm | clip remover | 2 / 2 | clip, take spares | UKP 85349; could also be 91501S04003 (8 mm hole): measure | probable / probable |
| `bumper-top` | 91503SZ5003 | hole 10 mm, stem 18 mm | clip remover | 4 / 4 | clip, take spares | UKP 85349 "clip, bumper face", US quantity 6+2; clips under the bonnet edge: FF 50230 (US GD) | probable / probable |
| `bumper-arch` | 90114SE0000 | 5x20 tapping | Phillips no. 2 | 2 / 2 | yes | UKP 84943 (fender view); a screw in each arch: FF 50230 (US GD); Phillips: FF 77262 (US 2007). 9390345480 (5x20, view 85349) fits the same size | probable / sourced |
| `grille-screw` | 9390344480 | 4x16 tapping | Phillips no. 2 | 2 / 2 | yes | UKP 85349; US quantity 2 agrees with 2 marks | probable / probable |
| `liner-clip` | 91501S04003 | hole 8 mm | clip remover | **9 / 8** | clip, take spares | UKP 84943 "clip, inner fender"; US quantity 8, HM 9 with one more; 8 marked | sourced / probable |
| `liner-screw` | 90114SE0000 | 5x20 tapping | Phillips no. 2, stubby | 4 / 4 | yes | UKP 84943; stubby Phillips: AII 37489 (US Fit 2008) | probable / sourced |
| `liner-foot` | not found |  | clip remover or flat screwdriver | 2 / 2 | clip, take spares | HM draws a clip with a centre screw | not known / probable |
| `floor-cover` | not found |  | clip remover | 8 / 8 | clip, take spares | HM counts | not known / probable |
| `wing-bolt` | 934050601608 | 6x16 | 10 mm socket | 6 / 6 | yes | UKP 84943, US quantity 10; 90108S0A003 (6x15) is in the same view, same 10 mm head | probable / probable |
| `horn-bolt` | not found |  | 10 or 12 mm socket | 1 / 1 | yes | no view read | not known / not known |
| `beam-low`, `beam-high` | 90104SV4000 | 8x25 | 12 mm socket | 4 / 4 | yes | UKP 85349, the only M8 bolt of the view; US has other numbers | probable / probable |
| `fuel-flap` | 93913153G0 | 5x14 tapping | Phillips no. 2 | 1 / 1 | yes | already entered; UKP 85351 | sourced / probable |
| `bonnet-lock` | 934050601604 | 6x16 | 10 mm socket | 3 / 3 | yes | HM 6x1.0; UKP 85225, US quantity 3 | probable / probable |
| `hinge-bonnet`, `bonnet-hinge` | 90108S0A003 | 6x15 | 10 mm socket | 8 / 8 | yes | UKP 85225, US quantity 8 = 8 marks | sourced / probable |
| `bonnet-seal` | not found |  | clip remover | 9 / 9 | clip, take spares | US 91567SR2013, quantity 9; not in the UK list | not known / probable |
| `bonnet-pad` | 91501STK003 | hole not found | clip remover | 7 / 7 | clip, take spares | UKP 85225 "engine hood insulator", US quantity 7 | sourced / probable |

### Lamps

| Marks | Number | Size | Tool | Car / marks | Use again? | Source and remarks | Number / tool |
|---|---|---|---|---|---|---|---|
| `lamp-bracket`, `lamp-rear`, `lamp-under` | 934050601604 | 6x16 | 10 mm socket | 6 / 6 | yes | UKP 85384; HM draws 3 bolts and 1 screw a lamp. 10 mm heads: owner on fitfreak (US GD, summary), who counts 4 bolts | probable / probable |
| `lamp-beam` | 934050601604 | 6x16 | 10 mm socket | 2 / 2 | yes | UKP 85384 | probable / probable |
| `lamp-side` | 90101SAA003 | 5x18 tapping | Phillips no. 2 | 2 / 2 | yes | UKP 85384 "tapping, special"; plastic grommet 90682SB0003, now 90682SN7G00 | sourced / probable |
| `tail-nut` | 9405005080 | 5 mm flange nut | 8 mm socket, long | 6 / 6 | yes | already entered; UKP 85167, US quantity 6 | sourced / probable |
| `tail-foot` | not found |  | 8 or 10 mm socket | 4 / 4 |  | 934030601608 (6x16, US 3) is in the same view, place not told | not known / not known |

### Rear, outside

| Marks | Number | Size | Tool | Car / marks | Use again? | Source and remarks | Number / tool |
|---|---|---|---|---|---|---|---|
| `rear-arch-screw`, `rear-side-screw` | 90114SE0000 | 5x20 tapping | Phillips no. 2 | 8 / 8 | yes | US bumper view x8 = 8 marks; UK bumper view gives 9390345480 (5x20) and 9390325320 (5x16) instead | probable / probable |
| `rear-top-bolt` | 90149SAA003 | 6x1.0 (HM) | Allen key: take 4 and 5 mm | 2 / 2 | yes | UKP 85349 "bolt, bumper", US quantity 2; key size not found | sourced / not known |
| `rear-under` | 91503SZ3003 | hole 10 mm | clip remover | 2 / 2 | clip, take spares | UKP 85349 | probable / probable |

### Windscreen and wipers

| Marks | Number | Size | Tool | Car / marks | Use again? | Source and remarks | Number / tool |
|---|---|---|---|---|---|---|---|
| `cowl-rear` | 90602SX0003 | hole not found | clip remover | **7 / 5** | clip, take spares | UKP 85225 "cowl top", US 4; 5 marked | probable / probable |
| `cowl-end` | 90602SAA003 | hole not found | clip remover | 2 / 2 | clip, take spares | UKP 85225 "cowl top", US 2 | probable / probable |
| `cowl-front` | 91501SL4003 | hole not found | clip remover | **3 / 2** | clip, take spares | UKP 85225 "front cowl", US 3; 2 marked | probable / probable |
| `wiper-nut-driver`, `wiper-nut-passenger` | 94001100800S | 10 mm hex nut | 14 mm socket | 2 / 2 | yes | UKP 85175. 76521SAA004 (also 10 mm) is taken for the motor crank | sourced / probable |
| `wiper-frame` | 90126SR3000 | 6x32 | 10 mm socket | **3 / 2** | yes | UKP 85175, US 2; HM draws 3, 2 marked. The third may be 76506SAA004 (6x14) | probable / probable |
| `wiper-motor` | 76506SAA004 | 6x14 | 10 mm socket or Phillips no. 3 | 2 / 2 | yes | UKP 85175, US 2 | probable / probable |
| `gate-wiper-nut` | 94001060800S | 6 mm hex nut | 10 mm socket | 1 / 1 | yes | UKP 85042, US 1 | sourced / probable |
| `gate-wiper-motor` | 934010601608 | 6x16 | 10 mm socket | 3 / 3 | yes | UKP 85042, US 3 = 3 marks | sourced / probable |

### Engine bay

| Marks | Number | Size | Tool | Car / marks | Use again? | Source and remarks | Number / tool |
|---|---|---|---|---|---|---|---|
| `air-lid` | 17217P2J300 | spring clip | fingers | **4 / 2** | yes | already entered; US 4, 2 marked | sourced / probable |
| `battery-clamp-front`, `battery-clamp-rear` | 9405006080 | 6 mm flange nut | 10 mm socket | 2 / 2 | yes | UKP 85244, US 2; hook bolt 31513SP0010 | sourced / probable |
| `battery-lead` | 32602SK7900 | terminal nut; bolt 32601SK7900 | 10 mm spanner | 2 / 2 | yes | UKP 85244, US 2 | sourced / probable |
| `washer-bolt` | 934050601608 | 6x16 | 10 mm socket | 2 / 2 | yes | UKP 85176, the only M6 bolt, US 2 = 2 marks | sourced / probable |
| `fan` | 90042PZ1004 | 6x20 | 10 mm socket | **4 / 8** | yes | UKP 84996, US 2 + one 934050601604 (6x16) a fan; 10 mm: FF 98562 (US 2007/08). 8 marks: lower feet in doubt | probable / sourced |
| `reserve-bolt` | 934050602008 | 6x20 | 10 mm socket | 1 / 1 | yes | UKP 84997, US 1 = 1 mark | probable / probable |
| `filler-tab` | 934050601604 | 6x16 | 10 mm socket | 1 / 1 | yes | UKP 84997, US 2 | probable / probable |
| `engine-cover` | 90001PWA000 | 6x20 bolt | 10 mm socket | 2 / 2 | yes | UKP 84959, US 2. A bolt, not a nut. 10 mm: HMB (i-DSI) | sourced / sourced |
| `throttle-bolt` | 934010805008 | 8x50 | 12 mm socket | 4 / 4 | yes | UKP 85264; US 4 of the 8x60. View 85263 also has a 6x50: check | probable / probable |
| `rail-nut` | 9405006080 | 6 mm flange nut | 10 mm socket | 2 / 2 | yes | UKP 85264, studs 92900060250B, US 2 | sourced / probable |
| `coil-rear`, `coil-front` | 957010602508 | 6x25 | 10 mm socket, extension | 8 / 8 | yes | already entered; 10 mm: HMB (i-DSI) | sourced / sourced |
| `spark-in`, `spark-ex` | 980795614E | 14 mm, reach 19 mm | 16 mm thin plug socket, long extension | 8 / 8 | renew by age | UKP 84962, NGK BKR6E-11; Denso K20PR-U11 is 980795615E. 16 mm: HMB and plug makers | sourced / sourced |
| `egr-bolt-front`, `egr-bolt-rear` | 957010802508 | 8x25 | 12 mm socket | 2 / 2 | yes, new gasket | already entered; UKP 84961 | sourced / probable |
| `cover-f1`, `cover-f2`, `cover-f3`, `cover-r1`, `cover-r2`, `cover-r3`, `cover-end` | 90011PWA000 | 6 mm | 10 mm socket | 7 / 7 | yes | already entered; UKP 84968, US 7 = 7 marks | sourced / probable |
| `thermostat` | not found |  | 10 mm socket | 2 / 2 | yes | no UK page; US water pump view: 6x20 and 6x12 | not known / probable |
| `pump` | not found | 6x35 on the US 1.5 | 10 mm socket | **5 / 6** | yes | no UK page; US 957010603508 x5, 6 marked | not known / probable |
| `pump-pulley` | not found | 6x12 on the US 1.5 | 10 mm socket | 3 / 3 | yes | no UK page; US 90013PCX000 x3 = 3 marks | not known / probable |
| `belt-idler` | 38946PWA000 | special | 14 mm socket | 1 / 1 | yes | already entered; UKP 84954. Size not in the list: take 12, 14 and 17 | sourced / not known |
| `alternator-lock` | not found | 8x1.25 (HM) | 12 mm socket | 1 / 1 | yes | no UK page; US 957010802207 (8x22) | not known / probable |
| `alternator-mount` | not found | 10x1.25 (HM) | 14 mm socket | 1 / 1 | yes | no UK page; US 958011004508 (10x45). An owner had 12 mm on a later Fit: take both | not known / probable |
| `alternator-adjust` | not found |  | 10 and 12 mm spanner | 1 / 1 | yes | no UK page; US 90311PWA000 | not known / not known |
| `alternator-cable` | not found | 6x1.0 (HM) | 10 mm socket | 1 / 1 | yes | HM thread; battery off first | not known / probable |
| `starter-bolt-10` | not found | 10x1.25 (HM) | 14 mm socket | 1 / 1 | yes | FF 95672 (US GD3) | not known / sourced |
| `starter-bolt-12` | not found | 12x1.25 (HM) | 17 mm socket | 1 / 1 | yes | FF 95672 (US GD3) | not known / sourced |
| `starter-cable` | not found | 8x1.25 (HM) | 12 or 13 mm socket | 1 / 1 | yes | FF 95672 says 13, another FF thread 12: take both | not known / sourced |
| `oil-drain` | 90009PY3000 | 14 mm thread | 17 mm socket | 1 / 1 | yes; washer 9410914000 each time | already entered; UKP 85270; 17: Autodoc GD 1.4 i-DSI (summary) | sourced / probable |
| `filter-holder` | 90015PH1013 | holder | filter: 65 mm cap wrench | 1 / 1 | stays in | already entered; 65 mm: US 2008 Fit 1.5 filter | sourced / sourced |
| `pan-front`, `pan-rear` | 957010603208 | 6x32; two are 957010605008 (6x50) | 10 mm socket | 12 / 12 | yes | UKP 85270; US 10 + 2 = 12 marks. Which two are long: not told | sourced / probable |
| `pan-front-m8` | 957010803508 | 8x35 | 12 mm socket | 1 / 1 | yes | already entered | sourced / probable |
| `dipstick-bolt` | 957010601208 | 6x12 | 10 mm socket | 1 / 1 | yes | UKP 85270, 84973 | probable / probable |

### Gearbox and mounts

| Marks | Number | Size | Tool | Car / marks | Use again? | Source and remarks | Number / tool |
|---|---|---|---|---|---|---|---|
| `gearbox-joint` | not found | 8x1.25 (HM) | 12 mm socket | 14 / 14 | yes | see gearbox-parts-list.md | not known / probable |
| `gearbox-hanger` | not found | 8 mm flange (HM) | 12 mm socket | 2 / 2 | yes |  | not known / probable |
| `shift-cover` | not found | 6x1.0 (HM) | 10 mm socket | 4 / 4 | yes |  | not known / probable |
| `lever-bolt` | not found | 8 mm | 12 mm socket | 4 / 4 | yes | no UK page | not known / probable |
| `gearbox-drain` | not found | recess in the head | 3/8 inch square drive | 1 / 1 | yes; new washer | drawing HM 01E34100041701MDAD01 shows the recess; 3/8: FF (US Fit, 2009 and GD) | not known / sourced |
| `gearbox-filler` | not found | hex head | 17 mm spanner | 1 / 1 | yes; new washer | one 2013 Fit owner; others say 18 | not known / probable |
| `gearbox-sealing` | not found | 32 mm | not found | 1 / 1 | yes | only with the gearbox apart | not known / not known |
| `gearbox-mount` | 90380SAA000 | stud 10x70, nut 90371S50000 | 14 mm socket on the nut | 2 / 2 | yes | UKP 85015 | probable / probable |
| `mount-rear`, `mount-rear-gear` | 90161SAA000 | 10x38 | 14 mm socket | 6 / 6 | yes | UKP 85015, US 3; the other three probably 90167SAA010 (10x25). Same head | probable / probable |
| `mount-rear-long` | 90164SAA000 | 12x100 | 17 mm socket | 1 / 1 | yes | UKP 85015, the only long 12 mm bolt, US 1 | probable / probable |
| `mount-top-long` | 90162SAA000 | 10x138 | 14 mm socket | 1 / 1 | yes | UKP 85015, the only long 10 mm bolt, US 1 | probable / probable |
| `mount-top-short`, `mount-top-body`, `mount-front-body`, `mount-front-gear`, `mount-front-mid` | not settled | 10x1.25 (HM) | 14 mm socket | 10 / 10 | yes | UKP 85015 has eight 10 mm bolts and does not say which goes where | not known / probable |
| `mount-right` | not settled | 10x1.25 (HM) | 14 mm socket | 3 / 3 | yes | UKP 85015; probably 90163S5A000 (10x20) | not known / probable |
| `mount-right-mid` | 90372SR3003 | 12 mm flange nut | 17 mm socket | 1 / 1 | yes | UKP 85015, US 1 | probable / probable |
| `mount-right-arm` | 90371S50000 | 10 mm flange nut | 14 mm socket | 2 / 2 | yes | UKP 85015, US 4 | probable / probable |

### Wheels, brakes, suspension, exhaust

| Marks | Number | Size | Tool | Car / marks | Use again? | Source and remarks | Number / tool |
|---|---|---|---|---|---|---|---|
| `wheel-front`, `wheel-rear` | not found | M12x1.5, ball seat | 19 mm socket | 16 / 16 | yes | sellers give 19 mm for 90304SA5013 on the Jazz GD 1.4 i-DSI; US list 16 of it; Honda-Tech 3355381 (US Fit 2008) | not known / sourced |
| `spindle-nut` | not found | 22x1.5 (HM) | 32 mm socket, long bar | 2 / 2 | NEW each time, staked | Dorman 05172 for 2007/08 Fit (summary). 90305S50003 is in the REAR brake view: do not use it here | not known / probable |
| `disc-screw` | 93600060140H | 6x14 | impact driver, Phillips no. 3 (JIS) | 4 / 4 | yes if the cross is good | already entered; FF 93436 (US 2007 Fit). Two 8x1.25 bolts push the disc off: FF 73069, quoting a manual (2009 Fit) | sourced / sourced |
| `caliper-bolt` | 45240SC2003 | 8x22, 8x1.0 | 12 mm; hold the pin with a thin 17 or 19 mm spanner | 4 / 4 | yes | already entered; 12 mm: Autodoc GD and a US 2007/08 owner guide (both summaries). Pin: that guide says 19, FF 73069 (2009 Fit, next model) says 17 | sourced / probable |
| `bracket-bolt` | 90107SM4000 | 12x21 | 17 mm socket | 4 / 4 | yes | already entered; Autodoc GD and a US 2007/08 owner guide (both summaries); FF 73069 (2009 Fit) agrees | sourced / probable |
| `hose-banjo` | 46462SE0000 | hollow bolt | not found: take 12 and 14 mm | 2 / 2 | yes; 2 new washers 46472568000 each | already entered; UKP 85188 | sourced / not known |
| `rear-hub` | 90163SAA000 | 10x30 | 14 mm socket | 8 / 8 | yes | already entered; UKP 85183 | sourced / probable |
| `strut-nut` | 90213SAA000 | 12 mm; bolt 90188SAA000 | 17 mm socket and spanner | 4 / 4 | yes | already entered; 17 in Autodoc's GD strut guide (summary) | sourced / probable |
| `strut-top` | 9403012280 | 12 mm hex nut | 17 mm ring, Allen key in the rod | 2 / 2 | yes | UKP 85255; 90215SAA000 is the other 12 mm nut. FF 89035 has 14 on aftermarket struts only | probable / probable |
| `arm-front` | 90118SAAJ00 | 12x78 self-lock | 17 mm socket | 2 / 2 | probably new (self-lock) | already entered; UKP 85190 | sourced / probable |
| `ball-joint` | 90363S47000 | 12 mm | 17 mm socket | 2 / 2 | yes; new clip 90701SX0003 | already entered; an owner guide for the next Fit says 19: take both | sourced / probable |
| `bar-clamp` | 957010801808 | 8x18 | 12 mm socket | 4 / 4 | yes | already entered; 12 on the next Fit too | sourced / probable |
| `subframe-front` | 90160SAA000 | 14x67 | 19 mm socket | 2 / 2 | yes | already entered; JC Whitney article (US Fit 2007/08) | sourced / sourced |
| `subframe-rear` | 90118SAA000 | 14x98 | 19 mm socket | 2 / 2 | yes | already entered; same article | sourced / sourced |
| `arm-bracket` | not found |  | 14 and 17 mm socket | 4 / 4 |  | probably 90163S5A000 or 90173SAA000 (10x20), UKP 85260 | not known / not known |
| `rack` | 90108SAA000 | special | 14 or 17 mm socket | 4 / 4 | yes | UKP 85256 "gear box mounting"; no size in the list | probable / not known |
| `rack-clamp` | 957011002008 | 10x20 | 14 mm socket | 2 / 2 | yes | UKP 85256, US 4 | probable / probable |
| `track-rod` | 9403010080 | 10 mm slotted nut | 14 or 17 mm socket, ball joint puller | 2 / 2 | nut yes; split pin 9420120180 NEW | UKP 85256 | sourced / not known |
| `link-top` | 90002S10000 | 10 mm flange nut | 14 mm ring, 5 mm Allen key | 2 / 2 | yes | UKP 85190, US 2; FF 71702 (US 2007 Fit), HM 5 mm. Other makes' links: 15 to 18 mm | sourced / sourced |
| `link-low` | 90212SA5003 | 10 mm self-lock nut | 14 mm ring, 5 mm Allen key | 2 / 2 | NEW each time (self-lock) | UKP 85190, was 90306SB2013; new nut and hex key: HM; tool as link-top | sourced / sourced |
| `axle-pivot` | 90185SAA020 | 12x115 | 17 mm socket | 2 / 2 | yes | UKP 85192, the only M12 bolt | sourced / probable |
| `damper-top` | 90364SG0004 | 10 mm self-lock nut | 14 or 17 mm ring, key for the rod | 2 / 2 | probably new (self-lock) | UKP 85193; self-lock nuts often have the larger head | sourced / not known |
| `rear-damper-lower` | 90172SAA010 | 10x73 | 14 mm socket | 2 / 2 | yes | already entered; Autodoc Jazz GD (summary) | sourced / probable |
| `tank-strap` | 17525SAA003 | 10x45 | 14 mm socket | 4 / 4 | yes | already entered; UKP 85160 | sourced / probable |
| `exhaust-joint` | 18231SR3A22 | 8x1.25 sprung bolt | 13 mm socket, long bar | 2 / 2 | yes, new gasket | already entered; AII 37490 (US Fit 2008) | sourced / sourced |
| `exhaust-front` | 18231SR3A22 | 8x1.25 sprung bolt | 13 mm socket, long bar | 2 / 2 | yes, new gasket | UKP 85243, US 4 for both joints | probable / probable |
| `exhaust-mid` | 90212SA5003 | 10 mm self-lock nut | 14 mm deep socket | 3 / 3 | probably new (self-lock) | UKP 85243, US 3 = 3 marks; take 17 too | sourced / probable |
| `hand-bolt-front`, `hand-bolt-rear`, `hand-guide-bolt` | 934020802008 | 8x20 | 12 mm socket | **2 / 3** | yes | UKP 85189, two for both places; 3 places marked, one is in doubt | sourced / probable |
| `hand-switch-screw` | 9390334210 | 4x10 tapping | Phillips no. 2 | 1 / 1 | yes | already entered; UKP 85189 | sourced / probable |

### Doors and body

| Marks | Number | Size | Tool | Car / marks | Use again? | Source and remarks | Number / tool |
|---|---|---|---|---|---|---|---|
| `door-front-clip`, `door-rear-clip` | 91560S84A01 | hole not found | forked trim tool | 28 / 28 | clip, take spares | already entered; US 14 + 14 = 28 marks | sourced / sourced |
| `door-front-grip`, `door-front-handle`, `door-rear-grip`, `door-rear-handle` | 9390345320 | 5x16 tapping | Phillips no. 2 | **10 / 12** | yes | UKP 85396, 84924; US 6 front and 4 rear, 12 marked: 2 at the rear too many, or another screw. Phillips: Crutchfield (US Fit 2007/08) | probable / sourced |
| `front-window` | 957010601208 | 6x12; six are 957010601008 (6x10) | 10 mm socket | 14 / 14 | yes | UKP 85226, US 8 + 6 = 14 marks; which is which: not told | sourced / probable |
| `rear-window` | 957010601008 | 6x10 | 10 mm socket | 14 / 14 | yes | UKP 84950, US 14 = 14 marks | sourced / probable |
| `glass-front`, `glass-rear` | 957010601608 | 6x16 | 10 mm socket | 8 / 8 | yes | UKP 85226, 84950; US 4 + 4 = 8 marks | sourced / probable |
| `channel-front`, `channel-rear` | 934050601608 | 6x16 | 10 mm socket | 4 / 4 | yes | UKP 85226, 84950; US 2 + 2; the rear view also has nut 9407106080 x2 | probable / probable |
| `front-latch`, `rear-latch` | 93600060280A | 6x28 flat screw | Phillips no. 3, firm push | 12 / 12 | yes | UKP 85227, 85228; US 6 + 6 = 12 marks | sourced / probable |
| `striker-front`, `striker-rear` | 90120SV4000 | 8 mm (not in the list) | not found: Phillips no. 3 and Torx set | 8 / 8 | yes | UKP 85227, 85228 "bolt, lock striker"; US 4 + 4 = 8 marks | sourced / not known |
| `hinge-door-front`, `hinge-body-front` | 90102S3N003 | 8x24.5; the other half 90101SZ3000 (8x22) | 12 mm socket | 16 / 16 | yes | UKP 84949, US 8 + 8 = 16 marks; which half is which: not told. 90102SFA305 (8x18) is a service bolt | sourced / probable |
| `hinge-door-rear` | 90102S3N003 | 8x24.5; nuts 90361SR3000 | 12 mm socket | **16 / 8** | yes | UKP 84952, US 8 bolts + 8 nuts; only 8 places marked | probable / probable |
| `strap-front` | 90141S04000 | 8x22 | 12 mm socket | 2 / 2 | yes | UKP 84949, US 2 = 2 marks | sourced / probable |
| `mirror-nut` | 9407106080 | 6 mm nut | 10 mm socket, magnet | 6 / 6 | yes | US mirror view x6 = 6 marks; no UK mirror view. 10 mm: CJ 13950 (UK 2009, next model) | probable / sourced |
| `gate-latch` | 90107S2G003 | 6x1.0 (HM) | 10 mm socket | 3 / 3 | yes | UKP 85229 "tailgate lock", US 3 = 3 marks. Could be a Phillips head: take no. 3 | sourced / probable |
| `gate-strut`, `strut-body` | 90106SAA000 | 6x14 | 10 mm socket | **8 / 6** | yes | UKP 85229, US 8; 6 marked | sourced / probable |
| `gate-hinge` | not found | 8x1.25 (HM) | 12 mm socket | 4 / 4 | yes | bolts on the tailgate side. The 4 nuts on the body side (probably 9407108080, UKP 85229, US 4) are not marked: HM drawing 00J18573900000MBAD01, reached from below the roof lining | not known / probable |
| `gate-stop` | 9405006080 | 6 mm flange nut | 10 mm socket | 2 / 2 | yes | UKP 85229, US 2 = 2 marks; 10 mm: owners of US Fits | probable / sourced |
| `gate-clip` | 91560S84A01 | hole not found | forked trim tool | **10 / 4** | clip, take spares | US lining view x16; 4 marked | probable / probable |

### Cabin

| Marks | Number | Size | Tool | Car / marks | Use again? | Source and remarks | Number / tool |
|---|---|---|---|---|---|---|---|
| `glovebox` | 90140SH3003 | 5x18 | 8 mm socket or Phillips no. 2 | 2 / 2 | yes | HM 5x0.8; UKP 85395, US 2; 90133SM4003 (5x16) is in the same view | probable / probable |
| `glove-clip` | 90666S84A01 | hole not found | trim tool | 6 / 6 | yes | UKP 85395 | probable / probable |
| `undercover-passenger` | not found |  | trim tool | **3 / 2** | yes | 2 marked | not known / probable |
| `undercover-driver-knob` | not found |  | fingers | 1 / 1 | yes | HM drawing | not known / probable |
| `undercover-driver-clip` | not found |  | trim tool | 1 / 1 | yes |  | not known / probable |
| `centre-clip` | 90666S84A01 | hole not found | trim tool | **9 / 7** | yes | UKP 85336; US 7 = 7 marks, Metra 9 | probable / sourced |
| `centre-bolt` | 90133SM4003 | 5x16 | 8 mm socket | 2 / 2 | yes | UKP 85336, US 2 = 2 marks; 8 mm: Metra (US Fit 2007/08) | sourced / sourced |
| `radio-screw` | 9391314420 | 4x16 tapping | Phillips no. 2 | 7 / 7 | yes | UKP 85336; Phillips: Metra | probable / sourced |
| `heater-cover-screw` | 9391314420 | 4x16 tapping | Phillips no. 2 | 1 / 1 | yes | UKP 85372; Phillips: Metra | probable / sourced |
| `heater-cover-clip` | not found |  | trim tool | 2 / 2 | yes |  | not known / probable |
| `fuse-cover` | not found |  | fingers | **4 / 2** | yes | 2 marked | not known / probable |
| `console-rear` | 90137SH3000 | 4x16 tapping | Phillips no. 2 | 2 / 2 | yes | already entered; UKP 85277 | sourced / probable |
| `console-front` | 91560SAAJ01 | hole not found | trim tool | 2 / 2 | clip, take spares | already entered; UKP 85277 | sourced / probable |
| `cluster-screw` | 9391314420 | 4x16 tapping | Phillips no. 2 | 4 / 4 | yes | UKP 85409, US 2; AII 37590 (US Fit 2007): 2 on the meter, 4 on the trim | probable / sourced |
| `column-cover` | 938930501408 | 5x14 | Phillips no. 2 | 3 / 3 | yes | UKP 85367, US 3 = 3 marks | sourced / probable |
| `column-nut` | 90361SR3000 | 8 mm flange nut | 12 mm socket | 2 / 2 | yes | UKP 85194, US 2 = 2 marks | sourced / probable |
| `column-bolt` | 934030802008 | 8x20 | 12 mm socket | 2 / 2 | yes | UKP 85194, US 2 = 2 marks | sourced / probable |
| `joint-bolt-upper`, `joint-bolt-lower` | 90135SZT000 | 8x1.25 (HM) | 12 mm socket | 2 / 2 | yes | UKP 85194, was 90135SF1000; US 2 = 2 marks | sourced / probable |
| `wheel-bolt` | 90161SV4003 | special | not found: 14, 17 and 19 mm | 1 / 1 | yes, nothing found on renewing | UKP 85411. Sources differ: 14 on a later Fit, 19 on an old Civic | sourced / not known |
| `airbag-nut` | 90321SP0A80 | 6 mm nut | 10 mm socket | 3 / 3 | yes | UKP 85336, US 3 = 3 marks. No airbag steps in this project | sourced / probable |
| `srs-bolt` | 90137S84A01 | 6x20 Torx | Torx T30 | 3 / 3 | NEW each time (HM: new Torx bolts at the sensors) | UKP 85249; HM says T30 for the front and side sensors, only "Torx" for the unit. HM text says 2 at the unit, its two drawings show 3 | sourced / probable |
| `belt-front-upper`, `belt-front-lower`, `belt-rear-upper`, `belt-rear-lower` | 90135S1F003 | 7/16-20 UNF | not found: 14, 16 and 17 mm | 8 / 8 | yes, thread lock (HM) | UKP 85215, US 4. A GD1 Jazz owner used 14 mm on the buckle bolt (FF 45765) | probable / not known |
| `seat-front-inner`, `seat-front-outer` | 90135S5A003 | 10x27 or 10x22 | 14 mm socket | 4 / 4 | yes | UKP 85211, 85212: 90135S5A003 US 4 + 90143SR3000 US 4 = 8 marks; which end: not told. 14: FF 45765 (GD1 Jazz) | probable / sourced |
| `seat-rear-inner`, `seat-rear-outer` | 90143SR3000 | 10x22 or 10x27 | 14 mm socket | 4 / 4 | yes | as the front bolts: FF 45765 (GD1 Jazz) | probable / sourced |
| `rear-seat` | 90135S5A003 | 10x27; or 82298TF0J01 (10x20) | 14 mm socket | 4 / 4 | yes | UKP 85050, 84931; 90143SV4003 was replaced by 82298TF0J01 | probable / probable |
| `handle-front`, `handle-rear` | not found | 5x0.8 (HM) | Phillips no. 2 | 8 / 8 | yes | US 90132SCC000 (5x25) x8 = 8 marks; no UK roof view | not known / probable |
| `visor` | not found |  | Phillips no. 2 | 4 / 4 | yes | US 90136S30003 (5x18) x4 = 4 marks | not known / probable |
| `ceiling-lamp` | 90131S47003 | 5x16 | Phillips no. 2 | 2 / 2 | yes | UKP 84879, US 2 = 2 marks | probable / probable |
| `map-lamp` | 90131S30003 | 6x16 | Phillips no. 2 or 3 | 2 / 2 | yes | UKP 84879, US 1 | probable / probable |
| `mirror-foot` | not found |  | Phillips no. 2 | 3 / 3 | yes | US 93600050200A (5x20) x3 = 3 marks | not known / probable |
| `lining-rear` | 90671S0D003ZF | 7 mm clip | trim tool | 2 / 2 | yes | UKP 85202 "clip, roof"; colour letters may differ | probable / probable |
| `pillar-upper`, `pillar-lower`, `pillar-centre` | 91560S84A11 | hole not found | trim tool | 10 / 10 | upper clips: NEW, the pin breaks (HM) | UKP 85215 "pillar garnish"; place not told, US uses 91560SAA003 for most | probable / probable |
| `kick`, `sill-front`, `sill-rear`, `quarter`, `rear-trim` | not found |  | trim tool | 34 / 34 | clip, take spares | no UK trim view; US mix of 91560SAA003, 91560S84A01, 91560S5BE81 | not known / probable |
| `boot-side-clip` | not found |  | trim tool | 10 / 10 | clip, take spares | US 91560S84A01 x16 for boot and tailgate | not known / probable |
| `boot-side-screw` | not found |  | Phillips no. 2 | 4 / 4 | yes | US 90144SP0000 (4x16) x2 + 9391315480 (5x16) x2 = 4 marks | not known / probable |
| `boot-floor` | not found |  | trim tool | 7 / 7 | yes |  | not known / probable |
| `tie-down` | not found | 6x1.0 (HM) | 10 mm socket | 4 / 4 | yes |  | not known / probable |

### Heater

| Marks | Number | Size | Tool | Car / marks | Use again? | Source and remarks | Number / tool |
|---|---|---|---|---|---|---|---|
| `hv-mount` | 90321SV4003 | 6 mm nut | 10 mm socket | 3 / 3 | yes | UKP 85374: nuts, the marks say bolts | probable / probable |
| `hv-blower` | 934050601608 | 6x16 | 10 mm socket | 2 / 2 | yes | UKP 85373, the only M6 bolt | probable / probable |
| `hv-motor` | 9390344320 | 4x12 tapping | Phillips no. 2 | 3 / 3 | yes | UKP 85373, US 3; 90132SR3003 (5x16) also US 3 | probable / probable |
| `hv-resistor` | 79121SW5003 |  | Phillips no. 2 | 2 / 2 | yes | UKP 85373, first in the view, US 2 = 2 marks | sourced / probable |
| `hv-cover`, `hv-evap`, `hv-valve-cover` | 9391314420 | 4x16 tapping | Phillips no. 2 | 10 / 10 | yes | UKP 85374; 90127S3N003 is the other 4x16 | probable / probable |
| `hv-pipe-clamp` | 90133SR3003 | 4x16 | Phillips no. 2 | 1 / 1 | yes | UKP 85374 | probable / probable |
| `hv-hose` | 90661S04003 | hose clip | pliers | 4 / 4 | yes | UKP 85181; the other end 19513PE0003, was 91405PK1003 | probable / probable |
| `hv-cable-temperature`, `hv-cable-direction`, `hv-cable-recirculation` | not found |  | small flat screwdriver | 3 / 3 | yes |  | not known / probable |
| `hv-rear` | not found |  | trim tool | 4 / 4 | yes |  | not known / probable |

## Special fasteners without a mark
| What | Number | Tool | Source and car | Level of the tool |
|---|---|---|---|---|
| Crankshaft pulley bolt | not in the UK views read; US 90017PWAG02 (14x36) | 19 mm socket, tool to hold the pulley, long bar | HM 00A14673217531KDAT00, Europe 2002 to 2005 | sourced |
| Lambda sensor, front | 36531PWEE01, also sold as 36531PWEG01 | 22 mm slotted socket, M18x1.5 | spareto.com 175917 (febi), Jazz 2002 to 2008; page read | sourced |
| Lambda sensor, rear | 36532PWEG01 | 22 mm slotted socket, M18x1.5 | spareto.com 175922 (febi), Jazz 2002 to 2008; page read | sourced |
| Bleed screws, front and rear | 43352SM4951, cap 43353SD5003 | not found: take 8 and 10 mm ring spanners | UKP 85184, 85183 | not known |
| Front caliper slide pins | 45235S0A003 (A), 45262S0A003 (B) | thin open spanner, 17 or 19 mm: take both | UKP 85184; 19: US 2007/08 owner guide, summary; 17: FF 73069 (2009 Fit, next model) | not settled |
| Rear caliper bolts (disc brakes) | 45240SC2003 (8x22) | 12 mm; bracket 14 mm (90103SN7003, 10x25) | UKP 85183; Autodoc GD, summary | probable |
| Bolts to push off a front disc | two plain 8x1.25 bolts | 12 or 13 mm | FF 73069 (2009 Fit) quotes a manual | probable |
| Driver's airbag bolts | 90134S6AA80 (6x23) | Torx T30, new bolts | UKP 85411; Honda manuals, summary. **No airbag steps in this project** | probable |

## Clips and what can replace them
Measure the hole before you buy: other makes copy the shape, not the exact clip.

| Honda number | Hole | Head / stem | Other makes | Where |
|---|---|---|---|---|
| 91503SZ3003 | 10 mm | 20 / 13 mm | Auveco 19233, Kent P15599, Kimball 13097 | bumper, undertray |
| 91503SZ5003 | 10 mm | 20 / 18 mm | Auveco 20564, Lawson KT13321, Kimball 13312 | top of the front bumper |
| 91501S04003 | 8 mm | 20 / 10 mm | Kent P23453, Würth 502.21651 | arch liner |
| 91512SX0003, now 91501S04003 | 8 mm | 20 / 11 mm | Auveco 19239, Kimball 13098 | washer bottle, condenser |
| 91545SE0003 | 8 mm | 20 / 14 mm | Kimball (summary) | front wing |

- Auveco figures: catalogue page 573, 2013, Acura section, read as a picture (dixied.com/media/Auveco_Pages1/apc573.pdf). They speak of the clip, not of a Jazz.
- Hole size not found: 91560S84A01 (doors), 91501STK003 (bonnet pad), 90602SAA003, 90602SX0003 and 91501SL4003 (cowl), 91560SAAJ01 (console), 90666S84A01 (dash).

## Tools to bring, by job
**Always:** ratchet, 75 and 150 mm extensions, 8, 10, 12, 14, 17 and 19 mm sockets, Phillips no. 2 and no. 3, small flat screwdriver, forked trim tool, clip remover, magnet, torch, gloves, tape and marker, bags for the bolts. The list below names what each job really uses.

| Job | Tools | Doubt |
|---|---|---|
| Front bumper | clip remover, Phillips no. 2 (normal and stubby), 10 mm socket | the 2 undertray screws: Phillips or 10 mm |
| Headlight | the front bumper's tools; 10 mm socket with extension, Phillips no. 2 | |
| Rear bumper | Phillips no. 2, clip remover, Allen keys 4 and 5 mm, 10 mm socket; 8 mm long socket for the lamps | Allen size not known |
| Rear light | 8 mm long socket, small extension, trim tool | the 4 lower fixings are not known: take 10 mm too |
| Battery | 10 mm socket, 10 mm spanner | |
| Glovebox | 8 mm socket, Phillips no. 2, trim tool | either may fit |
| Pollen filter | the glovebox tools, or none if only the lid is let down | see `jobs/pollenFilter.ts` |
| 1 Door mirror | 10 mm socket with extension, magnet, trim tool, Phillips no. 2, string | |
| 2 Radio | 8 mm socket, Phillips no. 2, trim tool, cloth | |
| 3 Front door trim | Phillips no. 2, small flat screwdriver, forked trim tool | |
| 4 Front window regulator | the door trim's tools, 10 mm socket with extension, tape or wedge for the glass | |
| 5 Front wipers | 14 mm and 10 mm sockets, clip remover, Phillips no. 3, small puller for the arms | 14 mm is worked out from the 10 mm nut |
| 6 Ignition coils | 10 mm socket, extension, small flat screwdriver; for the plugs a 16 mm thin plug socket and 225 mm of extension | |
| 7 Air filter housing | 10 and 12 mm sockets, Phillips no. 2, pliers | |
| 8 Alternator | 10, 12 and 14 mm sockets, 12 mm deep socket, long extension, joint, 10 mm spanner | alternator bolts are not in the UK list |
| 9 Starter | 10, 12, 13, 14 and 17 mm sockets, long extension, swivel joint, breaker bar | cable nut 12 or 13 |
| 10 Radiator fan | 10 mm socket short and long, card to protect the radiator | |
| 11 Wheel | 19 mm deep socket and long bar, jack, stands, chocks, torque wrench | one guide says 17: the wheel brace of the car settles it |
| 12 Pollen filter | as above | |
| 13 Boot trim | trim tool, Phillips no. 2, 10 mm socket; 14, 16 and 17 mm for the belt bolts | belt bolt head not known |
| 14 Rear door trim | as 3 | |
| 15 Tailgate trim, rear wiper | trim tool, clip remover, 10 mm socket | |
| 16 Instruments | Phillips no. 2, cloth, tape | |
| 17 Heater panel | Phillips no. 2, 8 mm socket, trim tool, small flat screwdriver | |
| 18 Front wing | the bumper's tools, 10 mm socket, clip remover, stubby Phillips no. 2, thin blade for the sealer | number of bolts not settled |
| 19 Bonnet | 10 mm socket or ring, marker, blankets, a helper | |
| 20 Door as a whole | 12 mm socket or ring with long bar, trim tool, marker, padded support, a helper | |
| 21 High brake lamp, plate lamps | 10 mm socket, trim tool; plate lamps: fingers | |
| 22 Throttle body | 12 mm socket, 10 mm socket for the airbox, pliers, 2 hose clamps, tray | |
| 23 Exhaust rear box | 13 mm socket, 14 and 17 mm deep sockets, long bar, rust oil, hanger pliers, goggles | |

## Differences for the owner of the marks
- `engine-cover`: two special **bolts**, 90001PWA000. The mark said nut and has been corrected.
- `gate-hinge`: the marks are the bolts on the tailgate. The 4 nuts on the body side are not marked.
- `hv-mount`: the list points to **nuts** (90321SV4003), the mark says bolt. Open.
- `srs-bolt`: the manual's text says 2 Torx bolts, its two drawings show 3. The 3 marks stay.
- `hinge-door-rear`: 16 fixings in the US list, 8 marked. The owner of the marks left the body side out on purpose: a photo of a UK 2008 car shows bare paint there.
- `fan`: 4 bolts at the top, by an owner; 8 marked, and the feet probably stand on pegs.
- `door-rear-grip` and `door-rear-handle`: 6 marked, 4 screws of this size in the US list.
- `pump`: 5 bolts on the US 1.5, 6 marked. The UK list has no page for it.
- More on the car than marked: undertray clips, cowl clips, arch liner, wiper frame, airbox clips, tailgate trim, tailgate struts, centre panel, fuse cover.

## Check of the numbers already entered
All 34 rows of `FIXING_NUMBERS` are in the UK list, and none disagrees with this file. `hand-bolt-front` keeps the doubt noted on its mark. The threads given on the marks agree with the sizes here wherever both exist (checked by script).

## Conflicts and gaps
- **Not found:** head of the seat belt bolts, steering wheel bolt, brake hose bolt, bleed screws, door strikers, steering rack bolts, idler bolt, Allen size of the rear bumper bolts.
- **No page in the UK list read:** alternator, starter, water pump, gearbox and lever fasteners, door mirror, roof and boot trim. US numbers are given as remarks only: do not order by them.
- **Driveshaft nut:** 32 mm is supported by a seller, but no UK number was found.
- **Front caliper pin:** 19 mm in a guide for the 2007/08 Fit, 17 mm in one for the 2009 Fit.
- **Gearbox filler:** 17 mm by one owner of a 2013 car, 18 by others.

## Sites that refuse automatic reading
- club.autodoc.co.uk answered with a bot check. No page of it was read. Its sizes come from search summaries and count as probable.
- kimballmidwest.com did not answer. Its clip numbers come from search summaries: probable.

## Pages read
fitfreak.net topics 73069, 93436, 50230, 45765, 47997, 57956, 89035, 77262, 71702 (95672 and 98562 are quoted from `takeoff-facts.md`); honda-tech.com 1885652 and 3355381; spareto.com 175917 and 175922; dixied.com catalogue page; JC Whitney article on the 2007 to 2008 Fit; the i-DSI blog. Honda sheets and the manual were read from the copies on disk.


## Ready to paste

### `TOOL_SIZES` in `extra.ts`
Rows end in `e` when probable. Estimated rows for brakes, steering and suspension are left out, because the test forbids them; they are listed below the block. Rows whose tool is not known and the airbag rows are left out too. Ids of the newest mark batch may not exist yet in the live copy.

```
tray-screw | Phillips no. 3 or 10 mm socket | HM 9.8 N·m 6x1.0; UKP 85349 lists only this M6 bolt-washer and 90149SAA003 | e
tray-tab | clip remover | UKP 85349, 85260; count HM: 6 on the car, 2 marked | e
tray-corner | clip remover | UKP 85349; could also be 91501S04003 (8 mm hole): measure | e
bumper-top | clip remover | UKP 85349 "clip, bumper face", US quantity 6+2; clips under the bonnet edge: FF 50230 (US GD) | e
bumper-arch | Phillips no. 2 | UKP 84943 (fender view); a screw in each arch: FF 50230 (US GD); Phillips: FF 77262 (US 2007). 9390345480 (5x20, view 85349) fits the same size
grille-screw | Phillips no. 2 | UKP 85349; US quantity 2 agrees with 2 marks | e
liner-clip | clip remover | UKP 84943 "clip, inner fender"; US quantity 8, HM 9 with one more; 8 marked | e
liner-screw | Phillips no. 2, stubby | UKP 84943; stubby Phillips: AII 37489 (US Fit 2008)
liner-foot | clip remover or flat screwdriver | HM draws a clip with a centre screw | e
floor-cover | clip remover | HM counts | e
wing-bolt | 10 mm socket | UKP 84943, US quantity 10; 90108S0A003 (6x15) is in the same view, same 10 mm head | e
beam-low,beam-high | 12 mm socket | UKP 85349, the only M8 bolt of the view; US has other numbers | e
fuel-flap | Phillips no. 2 | already entered; UKP 85351 | e
bonnet-lock | 10 mm socket | HM 6x1.0; UKP 85225, US quantity 3 | e
hinge-bonnet,bonnet-hinge | 10 mm socket | UKP 85225, US quantity 8 = 8 marks | e
bonnet-seal | clip remover | US 91567SR2013, quantity 9; not in the UK list | e
bonnet-pad | clip remover | UKP 85225 "engine hood insulator", US quantity 7 | e
lamp-bracket,lamp-rear,lamp-under | 10 mm socket | UKP 85384; HM draws 3 bolts and 1 screw a lamp. 10 mm heads: owner on fitfreak (US GD, summary), who counts 4 bolts | e
lamp-beam | 10 mm socket | UKP 85384 | e
lamp-side | Phillips no. 2 | UKP 85384 "tapping, special"; plastic grommet 90682SB0003, now 90682SN7G00 | e
tail-nut | 8 mm socket, long | already entered; UKP 85167, US quantity 6 | e
rear-arch-screw,rear-side-screw | Phillips no. 2 | US bumper view x8 = 8 marks; UK bumper view gives 9390345480 (5x20) and 9390325320 (5x16) instead | e
rear-under | clip remover | UKP 85349 | e
cowl-rear | clip remover | UKP 85225 "cowl top", US 4; 5 marked | e
cowl-end | clip remover | UKP 85225 "cowl top", US 2 | e
cowl-front | clip remover | UKP 85225 "front cowl", US 3; 2 marked | e
wiper-nut-driver,wiper-nut-passenger | 14 mm socket | UKP 85175. 76521SAA004 (also 10 mm) is taken for the motor crank | e
wiper-frame | 10 mm socket | UKP 85175, US 2; HM draws 3, 2 marked. The third may be 76506SAA004 (6x14) | e
wiper-motor | 10 mm socket or Phillips no. 3 | UKP 85175, US 2 | e
gate-wiper-nut | 10 mm socket | UKP 85042, US 1 | e
gate-wiper-motor | 10 mm socket | UKP 85042, US 3 = 3 marks | e
air-lid | fingers | already entered; US 4, 2 marked | e
battery-clamp-front,battery-clamp-rear | 10 mm socket | UKP 85244, US 2; hook bolt 31513SP0010 | e
battery-lead | 10 mm spanner | UKP 85244, US 2 | e
washer-bolt | 10 mm socket | UKP 85176, the only M6 bolt, US 2 = 2 marks | e
fan | 10 mm socket | UKP 84996, US 2 + one 934050601604 (6x16) a fan; 10 mm: FF 98562 (US 2007/08). 8 marks: lower feet in doubt
reserve-bolt | 10 mm socket | UKP 84997, US 1 = 1 mark | e
filler-tab | 10 mm socket | UKP 84997, US 2 | e
engine-cover | 10 mm socket | UKP 84959, US 2. A bolt, not a nut. 10 mm: HMB (i-DSI)
throttle-bolt | 12 mm socket | UKP 85264; US 4 of the 8x60. View 85263 also has a 6x50: check | e
rail-nut | 10 mm socket | UKP 85264, studs 92900060250B, US 2 | e
coil-rear,coil-front | 10 mm socket, extension | already entered; 10 mm: HMB (i-DSI)
spark-in,spark-ex | 16 mm thin plug socket, long extension | UKP 84962, NGK BKR6E-11; Denso K20PR-U11 is 980795615E. 16 mm: HMB and plug makers
egr-bolt-front,egr-bolt-rear | 12 mm socket | already entered; UKP 84961 | e
cover-f1,cover-f2,cover-f3,cover-r1,cover-r2,cover-r3,cover-end | 10 mm socket | already entered; UKP 84968, US 7 = 7 marks | e
thermostat | 10 mm socket | no UK page; US water pump view: 6x20 and 6x12 | e
pump | 10 mm socket | no UK page; US 957010603508 x5, 6 marked | e
pump-pulley | 10 mm socket | no UK page; US 90013PCX000 x3 = 3 marks | e
alternator-lock | 12 mm socket | no UK page; US 957010802207 (8x22) | e
alternator-mount | 14 mm socket | no UK page; US 958011004508 (10x45). An owner had 12 mm on a later Fit: take both | e
alternator-cable | 10 mm socket | HM thread; battery off first | e
starter-bolt-10 | 14 mm socket | FF 95672 (US GD3)
starter-bolt-12 | 17 mm socket | FF 95672 (US GD3)
starter-cable | 12 or 13 mm socket | FF 95672 says 13, another FF thread 12: take both
oil-drain | 17 mm socket | already entered; UKP 85270; 17: Autodoc GD 1.4 i-DSI (summary) | e
filter-holder | filter: 65 mm cap wrench | already entered; 65 mm: US 2008 Fit 1.5 filter
pan-front,pan-rear | 10 mm socket | UKP 85270; US 10 + 2 = 12 marks. Which two are long: not told | e
pan-front-m8 | 12 mm socket | already entered | e
dipstick-bolt | 10 mm socket | UKP 85270, 84973 | e
gearbox-joint | 12 mm socket | see gearbox-parts-list.md | e
gearbox-hanger | 12 mm socket | usual for the thread | e
shift-cover | 10 mm socket | usual for the thread | e
lever-bolt | 12 mm socket | no UK page | e
gearbox-drain | 3/8 inch square drive | drawing HM 01E34100041701MDAD01 shows the recess; 3/8: FF (US Fit, 2009 and GD)
gearbox-filler | 17 mm spanner | one 2013 Fit owner; others say 18 | e
gearbox-mount | 14 mm socket on the nut | UKP 85015 | e
mount-rear,mount-rear-gear | 14 mm socket | UKP 85015, US 3; the other three probably 90167SAA010 (10x25). Same head | e
mount-rear-long | 17 mm socket | UKP 85015, the only long 12 mm bolt, US 1 | e
mount-top-long | 14 mm socket | UKP 85015, the only long 10 mm bolt, US 1 | e
mount-top-short,mount-top-body,mount-front-body,mount-front-gear,mount-front-mid | 14 mm socket | UKP 85015 has eight 10 mm bolts and does not say which goes where | e
mount-right | 14 mm socket | UKP 85015; probably 90163S5A000 (10x20) | e
mount-right-mid | 17 mm socket | UKP 85015, US 1 | e
mount-right-arm | 14 mm socket | UKP 85015, US 4 | e
wheel-front,wheel-rear | 19 mm socket | sellers give 19 mm for 90304SA5013 on the Jazz GD 1.4 i-DSI; US list 16 of it; Honda-Tech 3355381 (US Fit 2008)
disc-screw | impact driver, Phillips no. 3 (JIS) | already entered; FF 93436 (US 2007 Fit). Two 8x1.25 bolts push the disc off: FF 73069, quoting a manual (2009 Fit)
subframe-front | 19 mm socket | already entered; JC Whitney article (US Fit 2007/08)
subframe-rear | 19 mm socket | already entered; same article
link-top | 14 mm ring, 5 mm Allen key | UKP 85190, US 2; FF 71702 (US 2007 Fit), HM 5 mm. Other makes' links: 15 to 18 mm
link-low | 14 mm ring, 5 mm Allen key | UKP 85190, was 90306SB2013; new nut and hex key: HM; tool as link-top
tank-strap | 14 mm socket | already entered; UKP 85160 | e
exhaust-joint | 13 mm socket, long bar | already entered; AII 37490 (US Fit 2008)
exhaust-front | 13 mm socket, long bar | UKP 85243, US 4 for both joints | e
exhaust-mid | 14 mm deep socket | UKP 85243, US 3 = 3 marks; take 17 too | e
door-front-clip,door-rear-clip | forked trim tool | already entered; US 14 + 14 = 28 marks
door-front-grip,door-front-handle,door-rear-grip,door-rear-handle | Phillips no. 2 | UKP 85396, 84924; US 6 front and 4 rear, 12 marked: 2 at the rear too many, or another screw. Phillips: Crutchfield (US Fit 2007/08)
front-window | 10 mm socket | UKP 85226, US 8 + 6 = 14 marks; which is which: not told | e
rear-window | 10 mm socket | UKP 84950, US 14 = 14 marks | e
glass-front,glass-rear | 10 mm socket | UKP 85226, 84950; US 4 + 4 = 8 marks | e
channel-front,channel-rear | 10 mm socket | UKP 85226, 84950; US 2 + 2; the rear view also has nut 9407106080 x2 | e
front-latch,rear-latch | Phillips no. 3, firm push | UKP 85227, 85228; US 6 + 6 = 12 marks | e
hinge-door-front,hinge-body-front | 12 mm socket | UKP 84949, US 8 + 8 = 16 marks; which half is which: not told. 90102SFA305 (8x18) is a service bolt | e
hinge-door-rear | 12 mm socket | UKP 84952, US 8 bolts + 8 nuts; only 8 places marked | e
strap-front | 12 mm socket | UKP 84949, US 2 = 2 marks | e
mirror-nut | 10 mm socket, magnet | US mirror view x6 = 6 marks; no UK mirror view. 10 mm: CJ 13950 (UK 2009, next model)
gate-latch | 10 mm socket | UKP 85229 "tailgate lock", US 3 = 3 marks. Could be a Phillips head: take no. 3 | e
gate-strut,strut-body | 10 mm socket | UKP 85229, US 8; 6 marked | e
gate-hinge | 12 mm socket | bolts on the tailgate side. The 4 nuts on the body side (probably 9407108080, UKP 85229, US 4) are not marked: HM drawing 00J18573900000MBAD01, reached from below the roof lining | e
gate-stop | 10 mm socket | UKP 85229, US 2 = 2 marks; 10 mm: owners of US Fits
gate-clip | forked trim tool | US lining view x16; 4 marked | e
glovebox | 8 mm socket or Phillips no. 2 | HM 5x0.8; UKP 85395, US 2; 90133SM4003 (5x16) is in the same view | e
glove-clip | trim tool | UKP 85395 | e
undercover-passenger | trim tool | 2 marked | e
undercover-driver-knob | fingers | HM drawing | e
undercover-driver-clip | trim tool | kind of clip | e
centre-clip | trim tool | UKP 85336; US 7 = 7 marks, Metra 9
centre-bolt | 8 mm socket | UKP 85336, US 2 = 2 marks; 8 mm: Metra (US Fit 2007/08)
radio-screw | Phillips no. 2 | UKP 85336; Phillips: Metra
heater-cover-screw | Phillips no. 2 | UKP 85372; Phillips: Metra
heater-cover-clip | trim tool | kind of clip | e
fuse-cover | fingers | 2 marked | e
console-rear | Phillips no. 2 | already entered; UKP 85277 | e
console-front | trim tool | already entered; UKP 85277 | e
cluster-screw | Phillips no. 2 | UKP 85409, US 2; AII 37590 (US Fit 2007): 2 on the meter, 4 on the trim
seat-front-inner,seat-front-outer | 14 mm socket | UKP 85211, 85212: 90135S5A003 US 4 + 90143SR3000 US 4 = 8 marks; which end: not told. 14: FF 45765 (GD1 Jazz)
seat-rear-inner,seat-rear-outer | 14 mm socket | as the front bolts: FF 45765 (GD1 Jazz)
rear-seat | 14 mm socket | UKP 85050, 84931; 90143SV4003 was replaced by 82298TF0J01 | e
handle-front,handle-rear | Phillips no. 2 | US 90132SCC000 (5x25) x8 = 8 marks; no UK roof view | e
visor | Phillips no. 2 | US 90136S30003 (5x18) x4 = 4 marks | e
ceiling-lamp | Phillips no. 2 | UKP 84879, US 2 = 2 marks | e
map-lamp | Phillips no. 2 or 3 | UKP 84879, US 1 | e
mirror-foot | Phillips no. 2 | US 93600050200A (5x20) x3 = 3 marks | e
lining-rear | trim tool | UKP 85202 "clip, roof"; colour letters may differ | e
pillar-upper,pillar-lower,pillar-centre | trim tool | UKP 85215 "pillar garnish"; place not told, US uses 91560SAA003 for most | e
kick,sill-front,sill-rear,quarter,rear-trim | trim tool | no UK trim view; US mix of 91560SAA003, 91560S84A01, 91560S5BE81 | e
boot-side-clip | trim tool | US 91560S84A01 x16 for boot and tailgate | e
boot-side-screw | Phillips no. 2 | US 90144SP0000 (4x16) x2 + 9391315480 (5x16) x2 = 4 marks | e
boot-floor | trim tool | kind of clip | e
tie-down | 10 mm socket | usual for the thread | e
hv-mount | 10 mm socket | UKP 85374: nuts, the marks say bolts | e
hv-blower | 10 mm socket | UKP 85373, the only M6 bolt | e
hv-motor | Phillips no. 2 | UKP 85373, US 3; 90132SR3003 (5x16) also US 3 | e
hv-resistor | Phillips no. 2 | UKP 85373, first in the view, US 2 = 2 marks | e
hv-cover,hv-evap,hv-valve-cover | Phillips no. 2 | UKP 85374; 90127S3N003 is the other 4x16 | e
hv-pipe-clamp | Phillips no. 2 | UKP 85374 | e
hv-hose | pliers | UKP 85181; the other end 19513PE0003, was 91405PK1003 | e
hv-cable-temperature,hv-cable-direction,hv-cable-recirculation | small flat screwdriver | kind of clip | e
hv-rear | trim tool | kind of clip | e
```

**Left out, because probable:** spindle-nut (32 mm socket, long bar); caliper-bolt (12 mm; hold the pin with a thin 17 or 19 mm spanner); bracket-bolt (17 mm socket); rear-hub (14 mm socket); strut-nut (17 mm socket and spanner); strut-top (17 mm ring, Allen key in the rod); arm-front (17 mm socket); ball-joint (17 mm socket); bar-clamp (12 mm socket); rack-clamp (14 mm socket); axle-pivot (17 mm socket); rear-damper-lower (14 mm socket); hand-bolt-front,hand-bolt-rear,hand-guide-bolt (12 mm socket); hand-switch-screw (Phillips no. 2); column-cover (Phillips no. 2); column-nut (12 mm socket); column-bolt (12 mm socket); joint-bolt-upper,joint-bolt-lower (12 mm socket).

### New rows for `FIXING_NUMBERS` in `numbers.ts`
Sourced rows only. Rows where two numbers share the marks (oil pan, front window, front door hinges, battery leads, plugs) are left out.

```
liner-clip | 91501S04003
hinge-bonnet | 90108S0A003
bonnet-hinge | 90108S0A003
bonnet-pad | 91501STK003
lamp-side | 90101SAA003
rear-top-bolt | 90149SAA003
wiper-nut-driver | 94001100800S
wiper-nut-passenger | 94001100800S
gate-wiper-nut | 94001060800S
gate-wiper-motor | 934010601608
battery-clamp-front | 9405006080
battery-clamp-rear | 9405006080
washer-bolt | 934050601608
engine-cover | 90001PWA000
rail-nut | 9405006080
track-rod | 9403010080
link-top | 90002S10000
link-low | 90212SA5003
axle-pivot | 90185SAA020
damper-top | 90364SG0004
exhaust-mid | 90212SA5003
hand-guide-bolt | 934020802008
rear-window | 957010601008
glass-front | 957010601608
glass-rear | 957010601608
front-latch | 93600060280A
rear-latch | 93600060280A
striker-front | 90120SV4000
striker-rear | 90120SV4000
strap-front | 90141S04000
gate-latch | 90107S2G003
gate-strut | 90106SAA000
strut-body | 90106SAA000
centre-bolt | 90133SM4003
column-cover | 938930501408
column-nut | 90361SR3000
column-bolt | 934030802008
joint-bolt-upper | 90135SZT000
joint-bolt-lower | 90135SZT000
wheel-bolt | 90161SV4003
airbag-nut | 90321SP0A80
srs-bolt | 90137S84A01
hv-resistor | 79121SW5003
```
