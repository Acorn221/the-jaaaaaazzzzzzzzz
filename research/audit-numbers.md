# Audit of part numbers and torques on the cards

31 December 2026. Checked: the copies of `numbers.ts` and `torques.ts` in the scratchpad folder `shot-numbers/w/src/data/`. Line numbers of those files refer to that copy. "UK:n" is line n of `research/parts_uk.csv`.

## Count checked

- 593 number rows on 238 cards. Each was joined with its line in the list by script and read by eye.
- 34 rows of numbers for fixings (`FIXING_NUMBERS`).
- Every torque row, about 115 source pages. Value, unit and thread were compared with the text of the saved page, and the drawing was opened where the fastener was in doubt.
- Result: 8 rows with a wrong count. No wrong part number, no left and right swap, no part for the CVT, drum brakes or left-hand drive, no old and new number the wrong way round, no US-only number without its label. No wrong torque value; one row cites an incomplete source.

## Wrong rows

The counts come from the US 1.5 with 16 valves (`parts_us.csv`, view valve_rocker_arm: 8 inlet and 8 exhaust valves). This L13A i-DSI has 8 valves. The UK list gives no quantity, so the right counts below are derived from the number of valves, not read from a list.

| Card | Part | Number | Shown | Right | Source line |
|---|---|---|---|---|---|
| valveIn | Spring retainer | 14765RGA000 | 16 | 8 | UK:1042, numbers.ts:47 |
| valveIn | Valve cotter | 14781RGMA01 | 32 | 16 | UK:1044, numbers.ts:48 |
| valveIn | Stem seal A, NOK | 12210PZ1004 | 8 | 4, or blank | UK:1649, numbers.ts:50 |
| valveIn | Stem seal B, NOK | 12211PZ1004 | 8 | 4, or blank | UK:1651, numbers.ts:51 |
| valveEx | Stem seal A, NOK | 12210PZ1004 | 8 | 4, or blank | UK:1649, numbers.ts:56 |
| valveEx | Stem seal B, NOK | 12211PZ1004 | 8 | 4, or blank | UK:1651, numbers.ts:57 |
| rocker | Valve clearance screw | 14744PM3000 | 16 | 8 | UK:1038, numbers.ts:66 |
| rocker | Valve clearance locknut | 90206PM3004 | 16 | 8 | UK:1046, numbers.ts:67 |

The 4 for each stem seal assumes that one type fits the inlet valves and the other the exhaust valves. The list does not say so.

Source to correct, value right: torques.ts:242, "Rear belt, upper and lower anchor bolts", 32 N·m. The cited page K0J26273400000KDAD02 prints only the lower bolt. The upper bolt (32 N·m, 7/16-20 UNF) is on K0J26273400000KDAD03.

## Doubtful rows

| Card | Row | Doubt |
|---|---|---|
| cam | Bolt 14222PWA004, count 1 | Count is from the US car. The UK list has 2 callouts (UK:1460), which is not a quantity either. |
| valveCover | Bolt 90011PWA000 and washer 90442P0A000, count 7 | Count is from the US car, whose valve cover is another part. The manual's drawing for this cover (90A14600017811KCAT00) was not checked. |
| airbox | Lid clip 17217P2J300, count 4 | Count is from the US car. The marks on the model show two clips, from photos. |
| oilPump | Strainer seal 15221PZ1000, count 1 | The UK list has 2 callouts (UK:809). |
| gbHub5 and the other cards that name the set 23626-REM-305 | Note says the set includes hub, sleeve, rings and springs | `docs-rebuild.md:263` only says that sleeve and hub are replaced as a set. The rest of the contents is not confirmed. |
| water pump | 19200PWA003 | A UK seller's page, not Honda's list. The saved page names the 1.4 i-DSI with L13A5. |
| thermostat | 19301PWA305 | A UK seller's page (p320228). No saved copy was found, so not checked. |
| engine oil | Drain plug, 39 N·m | The saved picture of page 00A32200043701KBAD01 has no labels. The owner's notes say they were read from an earlier fetch. Not checked here. |
| exhaust | Sprung bolts of the rear joint, 22 N·m | From the US fitting sheet AII 37490. Only our note in `docs-fitting.md:54` was read, not the sheet. |

Settled during the check:

