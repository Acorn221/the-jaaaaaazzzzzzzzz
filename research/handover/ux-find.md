# Part finder: handover (paused 31 Dec, about 02:56)

## Live
- Search ("/" key), browse by area, Show me with camera flight, fading of what is in the way, card, isolate / fade / hide, back, previous / next, links in the address, fixings layer with legend.
- Card buttons through src/ui/find/acts.ts: fuse cover, fuel flap, oil cap. Headrest buttons and the two seat texts appear by themselves once the seat agent's exports are live. An action part keeps its card open on a second click.
- Rear fog button and store field, tail lamp text about the fog lamp.
- Headlamp and rear bulb directions from Honda's 2008 US Fit handbook (printed pages 196, 198, 201). The earlier line "from behind, under the bonnet" was wrong.
- How to add a part: top of src/ui/find/places.ts. The test names the missing id and the file to edit.
- measure.mjs takes ids and then changes only those lines; it now keeps lines of parts it did not find.

## Changed last, not yet seen on screen
- `plain` = nothing is ever faded. Set for: oilCap, dipstick (camera now goes to the handle), fuseBox, fuelCap, bonnetRelease, bonnetCatch, bonnetStay, batteryTerminals, coolantTank, radiatorCap, brakeFluid, clutchFluid, fuseBoxCabin, washerBottle, and gearbox pieces on the outside of the casing. Each `from` has to be checked by eye, because nothing fades any more to help.
- Fixing marks: drawn whole on panels, not mirrored in the floor, legend hidden in Drive.
- New measure.mjs (ids, bonnet opened and shut once): only syntax-checked, never run.
- Boxes set by hand: batteryTerminals (its line may be measured already), bonnetStay, undertray, catalyst. brakeFluid and clutchFluid boxes hold only the caps.

## Open
1. Owner check: run all.mjs (m5.mjs = 21 owner items with the share that is visible; m4.mjs = fixing hover, keyboard, link; it also writes loose.json). Only the oil cap has been checked: bonnet only, fully visible, nothing faded.
2. Then `node src/ui/find/measure.mjs` with PLAYWRIGHT=<this folder>/node_modules/playwright-core/index.mjs.
3. The boot floor cannot be lifted, so spare wheel and tools are only shown faded. a06eb74d3c6d3455f has offered to build it; Boot.tsx has no known owner.
4. aca5182e7ef6b3c42 edits the coolantTank lines with their own patch.
5. Fuel flap screw: a5e77b4648f477aa0 has the source, fixing not entered when last seen.
6. Show the finder to the reviewer abbfd4d93517b465a. Not done.
7. Final report for the original task.

## Pictures (this folder)
Desktop desk-1..10.png, phone phone-1..10.png (ten tasks, before the last fixes); g1..g13.png later desktop run; p1..p3.png phone fixings; o1.png oil cap, o2.png dipstick before the fix.
Logs: ten1.log (desktop), ten2.log (phone), t3.log (click-through).

## 31 December, evening: the view stays put, and everything can be tapped

**Rule: the view belongs to the person.** A tap, a card opening or closing, Previous/Next and picking a wire never move the camera or slide the picture. `scene/find/view.test.ts` keeps the short list of files that may move it. Search and lists look first (`rig.want`, FindScene.tsx) and fly only if the part cannot be seen well enough; "Take me there" and links always fly.

**Live since 22:56:20 (31 December):** the click step. Backup from before it: `/tmp/claude-1000/s/755234418129/scratchpad/ux-build/backup-clicks-225620`.

**Switches at the steering wheel:** a tap on the wiper or light switch opens its own card (it was `quiet` in spots.ts, which made the tap open the steering wheel). A tap on the hazard switch turns the hazard lights on and off; its card comes by search. All three carry the airbag warning. `care.test.ts` fails if something inside a part with a warning has none of its own.

**Tests that build the whole car in Node** (`scene/find/car.testkit.tsx`, `clicks.test.ts`): every drawn mesh has a card or stands on a list with its reason, every search entry has something drawn, and clicks from eight sides pick what is in front. `GRID=8` in front of the command makes the click grid denser. Vitest hides what a passing test prints.

