# Part numbers: the cards still without one, in order of need

31 December 2026, from the live files as they were at 22:46. 414 cards, 107 without a number. `numbers-gaps.md` holds the sources of rows already entered, so this list has its own file. Ten rows were entered at 22:51 on 31 December 2026: the split pin, the front mainshaft bearing and the eight under "Ready to enter". Nothing else here is on a card. No page was fetched for it.

Source codes (US08, PQ08R, AM06D and so on) are explained in `numbers-gearbox.md`. "UK list" is `parts_uk.csv`, Honda's list for this car.

## Counts

| Top 30 | Cards |
|---|---|
| Confirmed for this car | 1 |
| Read on an opened page, but only in the list for the US 1.5 (2008 Fit) | 9 |
| Probable, seen only in search results: read the page or ask a dealer first | 9 |
| Only another variant found | 5 |
| Nothing found | 6 |

Of the other 77: 31 have a held number, two of them on cards that already show a shim table. 33 have none, and 13 are not sold on their own, are not parts, or are not identified.

## Top 30

Service and wear first, then scrapyard parts, then the gearbox. "Worn" marks a card with a "worn part" entry in `ageing.json`.

| Rank | Card | Name | Number | Status | Source | Depends on |
|---|---|---|---|---|---|---|
| 1 | mirrors (worn) | Door mirrors | 76200-SAA-G11, -G12, -G54 | other variant | Makers' pages name the 1.4 i-DSI, but these mirrors are for the wheel on the left (`numbers-last.md`, `numbers-service.md`) | side, colour, electric or manual |
| 2 | spareWheel | Spare wheel | 42700-SAA-G41 | other variant | Megazip, search result: Jazz 1.2 of 2006, German area | engine, VIN |
| 3 | gbForkBoot (worn) | Boot, release fork | 22841-PWL-000 | US 1.5 list only | US08; PQ08R (2008 Jazz list, engine not stated) | - |
| 4 | gbSlaveBoot (worn) | Boot, slave cylinder | - | none | Complete cylinder: 46930-SAA-013 | - |
| 5 | gbBootBand | Boot bands | 44327-SV4-305 and 44329-SV4-305, or 44327-S04-N01 and 44329-S04-N01 | probable, search only | AM06D: 2006 1.4 SE, but CVT | make of boot, build country |
| 6 | gbReleaseFork | Release fork | 22821-PWL-000 | US 1.5 list only | US08; PQ08R. The UK list has two forks | build country (VIN) |
| 7 | gbReleaseForkBolt | Release fork bolt | 22825-PX5-A00 | US 1.5 list only | US08; PQ08R; AMP (L13A1 to A3) | - |
| 8 | gbReleaseSpring | Release fork set spring | 22835-PWL-000 | US 1.5 list only | US08; PQ08R | - |
| 9 | gbBleeder | Bleeder screw, slave cylinder | 43352-568-003 | US 1.5 list only | US08; PQ05CM (2005 1.4, left-hand drive) | - |
| 10 | gbBleederCap | Bleeder screw cap | 43353-SD5-003 | US 1.5 list only | US08; PQ05CM. The UK list has this number for the brake bleeders | - |
| 11 | gbSlaveORing | O-ring, clutch line | 46943-S5A-003 or 46949-S5A-003 | US 1.5 list only | US08; PQ05CM. Neither says which sits at the slave cylinder | place |
| 12 | gbSlaveCup | Piston cup | - | none | Complete cylinder: 46930-SAA-013 | - |
| 13 | gbSlavePiston | Slave cylinder piston | - | none | As above | - |
| 14 | gbSlaveSpring | Slave cylinder spring | - | none | As above | - |
| 15 | gbPushRod | Push rod | - | none | - | - |
| 16 | gbRollPin | Roll pins | 46931-S5A-003 | US 1.5 list only | US08; PQ05CM | - |
| 17 | gbSlaveUnion | Clutch line union | - | none | - | - |
| 18 | gbCotterPin | Split pins, cable ends, 3 | 94201-20180 | **confirmed** | UK list, steering box view (85256, no. 37), gives this number for a 2.0 x 18 split pin. The 2008 UK gear lever page gives 2.0 x 18 and draws three (`docs-gearbox.md`, B-34 no. 14) | - |
| 19 | gbCableClip | Shift cable clips | 54357-SF1-003 | US 1.5 list only | US08; MZCITY08 (same cable) | - |
| 20 | gbShaftSetRing | Set rings, inner joints | 44319-S04-300 | probable, search only | AM06D: CVT car, same shaft numbers. The US number differs | - |
| 21 | gbTripodClip | Circlips, inner joints | 44338-S04-300 | probable, search only | AM06D | - |
| 22 | gbShaftStopRing | Stopper rings, outer joints | 44337-S04-300 | probable, search only | AM06D | build country |
| 23 | gbShaftDamper | Dynamic damper, right driveshaft | 44351-SR1-982 | probable, search only | AM06D. Marked discontinued there | - |
| 24 | roofLining (worn) | Roof lining | 83200-SLN-A01ZA | other variant | US list: another roof | body |
| 25 | cabinTrim (worn) | Kick trims, right and left | 83111-SAA-G02ZA, 83161-SAA-G02ZA | other variant | US list: left-hand drive. No number held for the pillar trims | side, colour |
| 26 | bootFloor | Boot floor | 84521-SLN-A10ZA | other variant | US list, "lid, spare tire" | body |
| 27 | gbHub34 | 3rd/4th synchro hub | 23623-PLW-315, set with the sleeve | probable, search only | MZ08M: 2008 Jazz GD1, L13A, 5-speed manual, General region | - |
| 28 | gbSleeve34 | 3rd/4th synchro sleeve | same set | probable, search only | As above. Older number 23623-PLW-305 | - |
| 29 | gbHub12 | 1st/2nd synchro hub | 23521-PLW-315, set with the sleeve | probable, search only | MZ08GD5 (1.2), MZCITY05 (City), AMP (L13A1 to A8) | engine |
| 30 | gbSleeve12 | Reverse gear (1st/2nd sleeve) | same set | probable, search only | As above | engine |

