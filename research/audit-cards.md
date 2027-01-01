# Audit of the card texts

31 December 2026. Read as a mechanic and as an editor: part cards, fixings, gearbox guide, jobs, finder and wiring texts on live, and the approved copies still waiting (part numbers and torques, fixings batches 2 and 3, air conditioning, ABS). There was no source folder for fixings batch 4, so it was not read. Nothing here was checked at a car.

**State on 31 December, after both wording steps (live since 20:10:41 and 20:44:19).** The rows below keep the text as it was found.

- Done on live: A1 to A15 (safety texts, 19:27:55), C2, C7, D9, D13, D15, and the guide's side of B1 to B3 (both figures shown). C1 is done differently: one line under the torque list, and the years in each source line.
- Done on live at 20:44:19: A16 to A22, A24, B10, B11, B12, C3, C4, C6, D1, D2, D3, D12, D16. The rows are marked "Done". Some final texts differ from the suggestion; they are in `targets.ts`, `places.ts` and `rebuild.ts`.
- A19: belt and washer bottle only. No wheel has to come off for the headlight bulb.
- A23: not used. Honda undoes the hub nut on stands with the wheels off. The guide now warns that pulling on a long bar can rock the car off its stands.
- On the TODO list: A23, B13, B14, C5, D4 to D8.
- B4 and B6: sent to the part numbers agent, because the marks and the torque list still differ for the exhaust and the front window regulator.
- All other rows were not checked again. Compare them with the live text before changing anything.

Line numbers are those of live at 19:11, before the safety texts below went in. "Pending" means a copy that is not live yet.

Severity: **1** can hurt someone, **2** misleads, **3** polish.

**Where a warning shows.** On a phone only the name, the place, how to reach it and the red care line (`CARE` in `src/ui/find/targets.ts`) show at once. The card's text is behind "More", and a bolt's own advice needs one more tap.

## A. Danger

Rows A1 to A15 went live on 31 December at 19:27:55, with the reviewer's additions: petrol under pressure (injectors), lifting points (wheel cards), brake pedal (ABS unit), rolling away (handbrake), falling glass (windows) and falling lids (bonnet stay, tailgate struts). A16 to A22 and A24 followed at 20:44:19. `src/ui/find/care.test.ts` holds each hazard group, so that a later merge cannot lose a warning. The final wording is in `targets.ts`.

