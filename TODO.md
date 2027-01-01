# What to do next on the Jazz model

The site: https://acorn221.github.io/the-jaaaaaazzzzzzzzz/. Every push to `main` is tested and published there.

- **Size:** S = up to two hours, M = about half a day, L = a day or more. These are rough guesses.
- "Draft" means it is written but not live. The drafts are listed at the top of `research/handover/todo-details.md`, with places and measurements for the numbers below.
- File names without a folder are in `research/handover/`.

## 1. Next up

**Put in on 1 January 2027:** the ten patches now in `research/handover/applied`: 24 cards and "Hide it", split pin wording, steering joint, pump and fuel lines, rear door and roof wiring, the bonnet hinge, and the jobs for coils, windscreen cover and wiper motor. What is left of them is below.

| | Job | Size | Read first |
|---|---|---|---|
| 1 | **The car disappears if the connection drops while it loads.** The body goes, no message appears, and only a reload brings it back. The cure is written and kept the car on screen through cuts of 15 seconds and 5½ minutes. It still needs the full tests, all cards, pictures and a review. It also makes the first download on a phone about 250 KB smaller. | M | `shot-perf.md` |
| 2 | **Draw the third gear cable split pin,** at the gear lever. The cards and rebuild list already name it. | S | `research/numbers-next.md`, "Counts" |
| 3 | **Gearbox parts that cut into each other.** Eight places are cured in a draft, among them the clutch slave cylinder, the shift lever and the starter bolts. It needs merging, tests, pictures and a review. | M | `gbx.md` |
| 4 | **More parts in "Take a part off".** Twelve jobs are in. The window mechanism needs its shapes corrected first. Then radio, starter, alternator, air filter box, fan and wheel, and making it work without a signal at the scrapyard. | L | `shot-takeoff.md`, `research/takeoff-facts.md` |
| 5 | **Front towing eye and heel plate** have no card: no good source was found. | S | `ux-find.md` |
| 6 | **Part numbers without a UK source.** 98 of 414 cards have no number, and 53 rows rest on Honda's list for the US car. The missing ones are ranked by need. | M | `research/numbers-next.md` |
| 7 | **The edge of the dash opening round the steering column** is not finished. | S | `handbrake-canister.md` |
| 8 | **Rear door and roof wiring: confirm the routes.** All are estimated; photos P2, P4 and P5 would settle them. | S | `wiring-doors-roof-pump.md` |
| 9 | **The first seconds on a phone are heavy.** It draws about 1.65 million triangles at the peak, against 0.4 million once settled. A tested idea cuts the peak by about 35%: make the simpler copies as soon as the outside of the car is up. Ready as `shot-perf-early-copies.patch`; put it in after the new loading design (1). It also cures the page staying heavy for good when the signal drops at the wrong moment. The reviewer approved the code. It still needs a signal-loss test together with (1), full tests and above all a real phone, because memory rises for some seconds while loading. | S | `shot-perf.md` |
| 10 | **Gentler lamps in the dark studio, so the paint looks less white.** The version with smaller lamps is recommended: it halves the pale area seen from the front. It needs the owner's yes (decision A below) and pictures at Medium and Low. | S | `shot-fx.md` |
| 11 | **Look again at the cards under the bonnet,** now that it opens about 85 degrees. Seven were checked; the others were not. Its rear corners brush the hinge covers by 2 to 3 mm partway up. | S | `fixings.md`, at the end |

Small fault, seen once: dragging while the gearbox rebuild is still loading can leave the gearbox outside the picture.

## 2. Only the owner can do these

### Decide
- **A. Smaller lamps in the dark studio?** Compare them in `research/handover/shot-fx-gentler-lamps.jpg` (on the owner's computer, not in this repo); "c" is the recommended one.
- **B. Do you like the dark studio itself?** It is on High, Medium and Low. Phones keep the light look.
- **C. May the view move at each step of "Take a part off"?** Now it turns on Start, Next and Back. The other way is to keep it still and give each step a "Show me" button.
- **F. Brakes, steering and suspension:** full steps, or only show where the parts are, as now?
- **G. Keep the driving mode?** Nobody was found asking for one. It is under "More".

### Look up on the car
- **Paint code.** The model uses Sirius Blue Metallic, B-528M. In two photos the real blue looks slightly greyer.
- **Do the rear headrests have to come off to fold the seats?** The owner says yes, Honda's books say no. The model follows Honda.

### Ask a Honda dealer, with your VIN
- **Front mainshaft bearing:** does 91002-PHR-013 replace 91002-PHR-003?
- **Differential shims:** which is right, 41441-PL3-A000 or 41441-PL3-A00?
- **Numbers from the US list:** are they right for your car? Start with the release fork, its boot, bolt and spring, and the clutch cover.
- **Numbers seen only in search results:** nine of them, marked "probable" in `research/numbers-next.md`.
- **No UK number found:** door mirrors, spare wheel, and the inner parts of the clutch slave cylinder.
- **ABS unit:** is it 57110-SAA-J50?

### Try
- **Look whether the flashes and the streaks in the floor are gone** on your own screen. If not: where on the car, which device, which browser.
- **Open it on a real phone.** So far phones were only imitated on a computer. Open the site's address on it.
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
| P13 | The four jacking points on the sills with a ruler (distance from the wheel arch), and the middle of the front subframe from below | Marked from photos to about 2 cm (src/data/jacking.ts); the exact trolley spot at the front is estimated |
| P14 | Wiring by the driver's feet, along the sills and under the dash | Wiring behind the dash |
| P15 | Tailgate latch with a ruler; inner door handle bowl without its cover; brake fluid tank with its round label | Three small open points |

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

**Keep in mind when using it:** never cut, drill or order from an "estimated" place or number alone.
