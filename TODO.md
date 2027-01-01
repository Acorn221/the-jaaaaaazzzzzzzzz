# What to do next on the Jazz model

Written on the night of 31 December 2026. Everything that went live that night has been taken out.

- The live page: http://127.0.0.1:5199. The faster finished copy: http://127.0.0.1:5200. Both open only on this computer.
- **Size:** S = up to two hours, M = about half a day, L = a day or more. These are rough guesses.
- "Draft" means it is written but not live. The drafts are listed at the top of `research/handover/todo-details.md`, with places and measurements for the numbers below.
- File names without a folder are in `research/handover/`.

## 1. Next up

**Start here:** ten finished patches (from 2, 4, 5, 7, 8, 11 and small extras) already go together. 1,287 tests passed, none failed; the whole-car clash run found nothing new that shows; the reviewer said yes to nine, and to the tenth (`shot-takeoff-next`) after four small points, which are in `shot-takeoff-next-fixes.patch`, except that the rear coils are still hard to see as they come out. Order and folders: `research/handover/next-combined.md`; verdicts: `pre-review.md`. To go live: put them in, take the loading pictures again, one full test run, one look at the live page.

| | Job | Size | Read first |
|---|---|---|---|
| 1 | **The car disappears if the connection drops while it loads.** The body goes, no message appears, and only a reload brings it back. The cure is written and kept the car on screen through cuts of 15 seconds and 5½ minutes. It still needs the full tests, all cards, pictures and a review. It also makes the first download on a phone about 250 KB smaller. | M | `shot-perf.md` |
| 2 | **Gear cable split pins, clips and washers: name the one at the gear lever.** Two pins sit at the gearbox, a third at the lever; the cards and rebuild list only mention the gearbox end. Ready as `counts.patch` with `counts-docs.patch`, reviewed; put the cards (5) in first. The third pin still has to be drawn. | S | `research/numbers-next.md`, "Counts" |
| 3 | **Gearbox parts that cut into each other.** Eight places are cured in a draft, among them the clutch slave cylinder, the shift lever and the starter bolts. It needs merging, tests, pictures and a review. | M | `gbx.md` |
| 4 | **More parts in "Take a part off".** Nine jobs are live. Coils, windscreen cover and wiper motor are drafted and need pictures and a review; run the last two again once the bonnet hinge (11) is right. The window mechanism needs its shapes corrected first. Then radio, starter, alternator, air filter box, fan and wheel. Making it work without a signal at the scrapyard is part of this, and needs a web address with https. | L | `shot-takeoff.md`, `research/takeoff-facts.md` |
| 5 | **Cards for 24 loose pieces, and "Hide it" that hides too much.** Today "Hide it" on the front bumper also hides the painted body. The patch cures that for all cards and adds the missing cards, 23 part numbers and better viewing angles. Reviewed once, changes are in; it needs a second look and a phone build. The front towing eye and heel plate were left out: no good source. | S | `ux-find.md`, `pre-review.md` |
| 6 | **Part numbers without a UK source.** 98 of 414 cards have no number, and 53 rows rest on Honda's list for the US car. The missing ones are ranked by need. | M | `research/numbers-next.md` |
| 7 | **Top of the fuel pump, fuel lines over the tank, and steering column.** The pump and fuel line step is nearly ready: it needs a whole-car clash run and a review. Moving the steering joint 10 mm away from the brake pedal is a separate, tested step. The edge of the dash opening is not finished. | M | `handbrake-canister.md` |
| 8 | **Wiring in the rear doors and roof.** A draft is ready and passes its own tests. All its routes are estimated. | M | `wiring-doors-roof-pump.md` |
| 9 | **The first seconds on a phone are heavy.** It draws about 1.65 million triangles at the peak, against 0.4 million once settled. A tested idea cuts the peak by about 35%: make the simpler copies as soon as the outside of the car is up. Ready as `shot-perf-early-copies.patch`; put it in after the new loading design (1). It also cures the page staying heavy for good when the signal drops at the wrong moment. The reviewer approved the code. It still needs a signal-loss test together with (1), full tests and above all a real phone, because memory rises for some seconds while loading. | S | `shot-perf.md` |
| 10 | **Gentler lamps in the dark studio, so the paint looks less white.** The version with smaller lamps is recommended: it halves the pale area seen from the front. It needs your yes (decision A below) and pictures at Medium and Low. | S | `shot-fx.md` |
| 11 | **The bonnet opens too little.** It opens 49 degrees; photos show about 85. Its hinges sit about 20 cm too far back, inside the dash. `bonnet-hinge.patch` corrects it and is ready for review. Afterwards, look again at the 76 cards under the bonnet not checked yet, the jobs with the bonnet open and the loading pictures. Do this before any other work under the bonnet. | M | `fixings.md`, at the end |

