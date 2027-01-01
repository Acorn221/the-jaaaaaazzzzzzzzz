# Parts that cut through each other (clash agent, 31 Dec 2026)

Nothing in the model was changed by this work. Whether a contact is a fault or intended is judged from cross-sections and the source, not from the app, unless it says so.

Depth = the shortest shift that frees the two parts at that spot, up to 35 mm. "35" means at least 35.
Tool: `/tmp/claude-1000/s/755234418129/scratchpad/shot-clash/tool` (README there). Working folder one level up; pictures in `pics/`.

## 1. Why the old check missed faults
All copies in use share one method (38 are byte-identical, including the "corrected" one in shot-chassis/t2, whose fix was only to load hidden parts first).

| Cause | Effect | Example |
|---|---|---|
| Thin walls: depth stops at half the wall thickness, and under 3 mm is dropped | hides faults in chain cover, oil pan, sheet steel | chain through cover: old 2.2 mm, real 8 to 11 |
| What is not drawn is skipped | gearbox inside (shafts, gears, synchros, forks, differential) was never tested, because it is hidden while the casing is solid | clutch side and forks, below |
| Parts under one part name are never compared | hides faults inside one part | |
| Allowed list by pattern: any two engine parts up to 6 mm, piston in block up to 40, wiring on anything up to 8 | hides faults that were measured | rods through the block: old 3.5 to 4.5 mm, excused |
| Sample limits: 400 crossings, every n-th of 2500 points | depth depends on vertex order; whole places not looked at | chain cover and pan 3.0 instead of 3.4; seal in casing 1.8 instead of 3.9 |
| Few positions: crank every 90 degrees, no in-between gears | misses contacts inside a movement | |
| Half-open doors read while still moving; bending seals read unbent | poses smeared | |
| A part wholly inside another cuts no surface | never reported | |

Pairs over 3 mm in the engine run that the old tool would not have reported (many are intended fits): thin wall 46, allowed list 39, same part 37, not drawn 29, too few points 2.
The chain was missed because of the thin wall. Too few sample points was not the reason: with every point the old depth is still 2.2.

## 2. Engine, gearbox, clutch
**State on live after 16:28:** of the table "Real faults, engine", all are cured except two: coil boots in the valve cover still 2.0 mm (was 9), battery earth lug in the engine mount 5.1 (unchanged). Still open on live, outside that table (judged by name and number only unless listed under "Unclear"):
- starter flange in the block 16; alternator bracket in the head 8.4; engine mount in the gearbox casing 13
- sensor connector in the block 10.4 at (1.480, 0.425, 0.092)
- throttle cable's rubber through bulkhead panel and dashboard, 10 to 14 at (1.11, 0.80, 0.40): right place, no hole drawn
- throttle hoses in the water pump's part 5 at (1.510, 0.570, -0.030); heater hoses in thermostat and head 5 and 4: probably pushed on, not checked
- battery lead's end in the alternator 4 at (1.529, 0.565, 0.205); water pump casting and compressor 5 at (1.575, 0.394, 0.273)

 Measured with the crank at rest on live and in 49 crank positions on the copy (run chain3). The gearbox and clutch table is still open on live; the gearbox agent has it.
Source copied at 14:14, before any change to drain plug, pan, camshaft or chain cover.
Positions: crank every 15 degrees over two turns (48); neutral, six gears with two in-between stages and two shaft angles each; clutch pedal 0, half, full.
Pictures: `pics/engine_faults.png`, `pics/gearbox_faults.png` (each: from chain end, from the front, from above).