### To do: parts that are badly seen after "Take me there"
Measured on 31 December with 16 rays to each of 380 parts, phone format, nothing faded. The gearbox and engine parts and the parts inside the heater were counted in the closed car, so low numbers say little there.
- **Never faded free (`plain`) and hidden from their own angle, 0 of 16:** bonnet release (steering wheel in front), cabin fuse box (its cover, which comes off by itself), spare wheel (boot floor, which lifts by itself), battery terminals, high pressure port, clutch bleeder and its cap, cable bracket, filler, drain and sealing screw, and about 40 more small gearbox parts, mostly behind the battery or the air cleaner.
- **Partly hidden:** light switch 7, dipstick 6, low pressure port 3, luggage cover 3 of 16.
- **Seen only because what is in front fades:** seats, dash, pedals, steering, gear lever, instruments, console, inner door parts. The gear lever, steering and instruments are seen better from the outside view's side than from their own angle: give them a better `from` in places.ts.
- Not measured: any of these with the fading on.

### To do: other points
- Say "Hidden from here" when Previous/Next picks a part that cannot be seen.
- One click at the rear door in the browser (High) picks frBPillar where a pillar cover seemed to be in front; the same on the older click code.
- Tapping a rear seat both opens its card and folds it.
- The 19 kinds of loose pieces without a card: done in `ux-cards.patch`, see the next section.

## Ready for next time: 24 cards and five better angles (`ux-cards.patch`)
Not live. Made on live as of 22:56:20 (31 December). Apply inside `src`: `patch -p1 < ../research/handover/ux-cards.patch`. Tests on the copy: types clean, 1107 passed (scene, ui, data, perf.test). Pictures: `ux-cards.jpg`, phone level, each part found by search. The blue lines in the last four pictures are the wiring layer, switched on by the picture script.

- **Cards:** new file `ui/find/shell.ts`. The list of exceptions in `clicks.test.ts` is gone: everything drawn on the car now has a card.
- **Front towing eye: no card.** It is not drawn, and our only source is a US tool list with a screw-in eye. The search says it is not in the model and leads to the front bumper, whose card has the number of the cover.
- **Heel plate: no card.** No source shows one. The pieces with that nickname in the code are small carpet strips by the rear seats. The search words lead to the carpet.
- **Angles:** bonnet release, gear lever, steering wheel, instruments, light switch. The cabin fuse box stays: 11 of 16 points can be seen once its cover is off.

**For the reviewer to check**
1. Safety lines in `targets.ts`. Seat belts have the line of the airbag parts; front tensioners are in Honda's UK brochures of 2005 and 2006 (`docs-cabin.md`, section 5), not checked for 2008. Centre pillar trim, sill trim and carpet have the airbag line, the two covers of the filler pipe the petrol line, the air conditioning label the gas line.
2. Seat belt text: "any belt worn in a crash" is from Honda's 2008 US Fit handbook, page address in `pre-review.md`; I did not open it myself. "Frayed or does not lock" is general advice.
3. 23 rows in `numbers.ts` (belts, hinges, check straps, striker, air conditioning label), all from `parts_uk.csv`. 80050SP0000 is now called "Air conditioning caution label". That it is the label in the photo is likely, not proven. The rear belts and buckles were on no card before.
4. The new tags "Position estimated" in `guessed.ts`: bonnet stops, hinges, check straps, wiring boots, strikers, buffers, pillar cover.
5. A build: the size on a phone was not measured.

**Changed after the review in `pre-review.md` (31 December, 23:55)**
- **Fixings and torques:** the cards of the seat belts (32 N·m), strikers, door hinges and check straps list what we hold, with its texts. The strikers' 18 N·m is marked as from Honda's 2008 US manual, as on the lock's card.
- **"Hide it", for all cards:** `hidden` now holds the card's own id, and `hiddenMeshes` in `scene/find/live.ts` hides that card's own pieces. Before, the card of a piece hid the whole part it belongs to, so the front bumper took the bodyshell with it: that is still so on live. Cards for a cut-out of a bigger shape (`cut` in spots.ts, such as the wiper switch) no longer offer the button.
- **Behind it:** hiding any piece of the outside also fetches the front steel on phones (`noseShown.ts`), and the marks of a hidden piece go with it (`Fixings.tsx`).
- **Tests over all cards** in `clicks.test.ts`: the thing itself goes, and not much more. `LONG` lists the 13 parts whose leads, hoses or second side are longer than their box.
- **Pictures:** `ux-cards-hide.jpg`, before and after for striker, carpet, front bumper and seat belts.
- **To check:** `hidden` on phones (only looked at wide, Low), and the roof coming back over the cabin when something in it is hidden, because the card closes. The second is the same on live.

**Still weak:** the bonnet stops are too small to see in their picture, and the bonnet release sits in a dark footwell.