## 2. Only you can do these

### Decide
- **A. Smaller lamps in the dark studio?** Compare them in `research/handover/shot-fx-gentler-lamps.jpg`; "c" is the recommended one.
- **B. Do you like the dark studio itself?** It is on High, Medium and Low. Phones keep the light look.
- **C. May the view move at each step of "Take a part off"?** Now it turns on Start, Next and Back. The other way is to keep it still and give each step a "Show me" button.
- **D. Start keeping versions with git, on this computer only?** The project has no history, and most safety copies sit in a temporary folder.
- **E. Where should it be hosted?** Use without a signal needs https. Some figures and shapes come from a third-party copy of Honda's manual that is probably unlicensed, so think about that before making it public.
- **F. Brakes, steering and suspension:** full steps, or only show where the parts are, as now?
- **G. Keep the driving mode?** Nobody was found asking for one. It is under "More".

### Look up on the car
- **Paint code.** The model uses Sirius Blue Metallic, B-528M. In two photos the real blue looks slightly greyer.
- **Do the rear headrests have to come off to fold the seats?** You said yes, Honda's books say no. The model follows Honda.

### Ask a Honda dealer, with your VIN
- **Front mainshaft bearing:** does 91002-PHR-013 replace 91002-PHR-003?
- **Differential shims:** which is right, 41441-PL3-A000 or 41441-PL3-A00?
- **Numbers from the US list:** are they right for your car? Start with the release fork, its boot, bolt and spring, and the clutch cover.
- **Numbers seen only in search results:** nine of them, marked "probable" in `research/numbers-next.md`.
- **No UK number found:** door mirrors, spare wheel, and the inner parts of the clutch slave cylinder.
- **ABS unit:** is it 57110-SAA-J50?

### Try
- **Look whether the flashes and the streaks in the floor are gone** on your own screen. If not: where on the car, which device, which browser.
- **Open it on a real phone.** So far phones were only imitated on a computer. Use the 5200 copy, not 5199. The phone first needs a way to reach this computer.
- **Watch two or three Jazz owners use it,** without helping them.

### Buy, if you want better sources
- **A Honda service information day pass.** One dealer lists 10 euro for an hour and 20 for a day. Check first that it covers your car. It could settle the 2008 torques, rear disc brakes and right-hand-drive wiring.
- **Haynes, Jazz 2002 to 2008.** Its page says wiring diagrams are included.

### Photograph
Good light, straight on, with a ruler in the picture where a size matters. Cover the number plate and VIN. Leave airbag parts and yellow plugs alone.

| No. | Take a picture of | It settles |
|---|---|---|
| P1 | **Fuse box lids, both boxes,** readable, with the ampere values | All cabin fuse numbers, now estimated |
| P2 | **Rear door with trim and plastic sheet off:** the whole inside, each plug, the rubber sleeve's end | Rear door wiring |
| P3 | **Front door with trim and plastic sheet off:** the same | Front door wiring |
| P4 | **Foot of the centre pillar,** cover off | The rear door's plug |
| P5 | **Front edge of the roof lining,** pulled down a little, or both windscreen pillars without covers | Which side the roof wires use |
| P6 | **Top of the fuel pump** under the console, cover on and off | Pump outlets, plug and wire |
| P7 | **Lower steering shaft from the side,** above the pedals | Its length and bend |
| P8 | Oil filler cap from above and from the side, with a ruler | It may be 2 to 6 cm too far back |
| P9 | Under the bonnet: air conditioning caps marked L and H, and the thin pipe behind the engine | Places of the caps, and what the pipe is |
| P10 | ABS unit: label, plug, and the red part at its outer front corner | Part number; the red part is not identified |
| P11 | Front with the bumper off: from ahead and both corners | Crash beam's lower edge and colour |
| P12 | From underneath, on a proper lift or stands only: rear axle at the body, fuel tank, pipes ahead of it | Hidden contacts and pipe routes |
| P13 | Lifting points along both sills, and the handbook page about them | Not marked in the model, because a wrong one is dangerous |
| P14 | Wiring by the driver's feet, along the sills and under the dash | Wiring behind the dash |
| P15 | Tailgate latch with a ruler; inner door handle bowl without its cover; brake fluid tank with its round label | Three small open points |

