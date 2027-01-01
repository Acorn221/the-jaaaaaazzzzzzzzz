# How people would use the Jazz model, and the simplest interface for it

31 December 2026. Research and proposal only: no project code was changed.
Pictures and sketches: `/tmp/claude-1000/s/755234418129/scratchpad/ux-flows/` (`sketches.png` first).

## In short

- People come with a job or a fault ("headlight bulb", "water in boot"), not with a part name. The page is laid out by view and part.
- The finder is the strongest thing here. It already takes you to the right place for most everyday parts. What is missing is the next sentence: how to get at it, and what to do.
- Proposal: the first screen asks **"What do you want to do on your Jazz?"**, with one field for parts and jobs, and four common jobs. Small jobs use the same step-by-step player as the gearbox rebuild. Everything else goes behind "Look round" and "More".

## 1. Who comes, and for what

### Found

**What owners ask.** I sorted the titles of 377 topics from the Mk1 board of an owners' forum: the 200 most viewed and the 200 most recently active, less overlap ([board](https://clubjazz.org/forum/index.php?board=53.0), about 3,500 topics in all). A keyword script did the sorting, so counts are good to a few topics either way. The board covers all Mk1 versions, and forum users are keener than most owners.

| Subject | Topics |
|---|---|
| Misfire, coils, plugs, EGR valve, sensors | 49 |
| Mirrors, windows, trim, seats, bodywork | 27 |
| Automatic (CVT) gearbox: **not this car** | 26 |
| Steering, suspension, wheel bearings | 25 |
| Lights, bulbs, warning lights | 25 |
| Oil and servicing | 24 |
| Brakes and handbrake | 24 |
| Keys, locks, remote | 21 |
| Buying, owning, which model | 20 |
| Manual gearbox and clutch | 19 |
| Battery, charging, sockets | 16 |
| Radio and dash fittings | 15 |
| Heater and air conditioning | 11 |
| Fuel use 9, exhaust 9, water leaks 8, tyres 8, wipers and washers 7, other 34 | 75 |