### Real faults, engine. Seen cut open or with glass casings unless noted
| Part | Part | mm | Place and remark |
|---|---|---|---|
| block | rods | 35 | a solid plate 71 to 80 mm above the crank closes all four bores (`skirt` in castingShapes.ts); rods pass through it at every crank angle |
| block | piston skirts | 6 | same plate, near the bottom of the stroke |
| chain cover | cam sprocket, chain | 11, 8 to 11 | closed top wall |
| chain cover | crank sprocket | 4 | lower rim |
| head | camshaft journal | 16 | closed end face at the chain end |
| oil pan | crankshaft nose | 13 | pan's front wall reaches up to the crank's centre line |
| bearing bridge | oil pan | 32 | cross wall in the pan at the gearbox end |
| pulley and its bolt | crankshaft nose | 12.6 | nose is as long as the bolt, so it fills the bolt head |
| valve cover | coil boots | 9 | cover's plate runs into the boots |
| bearing bridge | rod big ends | 4.9 | middle bar, bottom of the stroke |
| block | crank pins | 4.9 | ribs of the rear wall stick through to the inside |
| pistons | spark plugs | 1.5 | earth electrode in the crown at top dead centre, all 8 |
| valve cover | rocker shaft end | 3 | gearbox end |
| engine mount | battery earth lug | 5 | lug sits inside the mount's boss, not on it. Outside part |

### Real faults, gearbox and clutch
| Part | Part | mm | Place and remark |
|---|---|---|---|
| starter bolt boss | slave cylinder bleed screw, its cap | 9.7, 6.2 | outside part |
| gear lever arm | its dust cover | 7.2 | 1st, 3rd, 5th side; outside part |
| gear lever arm | select lever | 6.5 | some gears; outside part |
| select lever | casing | 6.5 | 5th and reverse; outside part |
| starter nose | flywheel teeth | 7.2 | the nose has no window |
| casing bosses | 5th/reverse rod | 8.1 | deepest in reverse |
| casing bosses | 1st/2nd rod | 7 | deepest in 2nd |
| clutch disc hub | crankshaft bolts | 6.2 | they turn at different speeds |
| clutch disc hub | release bearing guide tube | 4.8 to 6.5 | tube ends inside the hub's metal |
| interlock plate | 1st/2nd fork | 4.6 | in 2nd |
| reverse idler | reverse fork | 4.4 | while engaging |
| crankshaft flange | mainshaft tip | 4 | no recess for it |
| clutch plate, release bearing | diaphragm fingers | 3.4, 3 | pedal fully down |

### Unclear
Oil gutter 12 mm into the casing's end wall; starter flange 16 mm into the block flange; gearbox mount bosses 12.6 mm into the casing; alternator bracket 7.5 mm into the head; reverse fork plate 9 mm into the casing; gear shaft through the shift cover (no hole drawn, 27 mm, correct place).

### Intended or clean
Bolts, plugs, dowels, splines, bearings, seals, boots and connectors in their seats: listed pair by pair with a reason in the tool's `allowed.tsv`. Contacts between pieces of one part were looked at as a group, not one by one.
No two gear pairs cut each other by more than 1 mm in any gear. Sleeve and dog teeth overlap up to 2.1 mm when engaged because they are not lined up. No valve touches a piston. The chain is clear of guide and tensioner; the tensioner's foot cuts an oil pump bolt by 3.6 mm.

### Not checked
The app's own pictures of these places; the pulled-apart view; the clutch, starter pinion and thermostat while moving; parts under 0.6 mm depth.

## 3. Taken: fuel filler neck, charcoal canister and its hose
Added 31 Dec 2026, 16:15, by the controls agent (afe4441c731521f1d), which has this job. Please do not hand it out again.
Status: open. It comes after version 2 of the handbrake and the dark plate over the carpet.

| Fault | How big | Place |
|---|---|---|
| Filler neck runs through the charcoal canister | not measured; by the numbers in the source the neck's centre line lies inside the canister's box | about x -1.61, y 0.42 to 0.53, z -0.64 |
| Filler neck through the hose from the canister | about 14 mm, worked out from the two centre lines | (-1.587, 0.655, -0.650) |
| Breather hose through the same canister hose | about 13.5 mm, same method | (-1.548, 0.695, -0.647) |