| # | Card | File:line | Text before | What was wrong | Suggested text | Sev |
|---|---|---|---|---|---|---|
| A1 | compressor | targets.ts:47; parts.ts:35 | "Belt driven, low on the front of the engine." | No pressure warning at all | "The air conditioning is under pressure even with the engine off. Never open its pipes..." and the fans line | 1 |
| A2 | radiator, radiatorCap, coolantTank, belt, alternator | targets.ts:47, 49; spots.ts:22 | "Let the engine cool first..." | Fans can start by themselves; one text sends hands down behind the cap | "The cooling fans can start by themselves, even with the engine off: keep hands and sleeves clear." | 1 |
| A3 | wheel, spareWheel, toolKit | places.ts:54, 55, 105 | No care line | Nothing on level ground, blocking a wheel or the jack | "Hard, level ground, handbrake on, first gear, and block a wheel that stays on the ground..." | 1 |
| A4 | strut, rearSpring | fixings/under.ts:23, 37 | "The car must be supported first."; the damper bolt had no advice | Spring force not mentioned; Honda's page shows a second nut that holds the spring | "Never undo the nut that holds it on the strut without a spring compressor." / "Support the axle on a jack before you undo a damper..." | 1 |
| A5 | steering, seats, seatFootCovers, dash, glovebox, gloveInner, radio, cluster, cabinTrim, beltAdjuster | targets.ts:45-54 | None, or only "leave it to a garage" | Airbag parts sit beside them | "Airbag parts sit in this area and can fire... then wait at least 3 minutes..." (the 3 minutes are Honda's) | 1 |
| A6 | starter, alternator, loom | targets.ts:49; fixings/engine.ts:35, 43 | "Engine off and key out first." | The cable stays live; that was two taps down | "The thick cable here is live even with the key out: take the negative battery lead off first." | 1 |
| A7 | battery, batteryTerminals, batteryTray | targets.ts:53; missing/items.ts:10 | "Take the negative lead off first..."; tray had none | Short circuit, gas and acid missing | "Never let a tool touch both posts, or the positive post and the body. No flames or sparks..." | 1 |
| A8 | fuelCap, fuelFlap | parts.ts:78, 79; fixings/outside.ts:43 | "Take the filler cap off first." | Leaves the tank open, no fire warning | "Petrol vapour catches fire easily. No flames, sparks or cigarettes." and "Put the cap back on..." | 1 |
| A9 | engineMount, gearCase | parts.ts:44, 51 | No care line | They carry the engine | "...support both before you undo any of them." | 1 |
| A10 | subframe, rack | fixings/under.ts:31, 33, 43, 45 | "Support the subframe first" | The rear engine mount sits on it | "...hang the engine from a hoist before the subframe is lowered." | 1 |
| A11 | hvCase, hvMatrix, hvEvapDuct | hvac/items.ts:7, 9, 18; fixings/cabin.ts:70 | "...the air conditioning pipes come off first." | Asks for the pipes to come off with no word on pressure | The air conditioning pressure line | 1 |
| A12 | headlamps, headlightBulb | spots.ts:32 | High voltage only in "How we know" | Hidden | "Gas discharge lamps use high voltage: if the car has them, leave them to a dealer." | 1 |
| A13 | Guide: rem-hoist, rem-subframe | rebuild.ts:639, 643 | Hanging the engine safely was a "bench tip" | A tip looks optional | Same words, moved to the warnings | 1 |
| A14 | brakeF, brakeR, brakePipes, servo; guide: check-road | targets.ts:45; rebuild.ts:785 | "leave it to a garage" | The first press may do nothing after brake work | "...press the pedal until it is hard before you drive." | 1 |
| A15 | Guide: rem-mounts | rebuild.ts:639, 644 | The hoist hangs from the "air cleaner stay"; later the "air cleaner stay" comes off | Could make someone undo what holds the engine | "Never undo the bracket that the chain hangs from..." | 1 |
| A16 (Done) | brakeF, brakeR | parts.ts:65, 67 | Nothing on dust | Brake dust is harmful | "Do not blow brake dust about or breathe it in. Wipe it off with a damp cloth." | 2 |
| A17 (Done) | brakeFluid | spots.ts:26 | "Feeds the brake master cylinder." | Poisonous, strips paint, wrong type spoils brakes | "Brake fluid is poisonous and strips paint. Use only the type printed on the cap." | 2 |
| A18 (Done) | fuseBox, fuseBoxCabin | parts.ts:100; spots.ts:16 | No care line | Fuses pulled with the ignition on | "Ignition off first. Fit a fuse of the same rating, never a bigger one." | 2 |
| A19 (Done) | belt, washerBottle, headlightBulb | places.ts:43, 76 | "...through the right front wheel arch" | The jack warning only appears for the words "on stands" or "wheel off" | Add "with the car on stands" to the way in, if a wheel has to come off | 2 |
| A20 (Done) | brakeF | fixings/under.ts:13, 15 | Bolts without advice | A caliper left hanging tears its hose | "Hang the caliper from a wire, never by its hose." | 2 |
| A21 (Done) | exhaust, catalyst, rearSilencer | fixings/under.ts:57, 59 | "Soak it with penetrating oil first." | Heavy, and the oil burns on hot metal | "Cold exhaust only. Support it before the last bolt comes out." | 2 |
| A22 (Done) | gasStruts | spots.ts:58 | "Hold the tailgate up." | The falling lid is now covered; the gas inside is under pressure too | "Filled with gas under pressure: never open, drill or heat one." | 2 |
| A23 (TODO) | Guide: rem-hubs | rebuild.ts:641 | Hub nut undone on stands | A very tight nut can rock the car off its stands | "Loosen the hub nut with the wheels on the ground." Check first that this fits Honda's order | 2 |
| A24 (Done) | Guide: chisel and solvent steps | rebuild.ts, counter-off-nut | "Lift the staked tab" | Eyes; solvent fumes burn | "Wear eye protection." / "No flames near solvent." | 2 |

Good as they stand: the finder's answers on overheating, fuel smell, smoke and brakes; the stands warning; the two drain plugs; the evaporator family; fuel tank and injectors; batch 3's tailgate texts.

## B. Contradictions

| # | Card | File:line | Present text | What is wrong | Suggested text | Sev |
|---|---|---|---|---|---|---|
| B1 | gbMountStud, top gearbox mount | fixings/engine.ts:29; rebuild.ts:514, 516 | 39 N·m | Another Honda page says 49 | "Two pages of Honda's manual disagree: 39 or 49." Already so in the pending numbers copy | 2 |
| B2 | engineMount, rear long bolt | rebuild.ts:508; batch 2 | 59 N·m | Another page says 69 | As B1. The numbers copy fixes the guide; batch 2 still says 59 | 2 |
| B3 | rack, long bolts | rebuild.ts:511; fixings/under.ts:43 | 39 in the guide, "4 bolts of this torque" (49) on the card | Pages disagree for the long bolts | Card: "Short bolts 49 N·m. For the long ones two pages disagree: 39 or 49." The numbers copy fixes only the guide | 2 |
| B4 | exhaust | fixings/under.ts:57, 59; pending torques.ts:82, 83 | "No torque was found" | The torque list gives 22 and 31 | Drop the sentence from the note once numbers are live | 2 |
| B5 | gasStruts, tailgate hinge | batch 3 boot.ts:33, 35, 37; torques.ts:285, 290 | "No torque was found" | The list gives 9.8 and 22 | As B4 | 2 |
| B6 | windowRegulator | fixings/doors.ts:21; torques.ts:274 | "No torque is shown for the front door" | The list gives 8 N·m | As B4 | 2 |
| B7 | tank | fixings/under.ts:39; torques.ts:224 | "does not make clear which is for the straps" | The list gives 38 with no doubt | Look at the drawing again, then use one answer in both | 2 |
| B8 | throttle | batch 2; torques.ts:43 | 12 N·m against "No torque found" | Two answers for one bolt | "No torque found for this throttle. The older cable kind has 12 N·m." | 2 |
| B9 | rearBeam, hub bolt | fixings/under.ts:19 | 64 N·m, for drum brakes only | This car has rear discs | Removed in the numbers copy | 2 |
| B10 (Done) | windowRegulator | places.ts:160; fixings/doors.ts:23 | "inside each front door" | Rear doors have one too | "inside each side door" | 2 |
| B11 (Done) | strut | places.ts:98; fixings/under.ts:23 | "The top bolts are under the bonnet" | There is one nut, under a cap below the windscreen cover | "The top nut is under a cap below the windscreen cover." | 2 |
| B12 (Done) | glovebox | fixings/cabin.ts:13 | Lid bolts filed under the dashboard | The glovebox card lists no bolts | Add `also: ['glovebox']` | 2 |
| B13 (TODO) | clutch cover | rebuild.ts:644; gbLowerPlate, gbFlywheelPin | "clutch cover" | One name for the plate under the flywheel and for the pressure plate | "cover plate" and "pressure plate" | 2 |
| B14 (TODO) | hub nut, drop link, undertray, mounts | rebuild.ts:641, 773; torques.ts; parts.ts:44 | spindle nut / driveshaft nut; stabilizer link / anti-roll bar link; splash shield / undertray; three sets of mount names | One part, several names | One name everywhere, Honda's name once in brackets | 3 |
| B15 | Driveshaft seal number | rebuild.ts; torques copy numbers.ts:317 | 91209-PE9-005 and -003 | Two endings; each note mentions the other | Give both in both places: "check by VIN" | 3 |

Checked, and they agree: undertray and arch liner fixings, valve cover bolts, sides of the drain plugs, battery and fuse box, tailgate clips, wheel nut torque, oil pan torques. No wrong left or right was found.

## C. Estimates that read like facts, and facts without a source

| # | Card | File:line | Present text | What is wrong | Suggested text | Sev |
|---|---|---|---|---|---|---|
| C1 | Most bolts | fixings/under.ts, doors.ts, cabin.ts, bay.ts | "54 N·m (10 x 1.25 mm)" | From the manual for 2002 to 2005 cars, said only in the note | One line under every torque: "From Honda's manual for 2002 to 2005 cars. Not confirmed for 2008." The numbers copy says this above its torque list; its single-bolt lines do not | 2 |
| C2 | splashShield | parts.ts:106 | "the engine and gearbox are not covered on this car" | Rests on photos of cars from other countries | "Photos of other cars show the engine and gearbox uncovered." | 2 |
| C3 (Done) | gbFiller | gearbox/items.ts:135 | "44 N·m." | Says neither what it is for nor which fluid | "Fill and check the gearbox fluid here. Tighten to 44 N·m." | 2 |
| C4 (Done) | piston | parts.ts:19 | "Honda said this was a world first." | No source named | Name the paper, or drop the sentence | 3 |
| C5 (TODO) | Many cards | parts.ts (12 lines) | "the workshop manual", "Honda's paper" | No title or page | Give the page number that the research notes hold | 3 |
| C6 (Done) | tank | parts.ts:69 | "the trick behind the huge boot" | Sales talk | "That leaves room for a low boot floor and folding rear seats." | 3 |
| C7 | 27 lines of fixings | fixings/*.ts | "Place is the bolt drawn on the model." | Does not say the real place may differ | "We marked the bolt drawn on the model; the real place may differ." | 3 |

## D. Wording

| # | Card | File:line | Present text | What is wrong | Suggested text | Sev |
|---|---|---|---|---|---|---|
| D1 (Done) | Guide and gearbox | rebuild.ts:638, 773, 776; gearbox/items.ts:191, 192, 223 | "cotter pin" | American; under.ts:47 says split pin | "split pin" | 3 |
| D2 (Done) | Guide | rebuild.ts:634, 779; places.ts:57 | "ground cable" | American (keep it as a search word) | "earth cable" | 3 |
| D3 (Done) | Guide | rebuild.ts:722, 725, 744, 753, 755, 756; gearbox/items.ts:130, 204 | "crisscross" | American | "in a cross pattern" | 3 |
| D4 (TODO) | Guide | rebuild.ts:601, 612, 683, 689, 753 | "backlash", "runout" | Trade words | "play between the teeth", "wobble", trade word in brackets | 3 |
| D5 (TODO) | Hydraulic joints | rebuild.ts:501, 778, 868; gearbox/items.ts:175, 176; under.ts:18 | "banjo bolt" | Trade word | "hollow bolt (banjo bolt)" | 3 |
| D6 (TODO) | Guide | rebuild.ts:708, 773 | "stake" | Trade word | "knock the edge of the nut into the groove" | 3 |
| D7 (TODO) | brakeFluid, ABS, steel parts | spots.ts:26, 28; frame/items.ts:10; frame/lowerItems.ts:7, 15 | "inboard", "toe board" | Trade words | "towards the middle of the car", "sloping floor by the feet" | 3 |
| D8 (TODO) | Bolts | under.ts:49, 51, 55; rebuild.ts | "Allen key", "hex key" | Two names for one tool | "Allen key" | 3 |
| D9 | gbHub12 | gearbox/items.ts:74 | "mark the old hub and copy it. Compare it with the old one." | Said twice | Drop the last sentence | 3 |
| D10 | Fan bolts | batch 2 bay.ts:29 | "The number is what the model shows. The model shows 8." | Said twice | "The model shows 8; the real number may differ." | 3 |
| D11 | Air conditioning clamp bolt | shot-ac copy | "Its size is estimated, to about 1.5 cm in place" | Garbled | "Its size is estimated. Its place is good to about 1.5 cm." | 3 |
| D12 (Done) | wipers | spots.ts:52 | "Both turn at the driver's end." | Unclear | "Both pivot on the driver's side." | 3 |
| D13 | fuseCover | fixings/cabin.ts:29 | "A UK-fit accessory sheet for the US car" | Contradicts itself | Name the sheet and its country | 3 |
| D14 | lever | parts.ts:83 | "Moves to the gear you are in." | Says little | "Five forward gears and reverse. In this model it moves to the gear you are in." | 3 |
| D15 | handbrake, engineMount, steering, gateTrim, splashShield | parts.ts:88, 44, 82, 90, 106 | Notes of up to about 250 words | Too long to read at a car | Keep the first two facts, move the rest to research/ | 3 |
| D16 (Done) | Heater cards | hvac/items.ts:7, 8, 11, 13-16 | Pressure or hot coolant warning in text and in the care line | Said twice on one card | Keep the care line, drop it from the text | 3 |

## E. Live or moving with the ignition off (live 31 December 2026, 21:36:24)

| # | Card | File | What was wrong | Now | Source |
|---|---|---|---|---|---|
| E1 (Done) | fuseBox, fuseBoxCabin | ui/find/targets.ts, data/parts.ts, ui/find/spots.ts | "Ignition off first" for a box with always live fuses 1 to 3, and for one with airbag fuses | Both named first and left to a garage. The rating is in the red line only: on a phone the normal text is behind "More" | Honda, Fuse to Components Index, 2002 to 2005 cars; data/circuits.json |
| E2 (Done) | Wiring: battery to box, battery to starter, alternator cable | ui/wiring/cards.ts | No word that they stay live | "Always live, even with the key out"; "no fuse protects it" only on the two battery cables | data/circuits.json; Honda's alternator and starter pages |
| E3 (Done) | Wiring: radiator fan, condenser fan | ui/wiring/cards.ts | No fan warning | "The fan can start by itself. Keep your hands clear." | General practice. No Honda page found that says so |
| E4 (Done) | Fault finder: bonnet fuses 10 and 11, both fan relays, the air conditioning fault | ui/fault/model.ts, ui/fault/Panel.tsx | Fan warning only in the two fan faults | Same sentence first | As E3 |
| E5 (Done) | Worn part auxBelt | research/ageing.json, ui/wrong/ageing.json | "Engine off and key out" read as enough | Fan sentence added | As E3 |
| E6 (Done) | eps | ui/find/targets.ts | Did not say that its supply is always live | Says so | Honda, Fuse to Components Index, fuse 2 |