Water leaks are few topics but much read: [one thread](https://clubjazz.org/forum/index.php?topic=245.0) has about 200,000 views. [Gearbox bearing noise](https://clubjazz.org/forum/index.php?topic=97.0) has 270,000 and the [EGR valve](https://clubjazz.org/forum/index.php?topic=5345.0) 289,000.

**Where they get stuck is mostly place and access, which a 3D model can show:**
- Headlight bulb: through the wheel arch liner, not by taking the bumper off. The driver's side is harder because the washer bottle is in the way ([thread](https://clubjazz.org/forum/index.php?topic=12806.0)). For the side light, one owner advises working by feel, and clips often break ([thread](https://clubjazz.org/forum/index.php?topic=18334.0)).
- Coils: one owner replaced all eight, and the car still did not run until two blown fuses were found ([thread](https://clubjazz.org/forum/index.php?topic=18219.0)). They needed the right fuse numbers for their year.
- Water in the boot: about eight possible entry points, found by looking and with a watering can ([thread](https://clubjazz.org/forum/index.php?topic=245.0)).
- Buying: listen for the gearbox bearing, look for rust, stone damage to the air conditioning condenser and corroded rear brake pipes ([thread](https://clubjazz.org/forum/index.php?topic=12121.0)).

**MOT.** For 2008 Jazz cars one site lists brakes 36.0%, lamps and electrics 29.2%, suspension 16.8%, tyres 15.5% ([Pass Your MOT](https://passyourmot.co.uk/make/honda/jazz/vintage/2008/); other sites count differently). In 2014-15 the DVSA said nearly half of all faults, on all cars, could be avoided by simple care such as bulbs, wipers and tyres ([gov.uk](https://www.gov.uk/government/news/reasons-why-your-car-fails-an-mot)).

**Known faults.** Haynes names gearbox bearing noise, EGR valve, spark plugs or crank sensor, airbag unit, seizing door locks, and several recalls including airbags ([Haynes](https://uk.haynes.com/blogs/tips-tutorials/honda-jazz-mk1-common-problems-2001-2008)).

**The gearbox rebuild is rarer than the noise.** In the gearbox threads I read, owners paid a specialist (about £350 to £800 over the years) or fitted another gearbox. The search also turned up one owner who did it at home. So more people will ask "is it the bearing?" than will strip the box. The rebuild guide is deep help for few people.

**Handbook topics.** Honda's European handbook has fluids, oil and filter, washers, air cleaner, plugs, battery, wipers, pollen filter, tyres, bulbs, flat tyre, jump start, overheating, warning lights, fuses and towing ([contents](https://www.manualslib.com/manual/811004/Honda-Jazz.html)). That is a ready list of owner jobs.

### Supposed, not found

- Learners would enjoy the running engine. An interactive engine article is widely praised ([example](https://kottke.org/21/05/how-internal-combustion-engines-work)), but I found nobody asking for one of this car.
- Sellers: I found no sign of a need. Buyers clearly have one.
- 3D beats a drawing for finding things. Studies lean that way, mainly for people who find drawings hard ([one example](https://par.nsf.gov/servlets/purl/10234011)), but I read only summaries. For hand movements, assume a video is better.

## 2. Jobs, ranked

"3D helps" is my judgement against a video or handbook. Order weighs both columns.

| # | When I ... | I want to ... | So that ... | How common | 3D helps | Serve? |
|---|---|---|---|---|---|---|
| 1 | read or hear the name of a part | see where it is and what is in front of it | I can put my hand on it | very | a lot | **Yes, the core** |
| 2 | have a dead bulb | see how to get at it on my side | I pass the MOT without paying | very | a lot | **Yes** |
| 3 | find something stopped working | know which fuse, and where | I can check it in a minute | very | a lot | **Yes**, once the fuse box is right |
| 4 | get a misfire or rough running | find coils, plugs, EGR valve and their fuses | I can check the cheap things first | very | a lot | **Yes** |
| 5 | want to look after the car | find dipstick, oil cap, coolant, brake fluid, washer | I do not fill the wrong one | very | some | **Yes, as one tour** |
| 6 | find water in the boot | see every likely way in | I can test them in turn | some, much read | a lot | **Yes** |
| 7 | hear the gearbox whine | know if it is the bearing, and what repair means | I can decide: repair, swap or sell | some, much read | some | **Yes**, a page before the rebuild |
| 8 | rebuild the gearbox | follow the order, directions, shims, torques | it goes back together right | rare | a lot | **Yes**, built |
| 9 | have a flat battery | find the battery, posts and earth point | I can start or change it | very | some | **Yes, short** |
| 10 | notice a smell or weak airflow | change the pollen filter | the fan blows clean air | some | a lot | **Yes**; needs the opening glovebox |
| 11 | look at one to buy, or before the MOT | know where these cars go wrong | I do not miss anything | some | a lot | **Yes, as a tour** |
| 12 | have a flat tyre | find the spare, tools and lifting points | I can get home | some | little, at the roadside | Where only |
| 13 | need brakes or suspension done | see what the garage means | I understand the quote | very | some | Where only, no steps |
| 14 | carry something big | fold the seats | it fits | some | some | One button on the seat card |
| 15 | am curious | watch the engine and gears work | I understand it | not known | a lot | Yes, under Look round |

**Not worth serving:** driving game (no sign of demand), automatic gearbox (wrong car; say so on the first screen), keys and remotes, radio codes, which oil or tyre is best, fuel use, prices, fault-code reading. A forum or a video does these better.

## 3. Walking the live page as a newcomer

Fresh browser, 1280x800 and 390x844 with touch, development server on a machine shared with other work. No console errors.

### Steps per job

| Job | Computer | Phone | What happened |
|---|---|---|---|
| Headlight bulb | type, click | tap, type, tap, More, scroll | Ends outside at the lamp, not at the bulb or the liner. Good text ("through the wheel arch"), but on the phone it is behind "More" |
| Fuse | type, click, click | same | First hit is the cover, not the fuses. "fuse box" gives the one under the bonnet first. No list of which fuse does what. On the phone a faded pillar covers a third of the picture |
| Oil level | type, click | tap, type, tap | **Works well.** The text only says "Checks the oil level in the pan" |
| Battery | type, click | same | **Works well.** No word on which lead first |
| Coils | type, click | same | **The best view on the page.** No link to plugs or fuses |
| EGR valve | type, click | same | **Works well** |
| Pollen filter | type, click | same | Clear picture and good text, but it floats behind a faded glovebox |
| Washer bottle | type, click | same | Looks from the engine side; I could not tell where I was |
| Fold a seat | type, click, close, Options, scroll, click | same | The seat's card offers "Lift out headrest" but not "Fold". On the phone two panels then cover the seat |
| Gearbox shaft | type, click | same | Seen through a faded bumper; confusing. The Gearbox view is better |
| Water in the boot | nothing found | nothing found | |

### What got in the way

1. **"Show me" is the biggest button after you have been shown.** On the phone it takes the place of the useful sentence.
2. **Tapping the car is a dead end.** Bonnet, door and windscreen all give "Bodyshell. Sirius Blue Metallic". Nobody learns that they open.
3. **Search misses the words people use.** Of 67 searches, 11 found no part. Two of those said so honestly (towing eye, diagnostic socket). Nothing for: number plate light, cigarette lighter fuse, fuse 24, water in boot, input shaft bearing, whining noise, remove radio, condenser, tyre pressure. Wrong first answers: "engine light" gives the alternator, "change clutch" and "rebuild gearbox" give a drain plug and a hanger, "wheel bearing" the strut, "water leak" the water pump, "aux" the accessory belt, "rust" the pollen filter. "mirror" lists the inside mirror twice.
4. **Too many doors.** 17 controls on the first screen on a computer, 52 with Options open. On the phone 8 and 44. There the Options list is nearly three times as tall as its panel.
5. **Words that mean little:** Workshop, Chassis (it is an X-ray view), Valves, Casings, Specs, Isolate, "Tall", Long load, Previous nearby, "Derived".
6. **Fixings stay on.** After closing a card, "Show fixings" turns into all 307 marks. In the Engine view, marks for the hidden body hang in the air.
7. **"Airbags"** sits between Windows and Indicators and fires them.
8. **Loading:** the buttons are there at once, but no car: at 7 s the computer showed a body without wheels, and the phone only a shadow. These times are from the development server and a busy machine; your 3 s and 5 s are the fairer figures. The gap needs filling either way.
9. **Keyboard:** Tab reaches the search field only after ten other buttons, though it comes first on screen. Arrow keys work the pedals, even with the car parked, so the view cannot be turned without a mouse. The picture has no description for a screen reader. Camera flights ignore the "reduce motion" setting.

Pictures: `s-dt.png`, `s-dt2.png`, `t-dt.png`, `t-tap.png` (computer); `s-ph.png`, `t-ph.png`, `phs.png` (phone).

## 4. Proposal

### First screen

> **What do you want to do on your Jazz?**
> [ Find a part or a job ]
> Change a bulb · Find a fuse · Check levels · All jobs
> Look round · Rebuild gearbox · More
> *2008 1.4 i-DSI, 5-speed manual, right-hand drive*

The last line stops owners of automatics and other years from trusting the wrong car. Moving the car, or picking anything, folds the panel down to the search field. On the phone the first screen still has eight controls, but each names something people want; after that there are three: Find, Look round, More.

### Five workflows

**A. Find a part.** Type or tap the car. The camera goes there. The card shows, in this order: where it is, how to reach it, one button that fits the part (open the bonnet, fold the seat, start the job), what holds it on, More.

**B. Do a small job.** Pick the job, and the side if it matters. One page: what you need, what can hurt you. Then one step per view with Back and Next, 3 to 7 steps. End: how to check that it worked. First set: headlight and indicator bulb, rear bulb, fuse by symptom, levels, battery, coils and plugs, pollen filter, EGR valve.

**C. Check it over.** Same player, as a tour with ticks: "Water in the boot", "Before the MOT", "Looking at one to buy". Each stop: where to look, what bad looks like, what it may mean.

**D. Gearbox.** First "Is it the bearing?": does the noise come with the clutch up in neutral and go with it down; other causes; what a specialist does. Then "Rebuild it" opens the 135 steps, which remember your place.

**E. Look round.** Outside, Under the bonnet, Cabin, Boot, Underneath, Engine, Gearbox. In Engine and Gearbox: run slowly, cut open, pull apart. Tap anything for its name.

B, C and D are one player with different contents. That is the main simplification.

### What happens to each control

| Now | Proposed | Reason |
|---|---|---|
| Find a part, Browse | One field; browse list opens under it | The way in for most jobs |
| Eight views | "Look round" with seven | Valves joins Engine; Chassis becomes "See through the body" in Outside; Under the bonnet is new, since most owner parts are there |
| Workshop / Drive | Drive goes into More | No sign of demand, but it is built and fun |
| Fixings | Only on a part's card, off again when it closes; whole-car layer in More | 307 marks help nobody at first |
| Specs, Keys | More | Reference |
| Options: doors, flap, seats, windows | On the parts themselves, plus "Open and close" in More | You see the thing you change |
| Options: casings, pull apart, speed, by hand | Only in Engine and Gearbox | They do nothing useful elsewhere |
| Lights, wipers, indicators, sound | More | |
| Airbags button | Remove from the panel; on the airbag card, with the warning | Should not be pressed by chance |
| Engine controls | Only in Engine, Gearbox and Drive | |
| Card: Show me | "Take me back there", only after you have moved away | |
| Isolate, Fade rest, Hide | One "Show it alone"; Hide under More | Three near-equal choices |
| Previous / Next nearby | Remove | Tapping the neighbour does this |
| Copy link | Keep under More | Useful when asking on a forum |
| Sourced / Derived / Estimated | See section 5 | |

### Phone, one thumb

Everything needed sits in the lower half: a bar with Find, Look round and More, and above it one sheet with two heights. Only one sheet at a time, never two. The part stays in the free upper half; the camera must aim there. Targets at least 44 px, as now. One finger turns, two fingers move and zoom. In the garage: large Next, screen stays on, place kept after a reload (the rebuild mode has these; the screen lock is untested).

### First ten seconds

- 0 to 1 s: a still picture of the car, with the question, field and jobs as plain HTML. A 960 px WebP of the present view is about 21 KB, 640 px about 12 KB.
- You can type at once. A job or part picked early is remembered and shown when it can be, with its text straight away.
- When the car is complete, wheels included, it replaces the picture in the same position. No spinner; a small line "3D is loading" if it takes longer than 2 s.
- If 3D fails or the phone is too weak, picture, search and job texts still work.

### Keyboard, screen reader, less motion

- Search comes first in the tab order. "/" stays.
- Arrow keys turn the view and + and - zoom, except in Drive. Driving and engine keys work only there.
- The canvas gets a name and a one-line description of what is shown; each step's text is announced and says the place in words, so jobs work without the picture.
- Focus goes to the card's heading when it opens, and back to the field when it closes.
- With "reduce motion" on: cut to the new view, no flying, engine still until started.

## 5. Safety and honesty

**One line at the step, in the way of the Next button, only where it matters.** A general disclaimer is not read. Wording to be checked against the handbook for this car:

| Where | Say |
|---|---|
| Anything underneath | "Never go under a car held only by a jack. Use stands on level, hard ground at the points in your handbook." ([HSE](https://www.hse.gov.uk/mvr/mechanical-repair/under-vehicles.htm)) |
| Lifting points | Do not mark them in 3D until sourced for this car. Today "jacking points" shows a piece of sill steel, which could mislead |
| Airbags, belt tensioners, yellow connectors | "Leave this to a garage. It can fire." No steps. Link the free recall check ([gov.uk](https://www.gov.uk/check-vehicle-recall)); a [2015 UK recall](https://www.businesscar.co.uk/news/2015/honda-to-recall-35,000-vehicles-in-uk-fitted-with-faulty-airbags) listed 2004-2009 Jazz cars |
| Fuel pump, pipes, injectors | Show the place, no steps. "Fuel under pressure. No flames." |
| Brakes, steering, suspension | Show the place, no steps. "If you have not done this before, have it done" |
| Radiator cap | "Never open it hot." Already there; put it at the coolant step too |
| Headlight bulb | "Lights off, let it cool, do not touch the glass." The European handbook also covers cars with high-voltage gas discharge dipped beams, and says to leave those to a dealer ([p. 333](https://www.manualslib.com/manual/811004/Honda-Jazz.html?page=333)) |
| Battery | "Negative lead off first, on last." Have the radio code |
| Coils, belts, fans | "Engine off, key out." Fans can start by themselves |

**Sourced or estimated, without clutter.** Stay quiet about shapes and speak up where someone could act on it:
- Torques, sizes, fuse numbers and intervals always carry their source in small type.
- An estimated place gets one line, "Place estimated, may be out by a few centimetres", and the dashed marks used now.
- No badge otherwise. "How we know" opens the present evidence text.
- Never a figure from an earlier car without "from Honda's manual for earlier cars".

**Fuses, the one that must be right.** The model draws the 29-fuse box that `docs-ecu.md` calls likely (corrected: this said 23, which was an earlier version of the model). The European handbook's [page 383](https://www.manualslib.com/manual/811004/Honda-Jazz.html?page=383), marked there as closed, could be read this time. It lists 29 positions, among them 2 and 24 ignition coils, 11 fuel pump, 27 socket and lighter, 28 door locks. That agrees with the 29-way table in `docs-cabin.md`. I read it through a tool that summarises, it gives no ampere values, and the site labels the book 2012, so look at the page by eye, and at the lid in the real car, before the model is changed.

## 6. Build plan

Sizes are estimates; compressed. For scale, a recent build's main script is about 670 KB compressed. Nothing here adds 3D shapes unless it says so, so frame time should not change; measure before and after at each step.

| # | Step | Files | Check | Download |
|---|---|---|---|---|
| 1 | Card: reach text first, "Show me" only after moving away, one action button; fixings go off with the card | `ui/find/Card.tsx`, `ui/find/actions.ts`, `Legend.tsx`, `style.css` | Phone: headlight reach text visible with no extra tap; no 307 marks after Close | 0 |
| 2 | Search words: symptoms, misses and wrong answers above; drop the double mirror; fuse box inside before the cover | `ui/find/search.ts`, `places.ts`, `spots.ts`, `find.test.ts` | The 67 searches (in `ux-flows/a2.mjs`) as a test, with expected first answer | +1 KB |
| 3 | Tapping bonnet, doors, tailgate names them and offers to open; Fold on the seat card | `scene/Body.tsx` and door parts (ids), `data/parts.ts`, `ui/find/acts.ts` | Tap each panel, open and close it; draw calls unchanged | +1 KB |
| 4 | First screen and fewer controls; phone bar at the bottom | `ui/Hud.tsx` (split: `Home.tsx`, `LookRound.tsx`, `More.tsx`), `style.css`, `controls.ts` | Count controls; every old function reachable in three taps or fewer | about 0 |
| 5 | Still picture and plain HTML before the 3D | `index.html`, `main.tsx`, `App.tsx`, one image | Slow phone profile: question readable and field usable within 1 s; no jump at the swap | +21 KB, wins seconds |
| 6 | Rebuild mode live; then let its player take any list of steps | `ui/rebuild/*`, `scene/rebuild/*` | All 135 steps unchanged; closing restores the car | rebuild itself, loaded only when opened |
| 7 | First three jobs: headlight bulb per side, levels, coils and plugs with fuses 2 and 24 in words | new `data/jobs.ts`, `ui/jobs/`, link format in `ui/find/link.ts` | A test that every step has a source and a part that exists; reviewer does each on phone | about 5 KB, loaded when opened |
| 8 | Bulb cards and cameras inside the wheel arch | lamp parts, `spots.ts`, `boxes.ts` | Bulb at least 85% visible on both sides | small shapes, under 5 KB |
| 9 | Fuse finder: "What stopped working?" lights up the fuse | fuse box parts, `data/fuses.ts` | Against the handbook page and a photo of a real lid | +3 KB |
| 10 | Keyboard, screen reader, less motion | `ui/useControls.ts`, `scene/CameraRig.tsx`, `App.tsx`, `Hud.tsx` | Do job 1 by keyboard only; again with reduced motion | +1 KB |
| 11 | Tours: water in the boot, before the MOT, buying; "Is it the bearing?" | `data/jobs.ts` | Reviewer finds every stop | +5 KB, when opened |
| 12 | Pollen filter, battery, rear bulb, EGR valve | `data/jobs.ts`; glovebox from the dash work | As 7 | +3 KB |
| 13 | Missing parts, by need: engine drain plug, diagnostic socket, jack, towing eye. The fuel filter can wait | parts files, `spots.ts` | Clash check | small |

Steps 1 and 2 are the best value: small, no new design, and they help every job. Test with two or three people who own a car but do not mend one; watch, and do not help.

## 7. Limits of this work

- Forum titles show what people post, not what most owners do. No site figures or interviews were available.
- Several pages refused automatic reading and were left alone. Studies and some threads were read as summaries.
- I walked eleven jobs by script and looked at the pictures; no real newcomer has tried them. Frame time was not measured.
- The sketches show layout. Their job texts are examples and need sources before use.

## Fuse page in Honda's handbook: not confirmed

**Do not build the fuse finder or put fuse numbers in job texts from this list.** I could not look at the page by eye: the site answers a browser with a bot check (error 403), and I left it at that. The list below was read once through a tool that summarises web pages, so single numbers may be wrong.

- Page: [Honda Jazz Owner's Manual, site page 383 of 413](https://www.manualslib.com/manual/811004/Honda-Jazz.html?page=383), code 32SAA650, printed stamp 07/09/12.
- Year: not stated on the page. The stamp may mean September 2007, which would suit a 2008 car, but that is a guess.
- Market and engine: not stated. The book covers several versions, and its bulb page also covers cars with gas discharge headlamps.
- It gives circuits only, no amps.
- The box has 29 positions, like the one the model draws (`INTERIOR` in `src/scene/wiring/bodyShapes.ts`). An earlier version of this note said the model has 23; that was out of date.
- **It agrees with the layout already in `docs-cabin.md`, section 4,** which came from two fuse-diagram sites: the same circuit at every number in use, and the same five places not used (7, 8, 20, 22, 23), where one of those sites names other uses for 7, 8, 22 and 23. That makes the layout more likely for this car, but does not prove it, for the reasons above.

| No. | Circuit | No. | Circuit | No. | Circuit |
|---|---|---|---|---|---|
| 1 | Back lights | 11 | Fuel pump | 21 | Front fog |
| 2 | Ignition coil 2 | 12 | Rear wiper | 22 | Not used |
| 3 | Meter | 13 | SRS | 23 | Not used |
| 4 | Turn signals | 14 | IGP | 24 | Ignition coil 1 |
| 5 | DBW | 15 | Rear left window | 25 | ABS/VSA |
| 6 | Front wiper | 16 | Rear right window | 26 | Audio |
| 7 | Not used | 17 | Front passenger window | 27 | Accessory socket, cigarette lighter |
| 8 | Not used | 18 | Rear fog | 28 | Door lock |
| 9 | Rear demister | 19 | Sunroof, heated mirrors | 29 | Driver's window (some types) |
| 10 | Heater, air conditioning | 20 | Not used | | |

**What would settle it:** a photo of the fuse list in the car's own handbook or on its fuse box cover, with the year of the car.