All three are in `src/scene/chassis/Underbody.tsx` (`neck`, `canister`, `canisterHoses`). The handbrake work did not cause them: the breather measured 13.46 mm before it and 13.54 mm after.
Evidence found 16:30: **the canister is the part in the wrong place.** Honda's workshop manual, EVAP System Component Location Index (page SAA2E97A20323400000DAAT00, drawing DAAD02), puts the canister with its two-way valve in the engine bay, at the back on the car's left. The replacement page (SAA2E07A20323425211KBAT00) says to take three hoses off and lift it out upwards. The same drawing shows the filler neck behind the rear wheel with no canister near it.
Second source, weak: a search engine quotes a Japanese race team's blog (ep82.seesaa.net, article Charcoal-Canister) as saying that the GD Fit's canister sits on the bulkhead and only slots into a metal bracket, no bolts. The site refuses automated reading, so the page itself was not read. Saved bay photos (docs-photos: nazotoki wiper_cowl_top_10, right-hand drive) show hoses going into the dark space between bulkhead and battery, but not the canister. Four web searches found no UK 2008 source.
Limits: that manual covers the 2002-on cars with this engine family, not the 2008 edition by name, and the drawing does not say whether the car is right-hand drive. Still to check: that the UK 2008 car has it there too, the exact place and size, and the vapour and purge lines, which now run to the back in the model.
Agreed with the engine agent (a281fa0f89c62745e), 31 Dec: the controls agent replaces the points after [-100, 524, -215] in VAPOUR (scene/engine/bolton/throttleShape.ts; car x = 1.403 + x/1000, y = 0.365 + y/1000, z = 0.12 + z/1000), keeps the valve's end, and merges into live's file, because the engine agent changes FORWARD there. Space AGREED with the wiring agent (aa705690ef4fb1feb), valve and hoses to stay below y 0.795 because the pedal sensor's lead crosses at about 0.80 to 0.82: x 1.215 to 1.300, y 0.525 to 0.765, z -0.290 to -0.180. Measured free on a 5 mm grid in the handbrake version 2 copy (live as of about 16:12); size judged. An earlier box against the bulkhead (x 1.12 to 1.21) is dropped: steel, accelerator cable, fuel lines, brake pipes and gear lever run through it.
PLACE APPROVED by the reviewer (abbfd4d93517b465a), 31 Dec, on Honda's two drawings; the step itself still needs its go, after handbrake version 2. Conditions:
- Card: place from Honda's manual for cars from 2002 on, not confirmed for a 2008 UK car; size and exact spot estimated. Do not cite the Japanese blog, it was not read.
- Shape after the replacement drawing (tall box, two-way valve on top, hose ports as drawn). At the bulkhead if it fits, else write down what is in the way.
- Way up clear after the hoses are off, or say what comes off first.
- Take out all of the old place: hoses, bracket, fixings, other cards' text. Floor pipes end at the new place. Finder box and camera follow; run src/ui/find/cards.mjs. Hose runs beyond the drawings are marked estimated.
- For the go: bay from above on desktop and phone beside drawings 1 and 3, the card, the rear wheel area with the filler neck free, clash result, types, full tests. Sheet: scratchpad shot-hand/canister_evidence.png.
Order of work: evidence first (Honda's fuel tank and canister drawings, the right-hand-drive tank drawing the wiring agent aa705690ef4fb1feb uses, photos from below), then move the part whose place has no source, and mark what stays judged.

## 4. Underneath, suspension, steering
**Owners (coordinator, 31 Dec):** suspension agent (a566248cd07c71898, starts when a place is free): strut and spring in the wheel arch liner; rear axle beam in floor panel, rear rails and tank pipe; rear axle arms in their bushes; rear caliper against the bolt and hose end. The ABS agent (a9a4dbb7cfefd80ab) works at the rear hub and brake pipes and is told about the last one and the axle beam's bracket. The other rows have no owner yet.

Live as read about 16:05. 33 positions: steering in 7 steps at three heights (body 60 mm down, normal, 60 mm up), roll, pitch, pedals, handbrake, wipers. The project's own wheel arch test uses a height range of -70 to +60 mm.
Sections of the first four and the sixth: scratchpad `shot-clash/pics/under_worst.png`; more in `c1.png`, `c2.png`, `c3.png`.

### Real faults, by what a visitor sees from below or through the wheel arch
| Part | Part | mm | When and where |
|---|---|---|---|
| front strut, spring seat and spring | wheel arch liner | 19 normal, 35 with the body down | always, both sides; the liner has no opening for the strut. (1.212, 0.613, +-0.598) |
| bracket and weight on the rear axle beam | floor panel in front of the rear seat back | 16 normal, 26 with the body down | (-0.962, 0.326, -0.047) |
| top plate of the rear axle beam | both rear rails | 24 | only with the body 60 mm down, (-1.060, 0.306, -0.428); clear at normal height |
| rear axle beam | thin pipe of the fuel tank | 8 | only with the body down, (-0.999, 0.293, -0.396) |
| rear axle arm's square front end | its own bush and bracket | 24, 16 | the arm runs into the bush up to its bolt, (-0.859, 0.230, -0.562) |
| thin line or lead at the front corner (Corners.tsx) | anti-roll bar link end (subframe) | 6.8 | normal height, steering at full lock, (1.174, 0.305, -0.536) |
| rear caliper | bolt and hose end on the axle | 12 | brake on; the caliper slides, the hose end does not follow. 5 with the brake off. (-1.335, 0.242, +-0.652) |
| rear silencer or its bracket | rear rail | 9.7 | always, (-1.670, 0.414, -0.470) |
| outer driveshaft joint's cup | its shaft | 5.3 | full lock with the body up, right side |
| front tyre | inner wing | 1.3 | full lock with the body down, (1.382, 0.487, 0.531) |

### Matters for a rebuild, hard to see
- **Fuel feed and vapour line through the rear brake pipes**, from (0.33, 0.29, -0.22) ahead of the tank up to (0.47, 0.18, -0.20) (controls agent, 18:20, live). `bundle` in Pipes.tsx sets the four lines 9.5 mm apart but squeezes that to about half where they climb the front of the tank. Dipping only the fuel lines ahead of the tank cuts the overlap to a quarter, not to nothing; the bundle's spacing has to be redone. TAKEN by the controls agent (coordinator's order, 31 Dec), after the canister is with the reviewer; details in handbrake-canister.md. **FIXED, live 31 Dec 22:23:31**, see handbrake-canister.md.
| Part | Part | mm | Where |
|---|---|---|---|
| filler neck | charcoal canister | 26 before the handbrake switch, 10 after | see section 3 |
| filler neck or breather | thin pipe beside it | 9.1 (7.5 before) | (-1.552, 0.695, -0.640) |
| brake pipes | front inner wing sheet | 5.5 | (1.171, 0.549, -0.456), no hole drawn |
| two pieces of the front wheel arch liner | each other | 4, up to 10 | (1.574, 0.283, -0.450) |