### Delete, when you are ready
- **The temporary folder, about 94 GB.** The drafts and sources worth keeping were copied to `engine_model-saved/keep` and checked, so it can go. A restart may empty it anyway.
- **Old finished copies in `dist`:** every `v-…` folder except `v-20261231230201`, which port 5200 shows.
- **`src/scene/interior/seats/feet.test.ts`,** a left-over test.

## 3. Everything else, by area

### Gearbox, clutch and engine
| No. | What | Size |
|---|---|---|
| G1 | Release fork card says "See Torques below", but there it says "No torque found". Change the sentence | S |
| G2 | Check that the 1st/2nd and 3rd/4th hubs and sleeves show which way round they go | S |
| G3 | The joint between the two housings may flicker when cut open | S |
| G4 | Washers, seals and O-rings without a 2008 UK number; wear limits that are not published | M |
| G5 | A page before the rebuild: "Is it the bearing?" How to tell the noise, repair or swap | M |
| G6 | Black bracket seen on used gearboxes is not identified | S |
| N1 | Oil filter, compressor and alternator in better places. A draft exists; one of its tests fails | M |
| N2 | EGR valve should be a black can with a bright ring; ours is silver | S |
| N3 | Compare the lower engine mount with Honda's drawing | S |
| N4 | Dipstick can't be pulled out; its tip goes 3.6 mm through a hidden wall of the oil pan | S |

### Take a part off
| No. | What | Size |
|---|---|---|
| T1 | Facts still open: does the alternator need the intake manifold off, which coil is which, instrument number, front door plug, hinge torque, parcel shelf cords, radio code | M |
| T2 | How to open the tailgate with a flat battery | S |
| T3 | Front bumper touches the radiator frame and the body below the wing on its way out | S |
| T4 | Which rear light holds the fog light | S |
| T5 | Look at every step of the way back in pictures | S |

### Part numbers, torques and tools
| No. | What | Size |
|---|---|---|
| R1 | No torque found for rear disc brakes and hubs, seat belts, throttle, hinges, wings, mirrors, wipers, seats and radiator | M |
| R2 | Honda's pages disagree on some torques. Both figures are shown. Three of these can't be settled with the pages we have | S |
| R3 | All torques come from the 2002 to 2005 manual or the 2008 US one. No page for a 2008 UK car was found | M |
| R4 | Tool sizes for 17 newer kinds of screws and clips. Only one size is written in a source; the table is at the end of `fixings.md` | S |

### Clips, screws and bolts
| No. | What | Size |
|---|---|---|
| C1 | Two small drafts to review: 2 nuts of the weight under the rear axle (`axle-weight-nuts.patch`), and one sentence on the tailgate hinge card (`tailgate-hinge-text.patch`). Tailgate hinge nuts and door handle bolts are marked already; their places are estimated | S |
| C2 | Mark the four compressor bolts | S |
| C3 | Counted but not marked: sill covers, arch fairings, dash trays, tailgate trim and others. Most need a drawing or a part the model lacks. List: `research/fixings-audit.md` | L |
| C4 | Check the marks with the real car in front of you | M |