### Ready to enter

Confirmed. `n` is the mark for standard hardware.

```
@gbCotterPin
Split pin, 2.0 x 18 mm | 9420120180 | 3 | | | n
```

Entered on 31 December 2026 as "Estimated" (`eu`). All eight numbers were read in the 2008 list for the US 1.5 (US08). They were also seen in search results of a Jazz list: PQ08R for the four clutch release parts, PQ05CM for the slave cylinder parts. Left out: `gbCableClip`, 54357-SF1-003, three. It is in the US list and was seen for a City with the same cable, but not in a Jazz list.

```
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
```

## Numbers on cards that Honda has replaced

- 53 rows on the cards show both the current and the older number. In the UK list, no number shown on a card has a later one that the card leaves out.
- **Out of date on a card until 31 December 2026:** `gbBearingMainFront` showed 91002-PHR-003. hondapartsnow says that 91002-PHR-013 replaces it. The kit page of bearingoptions.co.uk, for the Jazz 1.2 and 1.4 of 2002 to 2008 with 5-speed manual, lists both numbers for this bearing, without saying that one replaced the other. The UK list itself was read with -003.
- **Two spellings:** `gbShimDiff` shows 41441-PL3-A000 to 41457-PL3-A000, as Honda's manual prints them. A Honda parts seller lists the first as 41441-PL3-A00. A search for the longer form may find nothing. Settle this with a dealer before changing it.
- Not shown as a replacement anywhere: clutch cover 22300-PWA-005 and -015. Both are listed for this car.

## The other 77

Gearbox and engine internals first, then body steel, then the ones without a number of their own. All held numbers here are unconfirmed.

- The two crossmembers in the UK list, 65700-SAA-G00ZZ (middle) and 65751-SAA-300ZZ (rear floor), probably belong to two of ranks 89 to 93. Which ones is not known.
- Ranks 95 to 107 need no search. `bayRibbed` first needs to be identified.