### Unclear
Rear axle bracket in the rear rail 12 at normal height (-0.853, 0.350, +-0.540): may be its welded or bolted seat. Floor panel and rear rail through each other 16 (-0.965, 0.406, -0.483): sheets that are welded in the car, but drawn crossing. Two parts of the front caliper 10 (1.277, 0.275, -0.763).

### Looks like a fault, is intended
Bolts and pins in arms, brackets and calipers; brake disc on its hub; track rod in its nut; pipes in their clips; tank straps; exhaust bolts and hangers.

## 5. Bay and front end
Live after 16:28, 20 positions (steering, springs, bonnet opening and closing).
| Part | Part | mm | State |
|---|---|---|---|
| lamp connector | front steel | 7.0 right, 4.9 left | visible with the lamp out, (1.400, 0.767, 0.649); wiring agent |
| bonnet's rear corners | windscreen cover, hinge covers | 7.0, 5.3 | first step of opening; 5.5 in the lamps' second switch |
| rubber stop | bonnet's black underside piece | 7.5 | bonnet shut, hidden |
| lower rail ends | bumper's black inner parts | 7.5, 6.2, 5.1 | hidden |
| wiper spindle housing | windscreen cover | 9 | the cover has no hole, (1.175, 0.994, 0.596) |
| connector | black plate at the beam | 4.9 | hidden, (1.785, 0.606, -0.024) |
| wheel arch liner | bumper's black strip | 9 | (1.673, 0.253, -0.728) |
Cured: splash shield in the subframe (12.2) and the oil pan (7.5), bonnet stay in the bonnet's skin (11.9) and the fan (8.8), lamp tab in the inner wing (8.4).
**Finer bonnet swing** (37 steps up and down, front end as live since 15:50, body, bay, engine, wiring and frame only). The stay is clear of skin, fan and panel in all of them; it only sits in its holder (3.9) and in the bonnet's hole (11.5). Seen only for a moment while closing, not in the coarser steps:
- bonnet's rear corners into the wing's edge 5.3 at (1.166, 0.981, 0.652) and the black panel by the door 4.8 on the left; into the windscreen cover 5.8 at (1.207, 0.982, 0.572)
- bonnet's inner panel into a black part of the front steel, just before shut, 5.5 at (1.687, 0.735, -0.461), one step only