### Wiring and fault finder
| No. | What | Size |
|---|---|---|
| W1 | Wiring behind the dash is not drawn. Needs P14 or a wiring diagram | L |
| W2 | Not drawn: steering control unit, immobiliser, fuel cut-off switch, diagnostic socket, door switches | M |
| W3 | Rear ABS lead: its channel is longer, with a bend at the end. Which ABS outlet feeds which wheel is estimated | S |
| W4 | Places and numbers of the lock, unlock and engine main relays | S |
| W5 | "No sound from radio" finds nothing; "no sound" does | S |
| W6 | "Central locking": the first question lacks the warning about a door that doesn't stay shut | S |
| W7 | "Burning smell": number 4 lies on the headlamp | S |
| W8 | Idler pulley card should warn that the fans can start by themselves | S |
| W9 | Picture for the older fuse cover with 23 fuses | S |

### Body
| No. | What | Size |
|---|---|---|
| F1 | On phones some steel is missing round the doors, and with one door open a blue sill can show beside a shut one. A draft exists | M |
| F2 | Condenser: right size, drier, brackets and rubbers. Its drier first runs into our radiator frame. See `research/front-homework.md` | M |
| F3 | Seal along the roof above the doors, with the painted roof edge | M |
| F4 | Windscreen pillar steel: a smoother inner edge. A draft exists | M |
| F5 | Front door open: painted strip at the hinge corner is angular, the black end piece isn't flush, a black tube stands free beside the frame, and blue patches show under the small window | S |
| F6 | Rear door hinge plates and check strap sit on the wrong part of the pillar | S |
| F7 | Bonnet hinge sits about 20 cm too far back, and the bonnet opens 49 degrees instead of about 85. Draft: `bonnet-hinge.patch`, clashes solved but for 2 to 3 mm at the corners. Needs review, a full test run and a look at every view that opens the bonnet; list at the end of `fixings.md` | M |
| F8 | Tailgate: strut stands less steeply than in photos; small gaps at hinge and trim | S |
| F9 | Washer cap's rim and point, bumper pocket's thin line of light, headlamp streaks and rear outline | S |
| F10 | Small marks: line of light under the right rear door seal, grey piece behind the front tyre, blue specks by the door lock, faint specks along the small front window | S |
| F11 | Compare the bare body with Honda's drawings and list what is missing | M |
| F12 | Small hidden overlaps at the front, up to 12 mm. Also 13 pairs found with the ABS sensors | M |

### Under the bonnet
| No. | What | Size |
|---|---|---|
| E1 | Move the oil filler cap, once P8 is there | S |
| E2 | Round caution label under the brake fluid tank | S |
| E3 | Holes where pedal rod, throttle cable and wiper spindle go through panels | S |
| E4 | Air conditioning: pipes greyer than real, pink tape too strong, how the pressure switch is reached, slim tube behind the engine not identified | S |
| E5 | Parts near the bulkhead may sit a few centimetres too far forward, because the photo cameras used (`ba4.json`) were off by 52 mm: check the bonnet stay's foot and the fluid tanks' heights | M |
| E6 | Wiper pivots: driver's about 3 cm too far out, passenger's about 5 cm too far forward, judged from one photo | S |

### Brakes, steering and suspension
| No. | What | Size |
|---|---|---|
| B1 | Front arch liner cuts 26 mm into the lower frame. Hidden | M |
| B2 | Rear axle cuts up to 10 mm into the body rail. Hidden | S |
| B3 | Rear brake hose doesn't follow the caliper as it slides | S |
| B4 | Front anti-roll bar link has the wrong length; Honda gives 300 mm. A place for it is worked out | M |
| B5 | Tyre is drawn 185 mm wide; real ones measure about 193. It leaves about 1 mm at full lock and full bump | M |
| B6 | Rear silencer or its bracket cuts 10 mm into the body rail | S |
| B7 | Two small stays at the steering rack are missing | S |
| B8 | Small blue-grey speck in the front arch, and ragged patches there on phones | S |
| B9 | Rear axle card: add "The weight sits inside the beam's channel." | S |

### Cabin
| No. | What | Size |
|---|---|---|
| K1 | Rear seat folded flat touches the rear heater outlet by 6 mm. Hidden | S |
| K2 | Handbrake: smoother hood, slightly slimmer lever | S |
| K3 | Column cover too boxy; edges of the heater knobs rough | S |
| K4 | Boot side trims: sharper folds, lamp lens, black wedge at the sill corner | M |
| K5 | Rear seat hinge: black cover missing, carpet fold too high | S |
| K6 | Where the fresh-air slider's left stop is. Needs a photo | S |
| K7 | Footwell round the cabin fuse box is rather dark; the fuses themselves are easy to see | S |