| Rank | Card | Name | Held number | Read where |
|---|---|---|---|---|
| 31 | gbSnapRing | 52 mm snap ring | 90603-PL3-000 | AMP (L13A1/3/5/6/8) + MZ08GD5 + MZCITY05 + US08 (name, size) |
| 32 | gbWasher22 | 22 mm spring washer | 23926-PB6-010 | MZ08GD5 + MZCITY05 + US08: same number in three neighbours, no GD1 1.4 page seen |
| 33 | gbShimMain | 72 mm shim, mainshaft | 23931-P21-000 | US08 (all 41, 72 mm); UK08: 41, 72 mm, 0.60 to 1.80. Also AM0508, AM0205, WM (its table of shims is on the card already) |
| 34 | gbShimDiff | 72 mm shim, differential | 41441-PL3-A00 | UK08: 17, 72 mm, 1.00 to 1.80. All 17 are printed in WM, headed L12A/L13A 5MT, but that site was ruled out as a source here (its table of shims is on the card already) |
| 35 | gbRing1 | Synchro ring, 1st gear | - | - |
| 36 | gbRing2 | Synchro ring, 2nd gear | - | - |
| 37 | gbRing3 | Synchro ring, 3rd gear | - | - |
| 38 | gbRing4 | Synchro ring, 4th gear | - | - |
| 39 | gbSpring1 | Synchro spring, 1st gear | - | - |
| 40 | gbSpring2 | Synchro spring, 2nd gear | - | - |
| 41 | gbSpring3 | Synchro spring, 3rd gear | - | - |
| 42 | gbSpring4 | Synchro spring, 4th gear | - | - |
| 43 | gbDamper1 | Friction damper, 1st gear | 91211-PHR-003 | MZ08GD5 + MZCITY05 + US08: as above. Its 2nd gear partner differs in the US, so not taken as certain |
| 44 | gbGear5 | 5th gear, mainshaft | 23581-PWL-A00 | MZ08M + MZ03M |
| 45 | gbGear3 | 3rd gear, mainshaft | 23440-PWL-A00 | MZ08M |
| 46 | gbGear4 | 4th gear, mainshaft | 23450-PWL-A00 | MZ08M + US08 |
| 47 | gbGear1 | 1st gear, countershaft | - | - |
| 48 | gbGear2 | 2nd gear, countershaft | - | - |
| 49 | gbGear3c | 3rd gear, countershaft | - | - |
| 50 | gbGear4c | 4th gear, countershaft | - | - |
| 51 | gbGear5c | 5th gear, countershaft | - | - |
| 52 | gbMainshaft | Mainshaft | 23211-PWL-D00 | MZ08M; MZ03M lists the same number for 2003 |
| 53 | gbCountershaft | Countershaft | 23221-PWL-F60 | AMP: "may fit" Jazz and City, L13A incl. A1. Suffix as gearbox 20011-PWL-F60 (MZ08E) |
| 54 | gbFinalGear | Final driven gear | 41233-PWL-F60 | AMP: "may fit" Jazz and City, L13A incl. A1. Suffix as gearbox 20011-PWL-F60 (MZ08E) |
| 55 | gbFinalBolt | Final driven gear bolts | 90018-PWL-000 | US08 only; UK08: same bolts in 2003 and 2008, number not noted there |
| 56 | gbIdler | Reverse idler gear | 23540-PLW-000 | MZ08M + US08 |
| 57 | gbFork12 | 1-2 shift fork | 24220-PWL-010 | US08; UK08: went from -000 to -010 by 2008; Megazip and Amayama tie -000 to the Jazz |
| 58 | gbFork34 | 3-4 shift fork | 24210-PWL-010 | US08; UK08: went from -000 to -010 by 2008 |
| 59 | gbFork5 | 5th shift fork | 24201-PWL-000 | US08 only; UK08: unchanged 2003 to 2008, number not noted |
| 60 | gbPiece5R | 5-R shift piece | 24240-PWL-010 | US08; UK08: went from -000 to -010 by 2008 |
| 61 | gbLockCam | Reverse lock cam | 24440-PWL-000 | US08 only; UK08: unchanged 2003 to 2008, number not noted |
| 62 | gbInterlock | Interlock | 24430-PWL-000 | AM0508 + US08. Split between the two not known |
| 63 | gbBallSpring | Detent springs | 24455-PHR-000 | AM0205 + US08; UK08: same number in 2003 and 2008 |
| 64 | gbSetScrew | Set screws | 24519-PB6-000 | AM0205 + US08; UK08: same number in 2003 and 2008 |
| 65 | gbVssSpring | Spring, speed sensor gear | 78418-S2R-003 | PQ08R + US08; as above |
| 66 | gbVssWasher | Washer, speed sensor gear | 78416-S2R-003 | PQ08R + US08; sensor 78410-SAA-003 is the UK08 number |
| 67 | gbShiftLeverCover | Shift lever cover | 24479-PWL-000 | US08 only |
| 68 | gbCableBracket | Shift cable bracket | 24601-PWL-000 | US08 only |
| 69 | gbLowerPlate | Clutch cover | 21350-PWA-010 | US08 only |
| 70 | gbLowerPlateBolt | 6 mm bolts, clutch cover | 95701-06012-08 | US08 only |
| 71 | gbMagnet | Magnet | 21120-PWL-000 | AM0508 + MZ07C |
| 72 | gbHanger | Transmission hanger | 21220-PWL-000 | AM0205 + US08: before and beside this car; not seen on a 2005 to 2008 Jazz page |
| 73 | gbFluidBolt | Bolts, damper and bracket | - | - |
| 74 | gbFlywheelPin | Flywheel locating pins | - | - |
| 75 | crank | Crankshaft | 13310-PWA-000 | mymotorlist: L13A1, not L13A5 |
| 76 | rod | Connecting rod | 13210-PWA-000 | mymotorlist: L13A1, not L13A5 |
| 77 | frPlugs | Sill drain plugs | - | - |
| 78 | frGate | Tailgate frame | - | - |
| 79 | frAPost | Front door pillar, outer reinforcement | - | - |
| 80 | frQuarter | Rear pillar and quarter, outer reinforcement | - | - |
| 81 | frRoofRail | Roof side rail, outer reinforcement | - | - |
| 82 | frHeader | Windscreen header | - | - |
| 83 | frRearHeader | Rear roof header | - | - |
| 84 | frBowB | Centre roof bow | - | - |
| 85 | frBows | Rear roof bows | - | - |
| 86 | frRailEnd | Ends of the front side rails | - | - |
| 87 | frWheelFront | Front wheel housings, at the footwell | - | - |
| 88 | frSeatMount | Front seat mounts | - | - |
| 89 | frTankFront | Cross member ahead of the fuel tank | - | - |
| 90 | frTankRear | Cross member behind the fuel tank | - | - |
| 91 | frHeel | Cross members under the rear seat step | - | - |
| 92 | frSeatBack | Cross member under the rear seat back | - | - |
| 93 | frWellMember | Cross member under the spare wheel well | - | - |
| 94 | frDamper | Rear damper boxes | - | - |
| 95 | gearCase | Gearbox casing | - | - |
| 96 | mainshaft | Mainshaft | - | - |
| 97 | countershaft | Countershaft | - | - |
| 98 | gbPinionShaft | Differential pinion shaft | - | - |
| 99 | gbPinion | Differential pinions | - | - |
| 100 | gbSideGear | Differential side gears | - | - |
| 101 | impactBeam | Side impact beam | - | - |
| 102 | hvSeal | Heater outlet seal | - | - |
| 103 | absPlug | ABS unit plug | - | - |
| 104 | brakePipeNuts | Brake pipe nuts, at the ABS unit | - | - |
| 105 | bayRibbed | Ribbed sleeve by the EGR valve | - | - |
| 106 | frWelds | Spot welds | - | - |
| 107 | frWellJoint | Spare wheel well, joint | - | - |