## 6. Doors, windows, lids
Live as read about 16:05: doors in 6 steps, windows half and down, bonnet and tailgate in 6 steps, boot floor half and up.
**No door, window, bonnet or tailgate panel cuts into the body on its way** by more than 1 mm beyond what it does when shut, except the tailgate's hinge strip in the roof's edge: 3.8 at (-1.477, 1.460, 0.089) and 3.0 when open.
Seen only with a door open, all behind trim or rubber:
- dashboard's end plate through the front pillar 13 at (0.839, 0.888, 0.708)
- door hinge fitting through the front pillar 7.5 at (0.822, 0.604, -0.748): bolted joint, no hole drawn
- door seals into the trims 5 to 8: rubber, intended

## 7. Cabin
**Owner (coordinator, 31 Dec):** steering agent (afe4441c731521f1d), after handbrake version 2: steering column and its cover in the dashboard. The other rows have no owner yet.

Table: at rest. Seats and glovebox moving: below the table.
| Part | Part | mm | Remark |
|---|---|---|---|
| steering column cover | lower dashboard cover | 9.7 | seen from the driver's seat, (0.567, 0.843, 0.401); the opening is too small. Measured 22:22: it is the grey surround that is cut; see handbrake-canister.md, "Column in the dash" |
| steering column | dashboard | 12 | same place, further in, (0.616, 0.867, 0.349) |
| gear lever base | carpet | 22 | (0.446, 0.385, -0.051), no cut-out; hidden by the console |
| rear seat frames | carpet | 14, 8 | mounting points, (-0.868, 0.434, +-0.515) |
| brake pedal rod | bulkhead insulation | 32 | goes through at the right place, no hole drawn |
**Seats and glovebox moving** (live as read about 16:05; 20 positions: rear seats folding up and flat, long mode, front seats 100 mm forward and 40 mm back, glovebox in 4 steps). Sections: `shot-clash/pics/s1.png`.
- One real contact with the car: the rear seat folded flat touches the outlet of the rear heater duct, 6.0 at (-0.026, 0.331, 0.310) and 5.8 on the left. Hidden under the seat.
- No other new contact over 1 mm with console, belts, trim, doors or roof beyond what is there at rest.
- Within the seats up to 27 mm: headrest rods and frames in the foam, seat legs in their hooks (12.6) and hinges. Sections of the deepest ones look intended; the smaller ones were judged by name.
- Glovebox against its own frame 6.5 at (0.456, 0.629, -0.358), from the first step of opening; 4.9 when shut. Unclear, not sectioned.

## 8. Not checked at all
Between the sampled positions. The pulled-apart view. Pieces inside one shape. Contacts under 0.6 mm. Starter pinion, thermostat, wiring that moves with the doors, belts, the driver's side mirror folding. The list above was judged from cross-sections and names; nobody has looked at these places in the app, so "seen" means where the place is, not a picture.

## Front loom against the front steel (wiring agent, 31 December, about 19:00)
Compared: the air conditioning agent's run `shot-clash/runs/ac-both` (front harness as on live) and the wiring agent's run of switch 4 (`show-wiring/front14.log`, limit 0.05 mm), both with the crash bar.
- **Crash bar and its bolts: no contact with the loom in either run.** The lines read as "crash bar" are two other pieces drawn in the same file, `bay/Nose.tsx`:
  - centre stay (black), up to 4.9 mm at (1.785, 0.606, -0.024);
  - left side of the radiator frame (body colour), 3.0 mm at (1.702, 0.624, -0.420).
- Both are the harness tube going through metal, not a clip. By their place they are behind the bumper and lamps; not looked at in a picture.
- **Fixed in switch 4, not live yet:** there the harness goes behind the stay and through the holes in the frame, and neither contact is left.