- Final driven gear bolts, "left-hand": right. The text of page 01E34150727002KBAT00 says "left-hand threads"; the drawing does not.
- Front brake hose bolt, 34 N·m: right. The caliper page's "3.4 N·m" is a misprint, as it also prints 3.5 kgf·m and 25 lbf·ft.

Two notes in the fixings files could be updated:

- The tank strap note says the drawing does not make clear which torque is for the straps. It does: straps 38 N·m, guards 21 N·m.
- "exhaust-front" says no torque was found, while the catalyst card gives 22 N·m for the front sprung bolts.

Older numbers in the list that the cards leave out, so a search for them finds nothing. These are not errors:

- frontIndicatorBulb: 33301SAP003
- wheel stud: 90113SA0006, 90113SA0025, 90113SM1005
- rear calipers: 43018SAAJ50, 43019SAAJ50
- plateLamps: 34295SJ8003

## Additions

An arrow means the list gives a later number.

| Card | Part | Number | Source line | How sure |
|---|---|---|---|---|
| ceilingLamp | Lens | 34251S5A003 | UK:134 | certain |
| ceilingLamp | Base, grey | 34252S5A003ZA | UK:135 | certain |
| ceilingLamp | Bulb, 8 W, 10 x 31 | 34253671003 -> 04110SWA305 | UK:136 | certain |
| gbMountStud | Stud, 10 x 70 mm | 90380SAA000 | UK:1533 | number certain; leave the count blank (US list 1, card says two) |
| exhaust | Heat plate B, floor | 74600SAAG40 | UK:1944 | certain |
| exhaust | Heat baffle plate A, floor | 74601SAA030 | UK:1945 | certain |
| exhaust | Heat baffle plate B, floor | 74602SAAG40 | UK:1946 | certain |
| exhaust | Baffle, floor side, front | 74603SAAJ00 | UK:1947 | certain |
| exhaust | Baffle, floor side, rear | 74604SAA000 | UK:1948 | certain |
| exhaust | Silencer baffle plate | 74605SAAJ00 | UK:1949 | certain |
| exhaust | Baffle A, floor side | 74606SAAJ01 | UK:1950 | certain |
| exhaust | Gasket, flexible pipe | 18229SAAJ01 | UK:1937 | certain |
| body | Roof panel | 62100SAAG00ZZ -> 62100SAAQ00ZZ | UK:1407 | certain |
| body | Front wing, right (driver's side) | 60211SAAG10ZZ | UK:669 | certain |
| body | Front wing, left | 60261SAAG10ZZ | UK:671 | certain |
| mapLamp | Bulb, same as the ceiling lamp | 34253671003 -> 04110SWA305 | UK:136 | probable (3 callouts) |
| frQuarterIn | Inner panel, right | 64300SAAG03ZZ -> 64300SAAG13ZZ | UK:1294 | probable, by name only |
| frQuarterIn | Inner panel, left | 64700SAAE01ZZ | UK:1302 | probable, by name only |
| frAPostIn | Front pillar, inner lower, right | 64130SAAE10ZZ | UK:1291 | probable, by name only |
| frAPostIn | Front pillar, inner lower, left | 64530SAAE00ZZ | UK:1299 | probable, by name only |
| frAPost | Front pillar stiffener, right | 63120SAAE00ZZ | UK:1408 | not certain: could be the windscreen pillar |
| frAPost | Front pillar stiffener, left | 63520SAA300ZZ | UK:1414 | not certain, same reason |

No line in the UK list at hand for these cards, so no addition: crankshaft, rods, pistons, crankshaft pulley, starter, gearbox case, radio, sunvisors, interior mirror, door mirrors, pillar and kick trims, spare wheel, tool kit.

## Not checked

- Rows marked `g` (gearbox) were compared with `docs-gearbox.md` and `docs-rebuild.md` only. The list pages behind those files were not kept. For the driveshafts, `docs-gearbox.md:115` gives "44306-, 44305-SAA-E00" in short form.
- The manual pages are a third-party copy for cars of 2002 to 2005. Nothing here proves that a torque still holds for a 2008 car.
- `docs-rebuild.md` was compared for the gearbox torques and the rows in doubt, not line by line for every torque. The project's own test of that was not run.
- The UK list gives no quantities. Counts taken from the US list were questioned only where the engine or the part differs, or where the UK list shows another number of callouts.
- The coolant temperature sensor card has no number. The list was searched for "temp", without a match; it may be there under another name.