## Counts: gear cable pins, clips and washers, and rebuild.ts against the cards

31 December 2026, 23:02. Not on live. Tried together in a copy: types clean, 807 ui and data tests passed.

### Where the third split pin sits: at the gear lever

Two Honda drawings agree.

- Parts list for the 2008 UK 1.4 SE, view B-34, drawing SAHEB3400: pin no. 14 is drawn three times, once at each cable eye at the gearbox and once at the cable eye at the gear lever.
- Workshop manual for earlier cars, gearshift page SAA2E01E34150339122, drawing KBAD01: the same three places, each marked "replace".

| Part | At the gearbox | At the gear lever | On the car |
|---|---|---|---|
| Split pin | 2 | 1 | 3 |
| Cable clip | 2 | 1 | 3 |
| Washers | 4: one of 1.6 mm and one of 0.5 mm on each cable | 1, no. 4 in B-34 | 5 |

- The washer card's "Four" is right for the gearbox end. The fifth washer has no number in our notes from the UK list. The US 1.5 list has 54118-SC2-000, "Washer Assy., Wire".
- The washer card lists three numbers for the four. The missing one is the select cable's 1.6 mm washer: 90557-SF1-010 in the US list, -000 for a City.
- The model draws only the gearbox end, so `ITEM_COUNT` in rebuild.ts (pins 2, clips 2, washers 4) stays as it is. The rebuild steps also touch only that end.