### Finding parts, cards and wording
| No. | What | Size |
|---|---|---|
| I1 | "Take me there" leaves about 50 parts badly hidden, such as the bonnet release and many small gearbox parts. List: `ux-find.md` | M |
| I2 | Say "Hidden from here" when Next or Previous picks a part you can't see | S |
| I3 | Tapping a rear seat both opens its card and folds it | S |
| I4 | A click on the empty floor clears the part, but the page still remembers the bonnet | S |
| I5 | The "Look round" button covers the name of the high brake light | S |
| I6 | More step-by-step jobs: bulbs, levels, coils and plugs | L |
| I7 | Tours: water in the boot, before the MOT, looking at one to buy | M |
| I8 | Keyboard and screen reader use; camera flights should respect the "less motion" setting | M |
| I9 | Not in the model: jack, fuel filter, diagnostic socket | M |
| I10 | Cards, rows in `research/audit-cards.md`: hub nut with wheels on the ground (A23), two parts both called "clutch cover" (B13), one name per part (B14), manual pages (C5), trade words (D4 to D8). Also "leave it to a garage" said twice in places | M |
| I11 | A front door stays open after you close the window mechanism card; a drag on the still picture while loading is lost | S |
| I12 | A message appears in the browser's log when a card is opened by a link. You can't see it on the page | S |
| I13 | The card "Fuse box under the bonnet" also lights up the fuse box inside the car and lists its nuts | S |

### Looks and speed
| No. | What | Size |
|---|---|---|
| L1 | Second round of materials: finer paint flake, more difference between plastics, rough castings, turned shafts | M |
| L2 | "Show it alone" leaves a faint shadow of the hidden car on the floor | S |
| L3 | Door lines look dotted on phones | S |
| L6 | Honda badge in the wheel centre is mangled on phones, seen close up | S |
| L7 | Highlight along the front arch lip has jagged edges on High | S |
| L4 | Go through the first list of 36 differences from photos once more (`research/critic-finish.md`) | M |
| L5 | Rare over-bright dots: a guard is live, the cause in the shapes is not cured | M |
| S1 | Load each area only when it is looked at: gearbox, underside, cabin, engine bay | L |
| S2 | Bare body view: pillars and roof frame arrive late | S |
| S3 | One or two freezes of up to 0.3 seconds after the car appears | M |
| S4 | Loading picture is about 4% too large on an upright tablet, so the car jumps a little | S |
| S6 | Between the loading picture and the finished car, the seats and black wheel arch liners are missing for a moment | S |
| S5 | One hitch of 0.15 to 0.3 s on the first jump to the engine, on every quality level | M |

## 4. State at the end of the night

| | |
|---|---|
| Live page (5199) | Last change 31 December, 22:56:20 |
| First full test run | On the live version of 22:27:53: 1,166 passed, 1 skipped, none failed |
| Second full test run | On the final version: 1,255 passed, 1 skipped, none failed |
| Finished copy (5200) | `dist/v-20261231230201`, up since 23:05, same source as the live page |
| First download | Phone 3,355 KB (limit 3,500), full 5,808 KB (limit 7,500) |
| Start, on this fast computer | High: car visible after 1.6 s, everything after 3.9 s. Phone version: 1.2 s and 2.6 s. Phone version slowed 4 times on a 20 Mbit/s line: 3.5 s and 8.7 s |
| Smoothness, on this fast computer | 4 to 9 ms per picture on every level (under 16.7 ms is smooth). The dark studio costs nothing measurable |
| After a jump | The view settles in about 1 s. The first jump to the engine has one hitch of 0.15 to 0.3 s |
| Real phone | Not tried |
| Safety copies outside the temporary folder | The live version: `/home/acorn221/projects/experiments/engine_model-saved/live-20261231-2302.tgz`. Notes and patches included: the newest `live-20270101-….tgz` there. Drafts and sources: `engine_model-saved/keep` |

**Keep in mind when using it:** never cut, drill or order from an "estimated" place or number alone.