### Ready to paste

**Use the patches, they are newer than the lines below:** `handover/counts.patch` (run `patch -p1` inside `src`) and `handover/counts-docs.patch` (run it in the project folder). They add the source of the split pin number (UK list, view 85256, no. 37), the three washer numbers and the shorter open point `numbers`. If `ux-cards.patch` goes in too, apply that one first.

`scene/gearbox/items.ts`, card texts:

```
gbCotterPin: 'Two at the gearbox, one through each lever pin. A third is at the gear lever. Honda says to replace them.'
gbCableClip: 'Two at the gearbox, holding the cables in the bracket. A third is at the gear lever. Honda says to replace them.'
gbCableWasher: 'Four: on each cable end one of 1.6 mm and one of 0.5 mm, both between the eye and the split pin. The gear lever end has one more washer.'
```

`data/numbers.ts`, under `@gbCotterPin`:

```
Split pin, 2.0 x 18 mm | 9420120180 | 3 | Two at the gearbox, one at the gear lever | | n
```

`data/rebuild.ts`, `REPLACE_PARTS`:

```
  rep('gbCotterPin', 'Split pins, gear cables at the gearbox, 2.0 x 18 mm', 2, '94201-20180', 'honda', ['cables', 'catCables', 'catSteering'], { note: 'A third is at the gear lever. Replace it if the cable comes off there.' }),
  rep('gbCableClip', 'Shift cable clips, at the gearbox', 2, null, 'honda', ['cables', 'catCables'], { note: 'A third is at the gear lever. ' + NOT_READ }),
```

### Every count in rebuild.ts against the cards

Compared by script: `ITEM_COUNT`, `REPLACE_PARTS` and `FASTENERS` against the number rows and the first number word in the card text. 69 parts have a count or an entry in rebuild.ts; 43 of them also have a count in their number rows. The script flagged three. One is a real mismatch.

| Card | rebuild.ts | Card | Verdict |
|---|---|---|---|
| gbCotterPin | 2 | 3 in the number row, "Two" in the text | Real. Settled above |
| gbShaftBar | 2 | one left and one right | Agrees |
| gbBootBand | no count | text: two on each boot, one on the damper | No conflict |

### Numbers that differ, found on the way

| Card | rebuild.ts | Card | What to do |
|---|---|---|---|
| gbBearingMainFront | 91002-PHR-003 | 91002-PHR-013, replaces -003 | Keep the 2008 number and use this note: `{ note: 'If a shaft bearing is noisy, replace all seven bearings. Parts sellers give 91002-PHR-013 as the later number.' }` |
| gbDustSeal | 91209-PE9-005 | 91209-PE9-003 | Two makes. Each place already names the other number. Nothing to do |

The rebuild list says "the number was not read" for nine parts whose cards show one. That is still true of the UK list for all but the split pin and the 14 mm washer:

- `gbWasher12`, `gbWasher14`, `gbWasher20`: standard numbers on the cards, 94109-12000, 94109-14000 and 94109-20000. rebuild.ts has them only as US leads. Entered in `handover/counts.patch`: the 14 mm one is in the UK list as the engine's drain washer (view 85270, no. 18). The 12 and 20 mm ones are not in the UK list: the standard number spells out the size, and the list prints the size.
- `gbWasher18`, `gbVssRing`, `gbVssERing`: the card marks them as US numbers. Leave them.
- `gbSlaveORing`, `gbRollPin`: "Estimated" on the card since 22:51. Leave them.
- `gbCotterPin`: settled above.
