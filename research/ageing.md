# Ageing rubber, plastic, foam and sealant: UK Honda Jazz GD, 2008, 1.4 i-DSI SE manual

Loads from `research/ageing.json`. Written by script from one source, so the two agree.

## Schema

```
{ schema, car, levels, urgency, home, sources: {id: {title, url, scope, read}}, parts: [Part], symptoms: [Symptom] }

Part
  id         own id, used by symptoms
  card       id in PARTS/SPOTS (TARGETS), or null when the model has none
  near       only without a card: id of the neighbouring card, to put a mark beside
  place      where it is, in words; null when the card already says it
  mark       card (the card shows this part) | inside (a small piece of that card, no mark of its own) | none (no card)
  name, plain, also[]   proper name, everyday name, search words (UK and US)
  count      how many on the car, or null
  material, ages, notice, look, ignored   one or two sentences each, ready to show
  urgency    stop | soon | later
  home       yes | careful | garage
  safety     warning to show first, or null
  numbers[]  {no, what}   Honda numbers, no dashes
  evidence   known (reported on this generation of Jazz: see `known` and `sources`) | general (ages on any car)
  known      one sentence saying what was reported, or null
  sources[]  ids in `sources`
  level      {place, material, ages, notice, look, ignored, urgency, home, numbers}: certain | likely | general

Symptom
  id, group, says[]   what owners type; match against these
  first      what to do first
  stop       warning to show above everything, or null
  order      sourced (a source supports the order of causes) | judged
  causes[]   {parts[]: part ids, tell: how to tell it apart, evidence, sources[]}   most likely first
  note, sources[]
```

`level`: certain = read on this car's parts list or model; likely = from a source for this generation or the MOT manual; general = true of cars this age, not proven for this one. "MOT" rows cite the official inspection manual, which covers any car.

## Four complete examples

Leak, noise, plastic break, driveshaft boot. As data:

```json
{
 "id": "strutHoles",
 "card": "gasStruts",
 "near": null,
 "place": "Bolt holes of the tailgate strut brackets, on both sides of the opening.",
 "name": "Sealer at the tailgate strut brackets",
 "plain": "sealant round the boot strut bolts",
 "also": [
  "boot strut bolt holes",
  "gas strut bracket",
  "wet boot",
  "spare wheel well full of water"
 ],
 "count": null,
 "material": "Body sealant",
 "ages": "It dries, cracks and lets go of the metal.",
 "notice": "Water in the spare wheel well after rain or a car wash, damp boot carpet, misted windows, a musty smell.",
 "look": "Lift the boot floor and look for water or rust lines. With the boot open, have someone pour water slowly over the roof edge at the strut bracket and watch the inside of the pillar with a torch.",
 "ignored": "Rust in the spare wheel well and the body seams, mould, and damp in the wiring at the back.",
 "urgency": "soon",
 "home": "yes",
 "safety": null,
 "numbers": [],
 "evidence": "known",
 "known": "Owners and a garage traced water in the spare wheel well to these bolt holes; on the garage's car only the driver's side let water in.",
 "sources": [
  "cj245",
  "beardmore"
 ],
 "level": {
  "place": "likely",
  "material": "general",
  "ages": "likely",
  "notice": "likely",
  "look": "likely",
  "ignored": "general",
  "urgency": "general",
  "home": "general",
  "numbers": null
 },
 "mark": "inside"
}
```

### Sealer at the tailgate strut brackets (`strutHoles`)
- **sealant round the boot strut bolts** · card `gasStruts` · Bolt holes of the tailgate strut brackets, on both sides of the opening. · Body sealant
- Age: It dries, cracks and lets go of the metal.
- You notice: Water in the spare wheel well after rain or a car wash, damp boot carpet, misted windows, a musty smell.
- Look: Lift the boot floor and look for water or rust lines. With the boot open, have someone pour water slowly over the roof edge at the strut bracket and watch the inside of the pillar with a torch.
- If ignored: Rust in the spare wheel well and the body seams, mould, and damp in the wiring at the back.
- Soon · home job: yes
- **Known on this car:** Owners and a garage traced water in the spare wheel well to these bolt holes; on the garage's car only the driver's side let water in. · cj245, beardmore
- Level: likely: place, ages, notice, look; general: material, ignored, urgency, home

### Anti-roll bar links (`dropLinks`)
- **drop links** · card `subframe` · Beside each front strut, between the strut and the end of the bar. · Steel rod with a greased ball joint and rubber boot at each end
- **Safety:** Check it only with the car standing on its wheels. To work on it, the car must be raised and supported properly.
- Age: The boots split, the grease washes out and the joints wear loose.
- You notice: A light, quick knock or rattle from the front over small bumps and broken roads. The car still steers normally.
- Look: With the front wheels turned to one side, look behind the wheel at the thin rod beside the strut: split boots, grease or rust at either end. Rocking the parked car from side to side may let you hear a faint click.
- If ignored: The knock gets louder. A joint that comes apart lets the car lean more in bends.
- Soon · home job: if you have done this kind of work before
- Honda: 51320SAAJ01 (right link), 51321SAAJ01 (left link)
- **Known on this car:** Owners name the links as a common cause of front knocks on this car. One was found by removing each link in turn, and another had a torn boot. · cj2287, cj12121, cj18319, mot5, ukp
- Level: certain: numbers; likely: place, ages, notice, urgency; general: material, look, ignored, home

### Door trim clips (`doorTrimClips`)
- **door card clips** · card `doorTrim` · Behind the edges of each door trim. · Nylon
- Age: It turns brittle and snaps, most often when the trim is pulled off on a cold day.
- You notice: A buzz or rattle from the door on rough roads, or an edge of the door trim standing away.
- Look: Press round the edge of the trim with your palm while someone plays music with some bass. A loose edge moves or the buzz stops.
- If ignored: Only noise and a loose panel, but the trim can bend if it hangs on a few clips.
- When convenient · home job: yes
- Honda: 91560S84A01 (door lining clip)
- Ages on any car · ukp
- Level: certain: numbers; likely: place, material, look; general: ages, notice, ignored, urgency, home

### Driveshaft boots (`driveshaftBoots`)
- **CV boots** · card `gbShaftBoot` · Rubber or tough plastic bellows, packed with grease
- **Safety:** If it already clicks or grinds, drive gently and only to a garage. If there is a heavy knock or shudder, stop driving.
- Age: The folds crack and split, grease is thrown out, and grit and water get in.
- You notice: Dark grease flung round the inside of a front wheel. Later, a clicking when you pull away with the steering turned.
- Look: Turn the steering fully to one side and look behind the front wheel with a torch: the ribbed boot must be whole, dry and tight at both ends.
- If ignored: The joint wears out and can break in the end, and then the car has no drive. A split boot that lets dirt in is an MOT fail.
- Soon · home job: no, leave it to a garage
- Honda: 44018SABN20 (outer boot; boots differ by where the car was built, so check the VIN)
- Ages on any car · mot6, ukp, numbers
- Level: certain: place, numbers; likely: ignored, urgency; general: material, ages, notice, look, home

## Symptoms

### Water and leaks

**Water in the boot** (`waterBoot`) · also: wet boot carpet, water in the spare wheel well, water under the boot floor, sloshing noise from the back, damp boot, boot smells damp

First: Take out the boot floor and spare wheel and dry the well. Then pour water slowly on one place at a time, starting low, with someone watching inside.

1. Sealer in the roof gutter and rear seams: The inside of the rear pillar is wet, usually on the driver's side, and there are hairline cracks at the rear end of the roof gutter. *(known on this car: cj245, cj9460, cj12121)*
2. Sealer at the tailgate strut brackets: Water still weeps in after the roof seam is sealed; it starts at the strut bracket bolts. *(known on this car: cj245, beardmore)*
3. Rear lamp gaskets: Water poured down behind a rear lamp comes in beside it. *(known on this car: cj245)*
4. Tailgate seal: Drips along the opening itself, and a strip of paper pulls out of the shut seal with no drag. Owners often suspect it, but new seals did not cure the leak. *(any car)*
5. Rubber boot and wires at the tailgate hinge: Water comes from the ribbed wire boot at the top of the opening. *(known on this car: cj245)*
6. Washer hoses and joints: The wet is soapy or coloured and appears after using the rear washer, not after rain. *(any car)*
7. Cabin air outlet flaps: Water low in the boot side, after driving on wet roads more than after standing in rain. *(any car)*
8. Rubber plugs in the floor: Water after driving through puddles. *(any car)*
9. Rear window lower seal: Water runs out of the tailgate itself when you open it. *(any car)*

The first three are in the order in which owners in the club threads confirmed them most. The rest is general.
Order: supported by a source.

**Water in the passenger footwell** (`waterFrontFoot`) · also: wet front carpet, damp carpet in the front, water in the driver footwell, carpet wet under the glovebox

First: Find out what it is: clear and without smell is rain or the air conditioning; slimy, sweet or coloured is coolant.

1. Scuttle cover, its clips and drains: Wet after heavy rain or a wash. Leaves lie in the grille below the windscreen and water does not run through. *(any car)*
2. Air conditioning drain hose: Clear water after using the air conditioning, and nothing drips under the car on a warm day. *(any car)*
3. Heater matrix, plastic tanks and pipe seals: Slimy and sweet, high up beside the console, and the coolant level falls. *(any car)*
4. Plastic sheets inside the doors: Wettest along the door sill. *(known on this car: cj3271)*
5. Rubber grommets in the bulkhead: Drips come from round a pipe or wire behind the dash. *(any car)*
6. Windscreen edge trim and bond / Rubber seal under the roof aerial: The roof lining or windscreen pillar is stained or wet too. *(any car)*
7. Clutch master cylinder seals: Driver's side only: an oily trail down from the clutch pedal. *(any car)*

Two club threads about a wet passenger footwell on this generation end without a confirmed cause, so test each one.
Order: judged.

**Wet carpet in the back** (`waterRearFoot`) · also: water in the rear footwell, rear carpet wet, water behind the front seats

First: Feel whether the carpet is wettest by the door or by the boot.

1. Plastic sheets inside the doors: Wettest along the door sill, although the door seal looks fine. *(known on this car: cj3271, cj245)*
2. Sealer in the roof gutter and rear seams: The boot is wet too. *(known on this car: cj3271)*
3. Door opening seals: Drips on the sill and a tear or flat spot in the rubber. *(any car)*
4. Rubber plugs in the floor: Wet after puddles, not after rain. *(any car)*

Order: judged.

**Losing coolant** (`coolantLeak`) · also: coolant leak, antifreeze leak, blue liquid under the car, low coolant, have to top up the coolant, pink or green liquid under the car

**If the temperature light comes on or you see steam, stop, switch off and let it cool. Never open the cooling system while it is hot.**

First: Let the engine go fully cold, note the level in the reserve tank, and slide clean card under the car overnight.

1. Radiator hoses, top and bottom: Drip or crust at a hose end at the front. *(any car)*
2. Small coolant hoses round the throttle and EGR valve: No puddle, only crust near the throttle or the EGR valve. *(any car)*
3. Radiator side tanks: Coloured streaks down the side of the radiator. *(any car)*
4. Water pump seal: Drips at the belt end, on the driver's side. *(any car)*
5. Heater hoses: Drips low behind the engine, in the middle. *(any car)*
6. Thermostat housing seals: Crust at the gearbox end of the engine head. *(any car)*
7. Radiator cap seals: Crust round the cap, nothing below. *(any car)*
8. Coolant reserve tank: Wet only below the reserve tank. *(any car)*
9. Heater matrix, plastic tanks and pipe seals: Wet carpet and a sweet smell inside. *(any car)*

Coolant is dyed, often blue in a Honda, and feels slimy. Any colour is possible if it has been changed. No source for this car supports an order.
Order: judged.

**Oil leak** (`oilLeak`) · also: oil on the drive, oil spots under the car, oil under the engine, engine oil dripping, burning oil smell

**If the oil light comes on with the engine running, stop and switch off at once.**

First: Check the oil level first. Then put clean card under the car overnight and see where the drop lands.

1. Valve cover gasket and washers: Oil at the top edge of the engine, and a burnt smell when hot. *(any car)*
2. Oil pan seal, drain washer and small O-ring: A drop below the drain plug or along the edge of the oil pan, often after an oil change. *(known on this car: cj18368)*
3. Dipstick tube O-ring / Oil filler cap seal / O-rings on the cam and crank sensors: A single streak that starts at the dipstick tube, the cap or a sensor. *(any car)*
4. Crankshaft seal, belt end, and timing case sealant: Behind the bottom pulley, driver's side. *(any car)*
5. Crankshaft seal, gearbox end / Gearbox input shaft seal: Where the engine meets the gearbox; the clutch may slip. *(any car)*
6. Driveshaft oil seals in the gearbox: By a driveshaft, with a sharper smell: that is gearbox oil. *(any car)*

Order: judged.

**Gearbox oil leak** (`gearboxOil`) · also: oil behind the front wheel, oil by the driveshaft

First: Wipe the area dry and look again after a day.

1. Driveshaft oil seals in the gearbox: Wet round the shaft where it enters the gearbox. *(any car)*
2. Gear selector shaft seal and dust seal: Oil film on top, below the gear cables. *(any car)*
3. Gearbox breather tube: Mist only near the breather tube. *(any car)*
4. Driveshaft boots: It is grease, thick and dark, thrown in a ring round the inside of the wheel. *(any car)*

Order: judged.

**Washer fluid leaking** (`washerLeak`) · also: screenwash leak, washer bottle empty, blue water under the front bumper, puddle behind the front bumper

First: Fill the bottle and watch the ground by the driver's side front wheel.

1. Washer pump grommets and bottle seals: It drips within minutes of filling, behind the bumper on the driver's side. *(any car)*
2. Washer hoses and joints: It drips only while you use the washers. *(any car)*

Order: judged.

**Brake fluid leak** (`brakeFluidLeak`) · also: brake fluid low, clear oily liquid by the wheel, fluid behind the wheel

**Do not drive. If you are driving, stop as soon as it is safe and have the car towed.**

First: Look at the level in the brake fluid reservoir. Do not drive to test it.

1. Brake hoses: Wet hose or inner side of a wheel. *(any car)*
2. Plastic coat and clips on the rear brake pipes: Wet along the underside near the rear axle. *(known on this car: cj12121, cj18345)*
3. Front caliper: piston boot and slider boots / Rear caliper: piston boot and slider boots: Wet round a caliper piston. *(any car)*
4. Brake master cylinder seals: Wet or lifted paint below the reservoir. *(any car)*

Fresh brake fluid is almost clear, thin and oily; old fluid is brown.
Order: judged.

### Smells, heat and air

**Petrol smell** (`fuelSmell`) · also: smell of petrol, fuel smell, smells of fuel inside, petrol leak, petrol dripping

**Do not start the engine or drive. Keep flames, cigarettes and sparks away, move away from the car and call a breakdown service or a garage.**

First: Do not look for the leak with the engine running.

1. Fuel cap seal: Only by the rear wing and only just after filling up. *(any car)*
2. Fuel feed, filler and breather hoses: After filling up, or at any time under the car; there may be a damp stain. *(any car)*
3. Injector O-rings and rail seals: Under the bonnet. *(any car)*
4. Fuel pump seal on top of the tank: Inside the car, mostly with a full tank. *(any car)*
5. Purge hoses: Faint, under the bonnet, with an engine light. *(any car)*

Order: judged.

**Overheating** (`overheat`) · also: temperature light on, red temperature light, steam from the bonnet, engine running hot

**Stop as soon as it is safe and switch the engine off. Do not open the bonnet while there is steam, and never open the radiator cap while it is hot.**

First: When it is fully cold, check the coolant level.

1. Radiator hoses, top and bottom / Radiator side tanks: A sudden big leak at the front. *(any car)*
2. Accessory belt: The battery light came on as well: the belt has gone. *(any car)*
3. Radiator cap seals: Boils over into the tank, with no leak to be seen. *(any car)*
4. Water pump seal: Leak or rumble at the belt end. *(any car)*
5. Small coolant hoses round the throttle and EGR valve / Heater hoses: A slow loss over weeks came first. *(any car)*

A thermostat stuck shut, a failed fan or low coolant after repairs do the same.
Order: judged.

**Sweet smell** (`sweetSmell`) · also: smell of antifreeze, sweet smell from the heater, greasy film on the windscreen

First: Check the coolant level with the engine cold.

1. Heater matrix, plastic tanks and pipe seals: Inside, with the heater on, and a greasy windscreen. *(any car)*
2. Radiator hoses, top and bottom / Heater hoses / Small coolant hoses round the throttle and EGR valve: Under the bonnet after a drive. *(any car)*
3. Radiator side tanks: At the front, through the grille. *(any car)*

Order: judged.

**Burning smell** (`burnSmell`) · also: burning rubber smell, smell of burning oil, hot smell from a wheel, burning plastic smell

**Smoke or a burning smell you cannot place: stop, switch off, get out and move away. If something burns, call 999 and leave the bonnet shut.**

First: Work out where it is strongest: under the bonnet, at a wheel or inside.

1. Rear caliper: piston boot and slider boots / Front caliper: piston boot and slider boots: At one wheel, which is much hotter than the others. *(known on this car: cj5246, cj12753)*
2. Valve cover gasket and washers: Burnt oil under the bonnet. *(any car)*
3. Accessory belt: Burnt rubber with a squeal at the front. *(any car)*
4. Driver's window switch and its water guard: Burnt plastic at the driver's door. *(known on this car: windowRecall, haynes)*
5. Engine loom sleeves, clips and plug catches: Burnt plastic under the bonnet, or a blown fuse. *(any car)*

Order: judged.

**Exhaust smell inside** (`fumes`) · also: exhaust fumes in the car, car smells of exhaust, blowing exhaust, loud exhaust

**Exhaust gas is poisonous. Open the windows, stop, and do not drive the car until it has been checked.**

First: Open the windows and stop.

1. Exhaust joint gaskets: Puffing or ticking noise, loudest cold. *(any car)*
2. Tailgate seal: Stronger with a window open or at low speed, and the exhaust is quiet. *(any car)*
3. Rubber grommets in the bulkhead / Bonnet seals and stops / Steering column boot at the bulkhead: Engine smells through the vents or at the pedals. *(any car)*
4. Exhaust hangers: The pipe hangs and a joint has opened. *(any car)*

Order: judged.

**Musty smell** (`musty`) · also: car smells damp, mouldy smell, smell from the vents

First: Lift the front mats and the boot floor and feel for wet.

1. Pollen filter and its lid: Strongest from the vents with the fan on. *(known on this car: cj3046)*
2. Sealer in the roof gutter and rear seams / Sealer at the tailgate strut brackets / Rear lamp gaskets: Strongest in the boot. *(known on this car: cj245)*
3. Air conditioning drain hose: After using the air conditioning. *(any car)*
4. Plastic sheets inside the doors / Scuttle cover, its clips and drains: Wet carpet by a door or in the front. *(known on this car: cj3271)*

Order: judged.

**Windows misting up** (`misting`) · also: windscreen steams up, condensation inside, windows fog up, cannot demist

First: Set the air to fresh, not recirculated, and look in the spare wheel well for water.

1. Pollen filter and its lid: Weak airflow, and the filter is black or damp. *(known on this car: cj3046, cj6800)*
2. Sealer in the roof gutter and rear seams / Sealer at the tailgate strut brackets / Rear lamp gaskets: There is water in the spare wheel well. *(known on this car: cj6800, cj245)*
3. Plastic sheets inside the doors / Scuttle cover, its clips and drains: Wet carpets. *(known on this car: cj3271)*
4. Heater matrix, plastic tanks and pipe seals: A greasy film that comes straight back. *(any car)*
5. Heater control cables and knobs / Foam on the heater flaps and ducts: The air does not go to the windscreen. *(any car)*
6. Cabin air outlet flaps: Mists with a dry car and a good filter. *(any car)*

Owners of this generation confirm the first two; the rest is general.
Order: supported by a source.

**Heater blows cold** (`heaterCold`) · also: no heat, heater not working, air from the wrong vents, bits coming out of the vents

**If the coolant is low or the temperature light is on, do not drive on.**

First: Check the coolant level with the engine cold.

1. Heater control cables and knobs: A knob turns without effect or stops halfway. *(any car)*
2. Radiator hoses, top and bottom / Heater hoses / Small coolant hoses round the throttle and EGR valve: The coolant is low. *(any car)*
3. Foam on the heater flaps and ducts: Black crumbs, or air from the wrong place. *(any car)*
4. Pollen filter and its lid: Warm but hardly any air. *(any car)*

Order: judged.

**Air conditioning not cold** (`acWeak`) · also: aircon stopped working, aircon weak

First: Run it for ten minutes and compare the vents.

1. Air conditioning hoses, pipes and O-rings: Got weaker over months, oily patch at a joint. *(known on this car: cj17609)*
2. Pollen filter and its lid: Cold but hardly any air. *(any car)*

A stone-damaged condenser at the front is also a known fault of this car.
Order: judged.

### Noises

**Knock over bumps** (`knockBumps`) · also: knocking from the front, clunk over bumps, rattle over speed bumps, clonk over potholes, suspension noise, front end rattle

**If the steering also feels loose or the car pulls, stop driving and have it checked.**

First: Rock the parked car from side to side and listen at each wheel, then note whether the noise is light and quick or dull and heavy.

1. Anti-roll bar links: Light and quick, even on small bumps, and you can sometimes hear it when rocking the car. *(known on this car: cj2287, cj12121, cj18319)*
2. Exhaust hangers: From the middle or back of the floor; the exhaust can be pushed against something by hand, cold. *(known on this car: cj2287)*
3. Strut top mounts: A dull thud on bigger bumps, often with a creak when parking. *(known on this car: cj18368, cj18345)*
4. Lower arm bushes: Dull, and also felt when braking. *(known on this car: cj6411)*
5. Anti-roll bar bushes: A dull squeak or knock low in the middle. *(any car)*
6. Lower ball joint boot / Track rod end boots: A clunk with loose or vague steering. Stop and have it checked. *(any car)*
7. Rear damper bushes and top rubbers / Rear spring rubbers: From the back. *(any car)*
8. Bonnet stay bush and clip: A light rattle under the bonnet. *(known on this car: cj17532)*

Owners name the drop links first. The rest of the order is judged. Garages passed at least one of these cars before the owner found the link.
Order: supported by a source.

**Knock from the back** (`knockRear`) · also: rear suspension noise, clunk from the rear, creak from the back, squeak from the rear

First: Empty the boot first, then press on the tailgate and rear seats while someone drives.

1. Tailgate rubber stops / Rear seat: foot dampers, bushes and lock covers: Stops when you press on the tailgate or the seat back. *(known on this car: cj16072)*
2. Parcel shelf pegs: Stops with the shelf out. *(any car)*
3. Rear damper bushes and top rubbers: Light knock on small bumps. *(any car)*
4. Rear axle beam bushes: A creak or thud at low speed. *(known on this car: cj18493)*
5. Rear spring rubbers: Creaks with load. *(any car)*
6. Exhaust hangers: The tail pipe hangs crooked. *(any car)*
7. Rear caliper: piston boot and slider boots: It stops while you gently press the brake. *(known on this car: cj18468)*

Order: judged.

**Squeal on start** (`beltSqueal`) · also: squealing belt, screech when starting, squeal in the morning, squeal when turning the wheel, chirping noise from the engine

**If the battery and temperature lights come on, stop: the belt also turns the water pump.**

First: Note whether it stops within a minute, and whether it returns with lights, heater and air conditioning on.

1. Accessory belt: Loud, on a cold or damp start or with everything switched on. *(any car)*
2. Belt idler pulley: A steady chirp or rumble that stays with a warm engine. *(any car)*
3. Rubber ring in the crankshaft pulley: A chirp with a pulley that wobbles. *(any car)*
4. Crankshaft seal, belt end, and timing case sealant: The belt is wet with oil. *(any car)*

Order: judged.

**Brakes squeal** (`brakeSqueal`) · also: squeaky brakes, screeching brakes, grinding brakes, scraping noise from the wheel

**Grinding, a soft pedal or a smoking wheel: do not drive.**

First: After a gentle drive, compare the heat near each wheel without touching.

1. Rear caliper: piston boot and slider boots: One rear wheel hotter, scraping, weak handbrake. *(known on this car: cj18413, cj5246, cj18677)*
2. Front caliper: piston boot and slider boots: One front wheel hotter, a pull to one side. *(known on this car: cj12753)*

Worn pads make the same noise and are not covered here.
Order: judged.

**Clonk when pulling away** (`clonkPull`) · also: jolt when changing gear, clunk when I let the clutch out, thud when lifting off, bang when engine starts

First: Note exactly when it comes: starting, pulling away, lifting off or changing gear. A garage can watch the engine move while the clutch takes up.

1. Rear engine mount: The engine rocks back and forth a lot. *(any car)*
2. Gearbox mount, passenger's side / Front lower mount (stopper): The noise comes from the passenger's side, below the battery. *(known on this car: cj18345)*
3. Driveshaft boots: It is more of a click, and there is grease by a wheel. *(any car)*
4. Exhaust hangers: A metallic knock under the floor. *(any car)*

Order: judged.

**Clicking when turning** (`clickTurn`) · also: clicking noise on full lock, ticking when pulling away round a corner, grinding when turning

**If it knocks heavily or shudders, stop driving.**

First: Look at the boots behind both front wheels.

1. Driveshaft boots: Faster as the car goes faster, loudest when pulling away with the steering turned; grease round the inside of the wheel. *(any car)*
2. Front arch liners and their clips: A rubbing noise, only at full lock. *(any car)*

Order: judged.

**Creaking when turning the steering** (`creakSteer`) · also: steering creaks, twang when parking, groaning when turning the wheel

First: Have someone turn the steering on the spot while you listen at the top of each front strut.

1. Strut top bearings / Strut top mounts: Creak or twang from the top of a front spring. *(known on this car: cj17796, cj10010)*
2. Lower ball joint boot: A creak low down, at the bottom of the hub. *(any car)*
3. Steering rack boots: A squeak or rub deep behind the wheel. *(any car)*

Order: judged.

**Humming noise** (`humSpeed`) · also: droning noise, hum that gets louder with speed, wheel bearing noise, road noise getting louder

First: On a quiet road, steer gently from side to side and listen for a change.

1. Rear hub caps and wheel bearing seals: It changes when you steer. *(known on this car: cj304, cj17348)*
2. Tyres: It depends on the road surface, and the treads are cracked or worn in steps. *(any car)*
3. Covers under the floor / Undertray and its clips: More a drumming or flapping than a hum. *(any car)*

A whine that changes with the gears comes from the gearbox bearings, not from an ageing rubber part.
Order: judged.

**Wind noise** (`windNoise`) · also: whistling at speed, whistle from the door, whistling from the windscreen, draught from the door

First: Drive with strips of masking tape over one gap at a time until it stops.

1. Door opening seals: It changes when you push the door outwards. *(any car)*
2. Black roof gutter strips: From the roof edge; one strip end stands up. *(any car)*
3. Windscreen edge trim and bond: From the windscreen edge. *(any car)*
4. Window strips along the doors: From the foot of the side glass. *(any car)*
5. Door mirror gears, covers and glass clips: It changes with the mirror folded in. *(any car)*

Order: judged.

**Whistling from the engine** (`whistleEngine`) · also: hissing under the bonnet, hiss when accelerating, whistle when pulling

**If the brake pedal is hard as well, do not drive.**

First: Listen with the bonnet open and the engine idling. Keep clear of the belt and fans.

1. Rubber joint between air cleaner and throttle: A hiss that grows when you accelerate. *(any car)*
2. Breather hoses and PCV grommet / Intake manifold and throttle seals: A steady hiss at idle, with an uneven idle. *(any car)*
3. Brake servo vacuum hose: A hiss that changes when you press the brake. *(any car)*

Order: judged.

**Rattle at idle** (`rattleIdle`) · also: buzzing at tickover, rattle from the engine bay, vibrating plastic noise

First: With the engine idling, press on one plastic part at a time. Keep clear of the belt, fans and hot parts.

1. Air cleaner mounting rubbers and clips: Stops when you press on the air cleaner. *(known on this car: cj17532)*
2. Engine cover mounting rubbers: Stops when you press on the plastic cover. *(any car)*
3. Bonnet stay bush and clip: Stops when you hold the bonnet rod. *(known on this car: cj17532)*
4. Radiator and condenser mounting rubbers: Only while the fans run. *(any car)*
5. Air intake duct: At the front panel, where the air duct starts. *(any car)*
6. Clips on the fuel and brake lines under the floor: A buzz under the floor. *(any car)*
7. Exhaust hangers: From below, at certain revs. *(any car)*

A thin metal rattle that stops with a touch of throttle is often a rusty heat shield.
Order: judged.

**Flapping noise** (`flapUnder`) · also: scraping noise under the car, something dragging, plastic hanging down, noise under the car at speed

**If anything drags on the road, do not drive on until it is secured.**

First: Stop somewhere safe and look under the front edge and into the front arches.

1. Undertray and its clips: Hangs below the front bumper. *(any car)*
2. Front arch liners and their clips: Rubs on a front tyre. *(any car)*
3. Covers under the floor: Hangs below the middle of the car. *(any car)*
4. Shield between radiator and engine: Flaps behind the radiator. *(known on this car: cj18179)*
5. Exhaust hangers: The exhaust hangs low. *(any car)*

Order: judged.

**Rattle from the dashboard** (`trimRattle`) · also: creaking dash, buzz from the door, squeaky trim, rattling interior, plastic rattle inside

First: Have a passenger press on one panel at a time.

1. Door trim clips: Stops when you press on the door trim. *(any car)*
2. Dash panel clips and vents / Glovebox stays and rubber stops: Stops when you press on the dash or hold the glovebox lid. *(any car)*
3. Pillar and boot trim clips / Seat belts: webbing and stalks: From a pillar. *(any car)*
4. Console, cup holders and lids: Stops when you hold the console. *(any car)*
5. Parcel shelf pegs / Rear seat: foot dampers, bushes and lock covers: From the back. *(known on this car: cj16072)*

Order: judged.

**Squeaky clutch pedal** (`squeakClutch`) · also: clutch pedal squeaks, creaking pedal

First: Press the pedal slowly with the engine off and listen at the top.

1. Clutch master cylinder seals: From inside the cylinder behind the pedal. *(known on this car: cj9264)*
2. Pedal pivot bushes: From the pedal's pivot. *(any car)*
3. Release fork boot: From the gearbox, outside. *(any car)*

Order: supported by a source.

**Wipers judder** (`wiperNoise`) · also: squeaky wipers, wipers clunk, wipers streak, smeary windscreen

First: Clean the glass and the blades with a damp cloth first.

1. Wiper blades: Streaks, judder or squeak. *(any car)*
2. Wiper linkage: plastic sockets and mounting rubbers: A clunk at the end of each sweep, and slack arms. *(any car)*
3. Rear wiper: blade, arm cover and spindle seal: The rear one only. *(known on this car: cj17883)*

Order: judged.

**Clicking from the wing mirror** (`mirrorClick`) · also: mirror whirring, mirror motor noise

First: Turn the ignition on and listen at each door mirror.

1. Door mirror gears, covers and glass clips: Endless clicking or whirring from one mirror. *(known on this car: cj16853)*

Order: judged.

### Feel and driving

**Stiff steering** (`stiffSteer`) · also: heavy steering, steering does not return to centre, notchy steering, sticky steering, steering wheel sticks

**If it binds, sticks or knocks, do not drive on. If only the help is gone, the steering still works but is heavy: have it checked before you drive on.**

First: Check the tyre pressures. This car has electric help and no steering fluid, so see whether the steering light on the dash is on.

1. Strut top bearings: Creaks and does not come back to the middle by itself. *(known on this car: cj10010)*
2. Accessory belt: Comes and goes at parking speed, with dim lights: too little electric power, from the belt, the alternator or an old battery. *(any car)*
3. Lower ball joint boot / Track rod end boots: Heavy at all speeds, and a torn boot at a joint. *(any car)*
4. Steering rack boots: Rough or notchy, with a split boot. *(any car)*

Owners also report a notchy feel on long motorway drives that belongs to the rack or its electric help, not to a rubber part.
Order: judged.

**Car wanders** (`vagueSteer`) · also: loose steering, play in the steering, car pulls to one side, uneven tyre wear, front tyres wearing on the edge

**Loose steering, or a hard pull when braking: stop driving and have the car checked.**

First: Check tyre pressures and wear on all four first.

1. Lower arm bushes: Wanders or shifts when braking. *(known on this car: cj6411)*
2. Track rod end boots / Lower ball joint boot: Free play or a knock at the wheel. *(any car)*
3. Front caliper: piston boot and slider boots: Pulls when braking, or one wheel gets hot. *(known on this car: cj12753)*
4. Brake hoses: Pulls only when braking. *(any car)*
5. Strut top mounts: A thud from one strut top as well. *(any car)*
6. Rear axle beam bushes: The back feels loose in bends. *(any car)*

Order: judged.

**Vibration at idle** (`vibIdle`) · also: car shakes when stopped, steering wheel shakes at traffic lights, engine vibration

First: Raise the revs slightly while standing. If it smooths out, think of the mounts.

1. Engine mount, driver's side: The whole car shakes, and it eases with more revs. *(any car)*
2. Rear engine mount / Gearbox mount, passenger's side: It shakes more in gear or when pulling. *(any car)*
3. Ignition coils: rubber feet and plastic bodies: The engine itself runs unevenly or the engine light is on. *(any car)*
4. Breather hoses and PCV grommet / Intake manifold and throttle seals: Uneven idle with a hiss. *(any car)*
5. Rubber ring in the crankshaft pulley: The bottom pulley wobbles. *(any car)*

Order: judged.

**Vibration at speed** (`vibSpeed`) · also: steering wheel wobble on the motorway, shaking at 60

**A bulging tyre or a wheel that feels loose: stop driving.**

First: Note whether it comes with speed, with braking or with pulling.

1. Tyres: Comes at a certain speed; look for bulges and flat spots. *(any car)*
2. Driveshaft boots: Mostly when pulling, with grease by a wheel. *(any car)*
3. Front caliper: piston boot and slider boots: A hot wheel afterwards. *(known on this car: cj12753)*
4. Lower arm bushes: Mostly when braking. *(any car)*

Order: judged.

**Hard to get into gear** (`hardGear`) · also: hard gear change, gears crunch, reverse grates, gear lever loose, cannot find gears, gear stick sloppy

**If the clutch pedal stays on the floor, do not set off.**

First: Try the gears with the engine off. If they go in easily then, but not with it running, the clutch is not letting go fully.

1. Clutch slave cylinder: boot and seals: Easy with the engine off, hard with it running; clutch fluid low. *(any car)*
2. Clutch hose and reservoir hose / Clutch master cylinder seals: The same, with a soft pedal or wet at the pedal end. *(any car)*
3. Gear cable ends and bushes: Hard or sloppy even with the engine off. *(any car)*
4. Gearbox mount, passenger's side: A clonk with each change. *(any car)*

Order: judged.

**Soft clutch pedal** (`softClutch`) · also: clutch pedal sinks, clutch pedal stays down, clutch pedal on the floor

**Do not set off: you may not be able to change gear.**

First: Look at the clutch fluid level under the bonnet.

1. Clutch slave cylinder: boot and seals: Wet round the slave cylinder on the gearbox. *(any car)*
2. Clutch master cylinder seals: Wet at the top of the pedal, inside the car. *(any car)*
3. Clutch hose and reservoir hose / Clutch line damper: Wet along the hose or at the damper in the line. *(any car)*

Order: judged.

**Soft brake pedal** (`softBrake`) · also: spongy brakes, brake pedal sinks, brake pedal goes to the floor, hard brake pedal, brakes need more force

**Do not drive. If you are driving, stop as soon as it is safe and have the car towed.**

First: Do not test it on the road. Look at the brake fluid level.

1. Brake hoses: Spongy: a hose swells or leaks. *(any car)*
2. Brake master cylinder seals: Sinks slowly while you hold it. *(any car)*
3. Brake servo vacuum hose: Rock hard and needs great force. *(any car)*
4. Plastic coat and clips on the rear brake pipes: Sudden loss of fluid: a rusty pipe has burst. *(known on this car: cj12121)*

Order: judged.

**Handbrake not holding** (`handbrakeWeak`) · also: weak handbrake, car rolls on a hill, handbrake lever comes up high, handbrake stuck on, rear brakes binding, hot rear wheel

**Do not rely on it. If a wheel smells of burning, stop and let it cool.**

First: Park on level ground in gear until it is repaired.

1. Rear caliper: piston boot and slider boots: One rear wheel gets hot or the lever arm on the caliper sticks. *(known on this car: cj5246, cj18677, cj18413)*
2. Handbrake cables: sleeves, boots and guides: The lever comes up far, or the brake stays on after release. *(known on this car: cj65)*
3. Handbrake cover and lever button: The button does not spring back. *(any car)*

Order: judged.

**Misfire** (`misfire`) · also: engine jerks, jerking when accelerating, rough idle, hunting idle, engine light on, running rough

**If the engine light flashes, ease off and stop somewhere safe.**

First: Note whether the engine light is on or flashing, and whether it is worse when damp.

1. Ignition coils: rubber feet and plastic bodies: Jerks when pulling, worse in the wet; a coil looks bulged or cracked. *(known on this car: cj18219)*
2. Seals round the spark plug wells: Oil on the foot of a coil. *(any car)*
3. Rubber joint between air cleaner and throttle / Breather hoses and PCV grommet / Intake manifold and throttle seals: Uneven idle with a hiss, better when pulling. *(any car)*
4. Engine loom sleeves, clips and plug catches: Comes and goes when a plug or wire is moved. *(any car)*
5. Purge hoses: Uneven idle with a faint petrol smell. *(any car)*

On this engine the EGR valve, the spark plugs and the crank sensor are well-known causes too. They are not ageing rubber, so check them as well.
Order: judged.

**Bouncy ride** (`bouncy`) · also: car bounces, floaty on bumps, bangs on potholes

First: Press down hard on each corner once and let go. It should rise and stop.

1. Damper oil seals, front and rear: Keeps bouncing, or the damper is oily. *(any car)*
2. Front bump stops and dust covers: A hard bang only on deep holes. *(any car)*
3. Strut top mounts: A thud from the strut top. *(any car)*

Order: judged.

**MOT advisory** (`motAdvisory`) · also: MOT failure, MOT advisory suspension arm bush, bush worn but not resulting in excessive movement, dust cover deteriorated, brake pipe corroded advisory, tyre perished advisory, gaiter split advisory

**A "dangerous" mark means the car must not be driven until it is repaired.**

First: Read the exact words on the sheet. "Not excessive" or "deteriorated" means watch it; "major" means it failed; "dangerous" means do not drive.

1. Lower arm bushes: "Suspension arm pin or bush worn" or "rubber bush deteriorated". *(known on this car: cj6411)*
2. Strut top mounts: "Macpherson strut pin or bush worn", upper mount. *(known on this car: cj18368, cj18345, cj8166)*
3. Plastic coat and clips on the rear brake pipes: "Brake pipe corroded". *(known on this car: cj18345, cj12121)*
4. Tyres: "Slightly damaged, cracking or perishing". *(known on this car: cj18345)*
5. Rear axle beam bushes: Rear bushes with small cracks. *(known on this car: cj18493)*
6. Front lower mount (stopper): "Lower gearbox mounting defective". *(known on this car: cj18345)*
7. Oil pan seal, drain washer and small O-ring / Valve cover gasket and washers: "Oil leak, but not excessive". *(known on this car: cj18368)*
8. Headlamp lenses: "Product on the lens". *(known on this car: cj18345)*
9. Lower ball joint boot / Track rod end boots / Steering rack boots / Driveshaft boots: "Dust cover" or "gaiter" damaged or deteriorated. *(any car)*
10. Brake hoses: "Hose" chafed, twisted or deteriorated. *(any car)*
11. Wiper blades: "Wiper blade defective". *(any car)*

These are advisories owners posted for this generation; a handful of cars, so not a count of how common each one is. For 2008 cars brakes and suspension make up a growing share of failures with age (passyourmot.co.uk, 2008 Jazz).
Order: judged.

### Lights and electrics

**Water in the headlight** (`mistLamp`) · also: misted headlight, condensation in rear light, damp lamp, water in the rear lamp

First: A light mist that clears after a drive is normal on many lamps. Drops or a pool are not.

1. Headlamp seals and the rubber cover behind the bulb: Headlamp, often after a bulb change. *(any car)*
2. Rear lamp gaskets: Rear lamp; the boot may be wet too. *(known on this car: cj245)*
3. Number plate lamp seals and lenses / High brake lamp seal: Number plate or high brake lamp. *(any car)*

Order: judged.

**Dim headlights** (`dimHead`) · also: yellow headlights, cloudy headlights, headlights pointing down, poor light at night

First: Clean both lenses, then shine them on a wall.

1. Headlamp lenses: The lens looks yellow or milky by day. *(known on this car: cj18345)*
2. Headlamp adjuster clips: One beam points low or shakes. *(any car)*
3. Headlamp seals and the rubber cover behind the bulb: The reflector behind the lens looks dull. *(any car)*

Order: judged.

**Rear wiper not working** (`rearElec`) · also: boot light not working, number plate light not working, high brake light out, heated rear window not working, central locking fault, one window not working

First: Move the tailgate or the door slowly while someone watches whether it comes back.

1. Rubber boot and wires at the tailgate hinge: Things in the tailgate come and go as it moves. *(any car)*
2. Rubber boots and wires at the door hinges: Things in one door come and go as it moves. *(any car)*
3. Number plate lamp seals and lenses / Bulb holders and plugs in the rear lamps: One lamp only, with green or white crust. *(any car)*
4. Driver's window switch and its water guard: Only from the driver's switches. *(known on this car: windowRecall)*

Order: judged.

**Brake lights stay on** (`brakeLightsOn`) · also: battery flat overnight, brake lights stuck on, plastic bits in the footwell

**Do not drive with brake lights stuck on or off.**

First: Look at the brake lights with nobody on the pedal, using a wall or a phone camera.

1. Small stop pads on the brake and clutch pedals: Crumbs of plastic below the pedals, and the lights go off when you pull the brake pedal up by hand. *(any car)*

Order: judged.

**ABS light on** (`absLight`) · also: ABS warning light

**If the red brake light is on as well, do not drive.**

First: See whether the red brake light is on too.

1. ABS sensor leads and rubber grommets: Only the ABS light, often after rain or bumps. *(any car)*

Order: judged.

**Boot will not open** (`bootStuck`) · also: tailgate stuck, boot handle not working, boot will not stay up, tailgate falls down

First: Listen for the click of the lock when you press the key fob.

1. Tailgate handle and its cable: The lock clicks but the handle does not spring back. *(known on this car: cj1849)*
2. Rubber boot and wires at the tailgate hinge: No click at all from the tailgate. *(any car)*
3. Tailgate gas struts: It opens but sinks. *(any car)*

Order: judged.

**Door will not open** (`doorStuck`) · also: door handle broken, door handle loose, door lock not working, window dropped into the door, window slow or crooked

First: Try the inside handle, the outside handle and the key, one after the other.

1. Outside door handles and their pads: The outside handle is limp and the inside one works. *(any car)*
2. Clips on the door lock rods: A handle or knob moves with no effect. *(any car)*
3. Window regulator clips and glides: The window is crooked, slow or has dropped. *(any car)*
4. Rubber boots and wires at the door hinges: It works only with the door at a certain angle. *(any car)*

Haynes and owners also report the locks themselves seizing on this generation.
Order: judged.

**Washers not working** (`washersDead`) · also: no screenwash, washer jet blocked, rear washer not working, weak washer jet

First: Work the washer and listen for the pump at the front, on the driver's side.

1. Washer jets: The pump hums, but a jet is weak or dry. *(known on this car: cj9309)*
2. Washer hoses and joints: The pump hums and fluid drips somewhere else. *(any car)*
3. Washer pump grommets and bottle seals: No sound: the pump, its plug or its fuse. *(known on this car: cj8157, cj2928)*

Order: judged.

**Loose bumper** (`looseBits`) · also: bumper hanging off, loose grille, sun visor drops, roof lining sagging, torn gear gaiter, broken trim clip, peeling black tape on the door, sticky steering wheel, fuel flap will not open, bonnet will not open, broken seat knob

**If a bumper or panel drags on the road, stop and secure it first.**

First: Name the piece and open its entry: these are plain plastic breaks, not signs of another fault.

1. Bumper clips and side brackets / Grille and front bumper clips: A bumper edge or the grille stands away. *(known on this car: cj17583)*
2. Sun visor pivots and clips / Roof lining cloth: Something hangs down at the roof. *(any car)*
3. Bonnet cable and lever / Bonnet insulation pad and clips: The bonnet lever is stiff, or the mat under the bonnet sags. *(any car)*
4. Fuel flap spring and grommet: The fuel flap. *(any car)*
5. Gear lever gaiter / Inside door grips and covers / Seat knobs, covers and foam / Steering wheel covering: Worn or broken trim you touch. *(any car)*
6. Black film on the door frames: Bubbled film on the door frames. *(any car)*
7. Brake and clutch pedal rubbers / Bleed screw caps / Battery cover, terminal cap and vent plug: Small rubber or plastic caps that go missing. *(any car)*

Order: judged.

## Parts

### Radiator hoses, top and bottom (`radHoses`)
- **big coolant hoses** · card `radiator` · Between the engine and the radiator, one high and one low. · Rubber
- **Safety:** Let the engine cool completely first. Never open the radiator cap or a hose while it is hot: it can scald. If the temperature light comes on, stop as soon as it is safe and switch off.
- Age: It goes hard or spongy, cracks near the clips and can swell. The spring clips lose their grip.
- You notice: Level in the reserve tank keeps falling, a sweet smell, a coloured crust or drip near the hose ends, and in the end overheating.
- Look: With the engine cold, squeeze each hose: it should feel firm and springy, not crunchy or soft. Look for cracks, bulges and dried coolant at both ends.
- If ignored: A burst hose empties the cooling system in minutes, and driving on can ruin the engine.
- Soon · home job: if you have done this kind of work before
- Honda: 19501PWAJ00 (upper hose), 19502PWAJ00 (lower hose), 19511PA6003 (hose clip)
- Ages on any car · ukp, mot8
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Heater hoses (`heaterHoses`)
- **heater pipes at the back of the engine** · card `hvHoses` · Rubber
- **Safety:** Let the engine cool completely first. Never open the radiator cap or a hose while it is hot: it can scald. If the temperature light comes on, stop as soon as it is safe and switch off.
- Age: It hardens and cracks, most of all at the clips by the bulkhead.
- You notice: Coolant drips low behind the engine, steam or a sweet smell from the back of the bay, or a heater that blows cold.
- Look: Engine cold. With a torch, look down behind the engine at the two hoses and their clips for wet or crusted patches.
- If ignored: Coolant is lost and the engine can overheat.
- Soon · home job: if you have done this kind of work before
- Honda: 79721SAA900 (hose to the heater), 79725SAA000 (hose from the heater)
- Ages on any car · ukp
- Level: certain: place, numbers; likely: material; general: ages, notice, look, ignored, urgency, home

### Small coolant hoses round the throttle and EGR valve (`smallCoolantHoses`)
- **thin coolant hoses** · card `throttle` · Round the throttle body and the EGR valve. · Rubber
- **Safety:** Let the engine cool completely first. Never open the radiator cap or a hose while it is hot: it can scald. If the temperature light comes on, stop as soon as it is safe and switch off.
- Age: Thin hoses harden and split at the ends before the big ones show it.
- You notice: A slow loss of coolant with no puddle: it dries on the hot engine and leaves a pale or coloured crust and a sweet smell.
- Look: Engine cold. Follow the thin hoses at the throttle body and the EGR valve and look for crust at each clip.
- If ignored: The coolant level drops slowly, and a split can open suddenly.
- Soon · home job: if you have done this kind of work before
- Honda: 19506PWEG00 (throttle body hose, in), 19507PWEE00 (throttle body hose, out), 19526PWA000 (EGR hose), 19527PWA000 (breather heater hose), 19528PWAG00 (return hose)
- Ages on any car · ukp
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Coolant reserve tank (`coolantTankBody`)
- **expansion tank** · card `coolantTank` · Plastic
- **Safety:** Let the engine cool completely first. Never open the radiator cap or a hose while it is hot: it can scald. If the temperature light comes on, stop as soon as it is safe and switch off.
- Age: It yellows, turns brittle and can crack at its seam or neck. The marks get hard to read.
- You notice: A low level that comes back after topping up, or a wet trail below the tank.
- Look: Engine cold. Look at the level against the marks, then feel underneath for wet or crust.
- If ignored: You no longer see the true level, and air can be drawn back into the radiator.
- Soon · home job: yes
- Honda: 19101PWAJ00 (reserve tank), 19102PM5A00 (cap), 19103PWAJ00 (hose, 210 mm)
- Ages on any car · ukp
- Level: certain: place, numbers; likely: material; general: ages, notice, look, ignored, urgency, home

### Radiator side tanks (`radEndTanks`)
- **plastic ends of the radiator** · card `radiator` · Both side edges of the radiator. · Plastic tanks, crimped to a metal core with a rubber seal between
- **Safety:** Let the engine cool completely first. Never open the radiator cap or a hose while it is hot: it can scald. If the temperature light comes on, stop as soon as it is safe and switch off.
- Age: The plastic turns brittle and cracks, and the seal in the crimp shrinks.
- You notice: Dried coolant along the side seam, a drip at the front after a drive, or the fans running often.
- Look: Engine cold. Look down from above and through the grille along both side edges of the radiator for coloured streaks.
- If ignored: A crack can open under pressure and lose all the coolant.
- Soon · home job: if you have done this kind of work before
- Honda: 19010PWAE01 (radiator), 19012PD2004 (O-ring for the drain tap)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Radiator cap seals (`radCapSeal`)
- **radiator cap rubber** · card `radiatorCap` · Rubber on a sprung metal cap
- **Safety:** Let the engine cool completely first. Never open the radiator cap or a hose while it is hot: it can scald. If the temperature light comes on, stop as soon as it is safe and switch off.
- Age: The rubber takes a set and hardens, so the cap no longer holds pressure or draws coolant back.
- You notice: Coolant pushed into the reserve tank and not coming back, crust round the cap, or running hot on a long climb.
- Look: Only with a stone-cold engine: take the cap off and look for cracks or a deep groove in the rubber.
- If ignored: The coolant boils at a lower temperature and the engine can overheat.
- Soon · home job: yes
- Honda: 19045PWA004 (radiator cap), 19508PWAJ00 (hose at the filler neck)
- Ages on any car · ukp
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Thermostat housing seals (`thermostatSeals`)
- **thermostat seal** · card `thermostat` · At the gearbox end of the engine head. · Rubber seal
- **Safety:** Let the engine cool completely first. Never open the radiator cap or a hose while it is hot: it can scald. If the temperature light comes on, stop as soon as it is safe and switch off.
- Age: It flattens and hardens.
- You notice: A drip or crust at the gearbox end of the engine head.
- Look: Engine cold. Look below the battery and air cleaner side of the engine head for coloured crust.
- If ignored: Slow loss of coolant.
- Soon · home job: if you have done this kind of work before
- Ages on any car
- Level: likely: place; general: material, ages, notice, look, ignored, urgency, home

### Water pump seal (`waterPumpSeal`)
- **water pump leak** · card `waterPump` · Belt end of the engine, driver's side. · Shaft seal inside the pump, with a rubber ring to the engine
- **Safety:** Let the engine cool completely first. Never open the radiator cap or a hose while it is hot: it can scald. If the temperature light comes on, stop as soon as it is safe and switch off.
- Age: The shaft seal wears and lets coolant weep out.
- You notice: Coolant drips at the belt end of the engine, a sweet smell, or a rumble from the pump.
- Look: Engine off and cold. Look with a torch behind the pump pulley, at the driver's side end of the engine, for a trail.
- If ignored: The leak grows and the pump bearing can fail. The same belt turns it.
- Soon · home job: no, leave it to a garage
- Ages on any car · cj12121
- Level: likely: place; general: material, ages, notice, look, ignored, urgency, home

### Heater matrix, plastic tanks and pipe seals (`matrixSeals`)
- **heater matrix leak** · card `hvMatrix` · Behind the middle of the dash. · Aluminium core with plastic or crimped tanks
- **Safety:** Let the engine cool completely first. Never open the radiator cap or a hose while it is hot: it can scald. If the temperature light comes on, stop as soon as it is safe and switch off.
- Age: The joints and pipe seals weaken with age.
- You notice: Greasy film inside the windscreen, a sweet smell with the heater on, damp carpet high up under the middle of the dash, and a falling coolant level.
- Look: Feel the carpet high up beside the centre console, on both sides. Coolant feels slimy; rain does not.
- If ignored: Coolant loss and a misted windscreen you cannot clear.
- Soon · home job: no, leave it to a garage
- Honda: 79110SAAJ01 (heater matrix)
- Ages on any car · cj3046, ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Valve cover gasket and washers (`valveCoverGasket`)
- **rocker cover gasket** · card `valveCover` · Round the edge of the valve cover, on top of the engine. · Rubber
- Age: It hardens, flattens and no longer springs back.
- You notice: Oil sweating round the edge of the valve cover, and a burnt oil smell when it reaches the hot exhaust.
- Look: Engine cool. Wipe along the joint at the back of the cover with a white tissue and look for fresh oil.
- If ignored: The oil level falls slowly, and oil can drip on the exhaust.
- Soon · home job: if you have done this kind of work before
- Honda: 12030PWA000 (gasket set), 12341PWA000 (gasket), 90442P0A000 (bolt washer)
- Ages on any car · ukp
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Seals round the spark plug wells (`plugTubeSeals`)
- **plug tube seals** · card `coils` · Below each coil on the engine. · Rubber
- **Safety:** Engine off and key out first.
- Age: They harden and shrink away from the wells.
- You notice: A misfire, with oil on the foot of a coil when it is taken out.
- Look: Someone who is used to it can lift out one coil with the engine off and look for oil on its rubber foot.
- If ignored: Oil softens the coil's rubber and the misfire comes back.
- Soon · home job: if you have done this kind of work before
- Honda: 12030PWA000 (valve cover gasket set)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Ignition coils: rubber feet and plastic bodies (`coilBoots`)
- **coil packs** · card `coils` · Plastic body with a rubber foot
- **Safety:** If the engine light flashes, ease off and stop somewhere safe: the engine is misfiring.
- Age: The foot hardens and tracks, the body can crack or swell with heat, and the plug catches snap.
- You notice: Misfire, jerking when pulling, a flashing engine light, often worse in damp weather.
- Look: Engine off. Look at the top of all eight coils for a cracked, bulged or browned body.
- If ignored: Fuel that does not burn overheats the catalyst.
- Soon · home job: if you have done this kind of work before
- Honda: 30520PWAS01 (coil A), 30521PWAS01 (coil B)
- **Known on this car:** One owner found four of eight coils overheated and one body cracked from swelling; that car had run on ethanol fuel for years. · cj18219, ukp
- Level: certain: place, numbers; likely: material, notice; general: ages, look, ignored, urgency, home

### Oil filler cap seal (`oilCapSeal`)
- **oil cap rubber** · card `oilCap` · Inside the filler cap, on top of the engine. · Rubber ring
- Age: It goes flat and hard.
- You notice: Oil mist or drips round the filler cap.
- Look: Take the cap off with the engine off and look at the ring: it should stand proud and feel soft.
- If ignored: A dirty engine and a slow oil loss.
- When convenient · home job: yes
- Honda: 15613PC6000 (seal for the cap)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Dipstick tube O-ring (`dipstickOring`)
- **dipstick seal** · card `dipstick` · Where the dipstick tube enters the engine, at the front. · Rubber ring
- Age: It hardens where the tube enters the engine.
- You notice: Oil on the front of the engine below the orange handle.
- Look: Engine cool. Wipe the foot of the dipstick tube and look again after a drive.
- If ignored: A slow oil loss.
- When convenient · home job: if you have done this kind of work before
- Honda: 91302GE0000 (O-ring, 8.8 x 1.9 mm)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Oil pan seal, drain washer and small O-ring (`sumpSeal`)
- **sump gasket** · card `sump` · Round the oil pan and at its drain plug, under the engine. · Sealant or gasket, crushed metal washer and rubber ring
- **Safety:** Never go under a car held only by a jack. If the oil light comes on, stop and switch off at once.
- Age: The seal lets go in places, and a washer used again does not seal.
- You notice: Dark drips under the engine after standing.
- Look: Put clean card under the engine overnight. A drop right below the drain plug points to its washer.
- If ignored: The oil can run low, which wrecks the engine.
- Soon · home job: if you have done this kind of work before
- Honda: 11252PWA000 (oil pan gasket), 9410914000 (drain plug washer), 11203PWA003 (O-ring, 17.8 x 2.4 mm)
- **Known on this car:** One Jazz of this generation had an MOT advisory for a front oil leak; which seal it was is not said. · cj18368, ukp, mot8
- Level: certain: numbers; likely: place, notice; general: material, ages, look, ignored, urgency, home

### Crankshaft seal, belt end, and timing case sealant (`crankSealFront`)
- **front crank seal** · card `chainCase` · Behind the bottom pulley, driver's side. · Rubber lip seal and sealant
- Age: The lip hardens and wears.
- You notice: Oil thrown round behind the crankshaft pulley, a wet belt, or squealing.
- Look: Engine off. Look past the driver's side front wheel at the bottom pulley: dry dust is good, wet black dirt is not.
- If ignored: Oil on the belt makes it slip, and that belt also drives the water pump.
- Soon · home job: no, leave it to a garage
- Honda: 91212PWA003 (crankshaft seal, 40 x 55 x 7 mm)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Crankshaft seal, gearbox end (`crankSealRear`)
- **rear main seal** · card `block` · Between engine and gearbox, hidden. · Rubber lip seal
- Age: The lip hardens and wears.
- You notice: Oil dripping where the engine meets the gearbox. If it reaches the clutch, it slips or judders.
- Look: Look for a drip at the joint between engine and gearbox after a night on clean card.
- If ignored: A ruined clutch. The gearbox has to come off to reach it.
- Soon · home job: no, leave it to a garage
- Honda: 91214PWA003 (crankshaft seal, 80 x 98 x 10 mm)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### O-rings on the cam and crank sensors (`sensorOrings`)
- **sensor seals** · card `camSensor` · At the cam sensor and at the crank sensor. · Rubber rings
- Age: They harden and shrink.
- You notice: A small oil streak running down from a sensor.
- Look: Look for a clean-edged oil streak starting right at a sensor.
- If ignored: A messy engine; oil can creep into the plug.
- When convenient · home job: if you have done this kind of work before
- Honda: 91333PNA003 (O-ring, 15 x 1.9 mm)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Rubber joint between air cleaner and throttle (`intakeJoint`)
- **intake boot** · card `throttle` · Between the air cleaner and the throttle body. · Rubber
- Age: It cracks in the folds and under the clamps.
- You notice: A hiss or whistle when accelerating, hunting idle, or an engine light.
- Look: Engine off. Bend the joint gently and look into the folds for cracks.
- If ignored: Unfiltered air gets in and the engine runs badly.
- Soon · home job: yes
- Honda: 17228PWAJ10 (rubber joint), 17315REAZ01 (clamp)
- Ages on any car · ukp
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Breather hoses and PCV grommet (`breatherHoses`)
- **crankcase breather pipes** · **no card**, beside `intake` · Between the breather cover on the block, the PCV valve, the intake and the air cleaner. · Rubber hoses and a rubber grommet
- Age: Oil vapour and heat make them hard, and they split at the ends.
- You notice: A hiss at idle, rough or fast idle, whistling, or oil mist round a hose end.
- Look: Engine off. Flex each thin black hose near the intake; it should bend without cracking.
- If ignored: Poor running and more oil leaks, because crankcase pressure is not let out.
- Soon · home job: if you have done this kind of work before
- Honda: 11855P72000 (PCV valve grommet), 17131PWA000 (PCV hose A), 17133PWAG00 (PCV hose B), 17153PWEG00 (breather hose)
- Ages on any car · ukp
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Purge hoses (`purgeHoses`)
- **fuel vapour hoses in the engine bay** · card `purgeValve` · At the purge valve, under the bonnet. · Rubber
- **Safety:** If you smell petrol strongly or see it drip, do not start the engine or drive. Keep flames, cigarettes and sparks away, move away from the car and call for help. Not a home job.
- Age: They harden and split at the ends.
- You notice: A faint petrol smell under the bonnet, uneven idle, or an engine light.
- Look: Engine off. Look at both ends of the thin hoses at the purge valve for splits.
- If ignored: Fuel vapour escapes and the engine runs poorly.
- Soon · home job: no, leave it to a garage
- Honda: 36165PWEG00 (purge hose A), 36167PWEG00 (purge hose B), 36168PWEG00 (purge hose C)
- Ages on any car · ukp, mot6
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Intake manifold and throttle seals (`intakeGaskets`)
- **inlet manifold gasket** · card `intake` · Where the manifold and throttle body bolt on, front of the engine. · Rubber
- Age: They flatten and harden.
- You notice: Fast or hunting idle when cold and a steady hiss at the front of the engine.
- Look: Listen round the manifold joint with the engine idling and the bonnet open. Keep clear of the belt and fans.
- If ignored: Weak mixture, rough running and an engine light.
- Soon · home job: if you have done this kind of work before
- Honda: 17105PWA007 (manifold seal), 16176PWEG01 (throttle body seal), 37831PDFE01 (pressure sensor O-ring)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Air cleaner mounting rubbers and clips (`airboxRubbers`)
- **air box rubbers** · card `airbox` · Under and beside the air cleaner. · Rubber bushes and spring clips
- Age: The bushes shrink and harden, and clips or lugs snap.
- You notice: A buzz or rattle at idle that stops when you press on the air cleaner.
- Look: With the engine idling and the bonnet open, press down gently on the air cleaner. Keep clear of the belt and fans.
- If ignored: Only noise, unless the lid no longer seals and dust gets in.
- When convenient · home job: yes
- Honda: 17212PLC000 (mounting rubber), 17217P2J300 (lid clip)
- **Known on this car:** An owner cured this rattle at idle by refitting a rubber bush that had been turned the wrong way. · cj17532, ukp
- Level: certain: numbers; likely: place, notice, look; general: material, ages, ignored, urgency, home

### Air intake duct (`intakeDuct`)
- **air inlet snorkel** · card `airbox` · From the front panel to the air cleaner. · Plastic, with rubber mounts
- Age: It turns brittle and cracks at its fixings.
- You notice: A rattle near the front panel, or a louder intake noise.
- Look: Look for a cracked end or a missing clip where the duct meets the front panel.
- If ignored: Only noise at first.
- When convenient · home job: yes
- Honda: 17250PWAJ10 (intake joint), 17247PWA000 (intake cover), 17245PWAJ10 (cooling duct), 17213P8AA00 (rubber)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Fuel feed, filler and breather hoses (`fuelHoses`)
- **petrol hoses** · card `tank` · From the filler behind the rear wing to the tank, and at the fuel rail on the engine. · Rubber and plastic
- **Safety:** If you smell petrol strongly or see it drip, do not start the engine or drive. Keep flames, cigarettes and sparks away, move away from the car and call for help. Not a home job.
- Age: Rubber cracks, clips rust and quick connectors turn brittle.
- You notice: A petrol smell, stronger after filling up or on a warm day, or a damp stain under the car.
- Look: Only look and smell, with the engine off: under the rear of the car near the filler, and at the fuel line at the front of the engine.
- If ignored: Fire. A fuel leak is also an MOT fail.
- Stop driving · home job: no, leave it to a garage
- Honda: 17651SAA010 (filler hose A), 17656SAA003 (filler hose B), 17653SAA000 (breather hose A), 16720REAJ51 (feed hose at the engine)
- Ages on any car · ukp, mot6
- Level: certain: numbers; likely: place, ignored, urgency; general: material, ages, notice, look, home

### Fuel pump seal on top of the tank (`fuelPumpSeal`)
- **tank seal** · card `tank` · On top of the tank, under the cabin floor. · Rubber
- **Safety:** If you smell petrol strongly or see it drip, do not start the engine or drive. Keep flames, cigarettes and sparks away, move away from the car and call for help. Not a home job.
- Age: It swells or hardens and stops sealing.
- You notice: A petrol smell inside the car, mostly with a full tank.
- Look: Do not open anything. If the smell is stronger inside the car than outside, tell the garage.
- If ignored: Petrol vapour in the cabin.
- Stop driving · home job: no, leave it to a garage
- Honda: 17574S3Y003 (pump seal), 17047SAA003 (O-ring), 17048SAA003 (O-ring)
- Ages on any car · ukp, mot6
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Fuel cap seal (`fuelCapSeal`)
- **petrol cap rubber** · card `fuelCap` · Rubber ring in a plastic cap
- **Safety:** No flames or cigarettes near the open filler.
- Age: It cracks and flattens, and the cap's strap snaps.
- You notice: A petrol smell by the rear wing just after filling up.
- Look: Unscrew the cap and look for cracks or a flat spot in the ring.
- If ignored: Vapour escapes. A cap that does not seal is an MOT fail.
- Soon · home job: yes
- Honda: 17670SJFE02 (fuel cap)
- Ages on any car · ukp, mot6
- Level: certain: place, numbers; likely: urgency; general: material, ages, notice, look, ignored, home

### Injector O-rings and rail seals (`injectorSeals`)
- **injector seals** · card `injectors` · At each injector, front of the engine. · Rubber rings
- **Safety:** If you smell petrol strongly or see it drip, do not start the engine or drive. Keep flames, cigarettes and sparks away, move away from the car and call for help. Not a home job.
- Age: They harden with heat.
- You notice: A petrol smell under the bonnet, or damp round an injector.
- Look: Only look and smell, with the engine off and cold.
- If ignored: Petrol on a hot engine can catch fire.
- Stop driving · home job: no, leave it to a garage
- Honda: 91301PWEG01 (injector O-ring), 91301PDFE01 (O-ring)
- Ages on any car · ukp, mot6
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Accessory belt (`auxBelt`)
- **alternator belt** · card `belt` · Rubber with cords
- **Safety:** Never touch the belt with the engine running. The fans can start by themselves, even with the engine off: keep your hands clear. If the battery and temperature lights come on together, stop and switch off.
- Age: It glazes, cracks across the ribs, frays and stretches.
- You notice: A squeal on a cold or damp start, or when lights, heater and air conditioning are all on.
- Look: Engine off and key out. With a torch, look at the ribs for cracks, missing pieces or a shiny face.
- If ignored: If it breaks, the battery stops charging and the water pump stops, so the engine overheats.
- Soon · home job: if you have done this kind of work before
- Honda: 38920PWA506 (belt)
- Ages on any car · ukp
- Level: certain: place, numbers; likely: material, ignored; general: ages, notice, look, urgency, home

### Belt idler pulley (`beltIdler`)
- **idler pulley** · card `belt` · In the belt's path, driver's side of the engine. · Plastic or steel wheel on a sealed bearing
- **Safety:** Never touch the belt with the engine running.
- Age: The grease in the bearing dries out.
- You notice: A chirp or rumble at the belt end that rises with engine speed.
- Look: Listen from the driver's side front with the bonnet open. Keep hands and clothing away.
- If ignored: A seized pulley can throw the belt off.
- Soon · home job: if you have done this kind of work before
- Honda: 38942PWA004 (idler pulley)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Rubber ring in the crankshaft pulley (`crankPulleyRubber`)
- **crank pulley damper** · card `pulley` · Bottom pulley, driver's side. · Steel rings bonded with rubber, where the pulley has a damper
- **Safety:** Never reach near a turning pulley.
- Age: The rubber cracks and the outer ring creeps or wobbles.
- You notice: A knock or chirp at the belt end, a wobbling pulley, shaking at idle.
- Look: From a safe distance, watch the bottom pulley turn at idle: it should run true.
- If ignored: The belt comes off.
- Soon · home job: no, leave it to a garage
- Ages on any car
- Level: likely: place; general: material, ages, notice, look, ignored, urgency, home

### Engine mount, driver's side (`mountRight`)
- **right engine mount** · card `engineMount` · By the driver's side wing, at the timing chain end. · Rubber bonded to metal
- Age: The rubber cracks, sags and hardens.
- You notice: Shaking through the car at idle that eases as you raise the revs, or a thud when the engine starts or stops.
- Look: Bonnet open, engine off. Look at the rubber by the driver's side wing for cracks or a sagging engine.
- If ignored: Other mounts and the exhaust joint take the strain. A mount with too much movement is an MOT fail.
- Soon · home job: no, leave it to a garage
- Honda: 50826SAAE01 (mount rubber)
- Ages on any car · ukp, mot6
- Level: certain: numbers; likely: place, material, urgency; general: ages, notice, look, ignored, home

### Gearbox mount, passenger's side (`mountLeft`)
- **gearbox mount** · card `engineMount` · Below the battery tray, on the gearbox. · Rubber bonded to metal
- Age: The rubber tears and hardens.
- You notice: A clonk when you pull away, change gear or lift off.
- Look: It sits below the battery tray. Look for torn rubber with a torch, engine off.
- If ignored: More clonks, and gear cables and hoses are pulled about.
- Soon · home job: no, leave it to a garage
- Honda: 50805SAA013 (mount rubber)
- Ages on any car · ukp, mot6
- Level: certain: numbers; likely: place, material, urgency; general: ages, notice, look, ignored, home

### Rear engine mount (`mountRear`)
- **torque mount** · card `engineMount` · Low behind the engine, on the subframe. · Rubber bonded to metal
- Age: It takes the engine's twist, and tears first across the middle.
- You notice: A clonk or jolt when you take up drive or lift off, and vibration when pulling.
- Look: It is low behind the engine, on the subframe, so a garage looks from below on a lift.
- If ignored: Clonks get worse and the exhaust joint is strained.
- Soon · home job: no, leave it to a garage
- Honda: 50810SAA003 (mount rubber)
- Ages on any car · ukp, mot6
- Level: certain: numbers; likely: place, material, urgency; general: ages, notice, look, ignored, home

### Front lower mount (stopper) (`mountFront`)
- **front gearbox mount** · card `engineMount` · Low at the front, passenger's side. · Rubber bonded to metal
- Age: The rubber cracks or breaks away.
- You notice: A clonk when pulling away or changing gear.
- Look: From below at the front, on the passenger's side: look for split rubber.
- If ignored: The other mounts take the strain.
- Soon · home job: no, leave it to a garage
- Honda: 50840SAA003 (front stopper)
- **Known on this car:** One Jazz of this generation had an MOT advisory for a defective lower gearbox mounting on the passenger's side front. · cj18345, ukp, mot6
- Level: certain: numbers; likely: place, material, notice, urgency; general: ages, look, ignored, home

### Driveshaft oil seals in the gearbox (`driveshaftSealL`)
- **diff seals** · card `gbSealDiffL` · Rubber lip seals
- Age: The lips harden and wear where the shaft turns.
- You notice: Oil on the gearbox round a driveshaft, or drips behind a front wheel. Gearbox oil smells sharp.
- Look: Look where each driveshaft enters the gearbox for wet, dirty oil.
- If ignored: The gearbox runs low on oil and wears out.
- Soon · home job: no, leave it to a garage
- Honda: 91205PL3A01 (seal, passenger's side), 91206PHR003 (seal, driver's side)
- Ages on any car · numbers
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Gear selector shaft seal and dust seal (`gbShiftSeals`)
- **gearbox selector seal** · card `gbSealShift` · Rubber
- Age: They harden.
- You notice: Oil film on top of the gearbox below the gear cables.
- Look: Look under the battery tray area at the selector for a wet film.
- If ignored: A slow oil loss.
- When convenient · home job: no, leave it to a garage
- Honda: 91215PHR003 (shaft seal), 91209PE9003 (dust seal)
- Ages on any car · numbers
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Gearbox input shaft seal (`gbInputSeal`)
- **input shaft seal** · card `gbSealInput` · Rubber lip seal
- Age: The lip hardens and wears.
- You notice: A slipping or juddering clutch, or gearbox oil at the joint with the engine.
- Look: Cannot be seen without taking the gearbox off. Look for a drip where engine and gearbox meet.
- If ignored: A ruined clutch.
- Soon · home job: no, leave it to a garage
- Honda: 91216PHR003 (seal, 26 x 40 x 7 mm)
- Ages on any car · numbers
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Gearbox breather tube (`gbBreatherTube`)
- **gearbox breather** · card `gbBreather` · Rubber tube
- Age: It splits or blocks.
- You notice: Oil mist on top of the gearbox, or seals that start to weep.
- Look: Look for a split or a loose end on the thin tube on top of the gearbox.
- If ignored: Pressure builds up and pushes oil past the seals.
- When convenient · home job: yes
- Honda: 21321689000 (breather plug)
- Ages on any car · numbers
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Clutch slave cylinder: boot and seals (`slaveBoot`)
- **clutch slave cylinder leak** · card `gbSlaveBoot` · Rubber boot and seals
- **Safety:** If the pedal goes to the floor, do not set off. The fluid also strips paint.
- Age: The boot splits, dirt gets in and the seals leak.
- You notice: A soft or sinking clutch pedal, gears that are hard to engage, reverse that grates, and a falling clutch fluid level.
- Look: Look at the clutch fluid level, then at the slave cylinder on the gearbox for wet round the rubber boot.
- If ignored: The clutch stops working and you cannot change gear.
- Soon · home job: no, leave it to a garage
- Honda: 46930SAA013 (slave cylinder)
- Ages on any car · numbers
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Clutch hose and reservoir hose (`clutchHose`)
- **clutch flexible hose** · card `clutchFluid` · From the bulkhead to the gearbox. · Rubber
- **Safety:** If the clutch pedal goes to the floor, do not set off.
- Age: It swells and cracks.
- You notice: A soft clutch pedal and wet marks between the bulkhead and the gearbox.
- Look: Look along the hose from the bulkhead to the gearbox for damp or cracks.
- If ignored: The clutch stops working.
- Soon · home job: no, leave it to a garage
- Ages on any car
- Level: likely: place; general: material, ages, notice, look, ignored, urgency, home

### Clutch master cylinder seals (`clutchMaster`)
- **clutch master cylinder** · card `clutchFluid` · On the bulkhead behind the clutch pedal. · Rubber seals
- Age: They harden, and the push rod runs dry.
- You notice: A squeak as you press or release the clutch pedal, or fluid running down inside the driver's footwell.
- Look: Feel round the top of the clutch pedal's push rod for wet.
- If ignored: A leak leaves you with no clutch.
- Soon · home job: no, leave it to a garage
- Honda: 46920SAAJ04 (clutch master cylinder)
- **Known on this car:** Several owners of this generation trace the squeak to the master cylinder or its push rod; a squirt of grease helped some and not others. · cj9264, numbers
- Level: certain: numbers; likely: place, notice; general: material, ages, look, ignored, urgency, home

### Release fork boot (`releaseForkBoot`)
- **clutch fork boot** · card `gbForkBoot` · Rubber
- Age: It cracks and falls out.
- You notice: A dusty, squeaking clutch.
- Look: Look at the clutch arm on the front of the gearbox: a rubber cover should close the hole.
- If ignored: Dirt and water reach the clutch.
- When convenient · home job: if you have done this kind of work before
- Ages on any car
- Level: certain: place; general: material, ages, notice, look, ignored, urgency, home

### Gear cable ends and bushes (`shiftCableBushes`)
- **gear cable bushes** · card `gbCableWasher` · Plastic and rubber in the cable ends
- Age: They wear oval, harden or fall out.
- You notice: A sloppy lever, or gears that are hard to find. Some gears go missing if an end comes off.
- Look: With the engine off, have someone move the lever while you watch the two cable ends on top of the gearbox: no free play before the arm moves.
- If ignored: A cable end can pop off and leave you in one gear.
- Soon · home job: if you have done this kind of work before
- Ages on any car
- Level: certain: place; general: material, ages, notice, look, ignored, urgency, home

### Clutch line damper (`heatDamperMaster`)
- **clutch damper** · card `gbFluidDamper` · Metal can with a rubber diaphragm
- Age: The diaphragm hardens or leaks.
- You notice: A buzz through the clutch pedal, or wet at the damper.
- Look: Look for wet round the damper and its pipe joints.
- If ignored: Fluid loss and a soft pedal.
- When convenient · home job: no, leave it to a garage
- Honda: 46985SAA013 (damper)
- Ages on any car · numbers
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Air conditioning hoses, pipes and O-rings (`acHoses`)
- **aircon hoses** · card `acPipes` · Rubber hoses, aluminium pipes and rubber rings
- **Safety:** The system is under pressure even with the engine off. Only a garage with the right equipment may open it.
- Age: Rings and hoses let gas seep out, and pipes corrode.
- You notice: The air conditioning gets weaker each summer, or an oily, dusty patch forms on a joint.
- Look: Look for an oily patch at the pipe joints. Do not loosen anything.
- If ignored: No cooling and slow demisting. Little else.
- When convenient · home job: no, leave it to a garage
- Honda: 80311SAA003 (suction hose), 80315SAA013 (discharge hose), 80871SN7003 (O-ring, 5/8 inch), 80872SN7003 (O-ring, 1/2 inch), 80873SN7003 (O-ring, 8 mm)
- **Known on this car:** One owner reports a pinhole in a pipe. · cj17609, ukp
- Level: certain: place, numbers; likely: notice; general: material, ages, look, ignored, urgency, home

### Shield between radiator and engine (`condenserCover`)
- **condenser cover** · **no card**, beside `radiator` · Upright plastic panel behind the radiator. · Plastic
- Age: It turns brittle, breaks at its fixings and flaps.
- You notice: Flapping or rubbing from the front at speed.
- Look: Bonnet open, engine off and cold: push the panel behind the radiator and see if it is loose or worn through.
- If ignored: It rubs on the engine or belt and breaks up.
- When convenient · home job: if you have done this kind of work before
- Honda: 74149SAAJ00 (condenser cover)
- **Known on this car:** An owner of a 2003 car found it loose on the driver's side and worn by rubbing on the engine. · cj18179, ukp
- Level: certain: numbers; likely: place, notice; general: material, ages, look, ignored, urgency, home

### Engine cover mounting rubbers (`engineCoverRubbers`)
- **engine cover rubbers** · **no card**, beside `valveCover` · Under the plastic cover on the engine, if it is fitted. · Rubber
- Age: They harden, split or go missing.
- You notice: A buzz from the top of the engine.
- Look: Press on the plastic cover while the engine idles; the buzz should not change. Keep clear of the belt.
- If ignored: Only noise.
- When convenient · home job: yes
- Honda: 17115PWA000 (mounting rubber), 17126PWA000 (rubber A)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Engine loom sleeves, clips and plug catches (`loomSleeves`)
- **wiring sleeves** · card `loom` · Plastic sleeve, tape and nylon catches
- **Safety:** Leave anything yellow alone: it belongs to the airbags.
- Age: Heat makes them brittle: sleeves split, catches snap when a plug is pulled, tape lets go.
- You notice: Faults that come and go over bumps or in the wet: a misfire, an engine light, a sensor code.
- Look: Engine off. Wiggle each plug gently: it should be locked on. Look for bare wire where a sleeve rubs.
- If ignored: A bare wire can short out and blow a fuse, or worse.
- Soon · home job: if you have done this kind of work before
- Honda: 32115P64003 (corrugated tube holder)
- Ages on any car · ukp, mot4
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Battery cover, terminal cap and vent plug (`batteryBits`)
- **battery cover** · card `batteryTray` · Plastic
- **Safety:** Never let metal touch both battery posts, or the positive post and the body.
- Age: It turns brittle and cracks.
- You notice: A missing red cap on the positive post.
- Look: Look for the red cap and a firmly held battery.
- If ignored: A tool or loose metal can short the battery.
- Soon · home job: yes
- Honda: 32418PLA300 (terminal cover), 31522SEL010 (battery cover)
- Ages on any car · ukp
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Anti-roll bar bushes (`arbBushes`)
- **D bushes** · card `subframe` · Low down behind the engine, where the bar is clamped to the subframe. · Rubber
- Age: They harden and wear, and the bar rattles in them.
- You notice: A dull knock or squeak from low down at the front over uneven roads.
- Look: A garage looks from below: two rubber blocks hold the bar to the subframe.
- If ignored: More noise and a little more lean in bends.
- When convenient · home job: no, leave it to a garage
- Honda: 51306SAAJ01 (bush)
- Ages on any car · ukp, mot5, cj2287
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Lower arm bushes (`lowerArmBushes`)
- **wishbone bushes** · card `lowerArm` · Two on each front arm, where it meets the subframe and body. · Rubber bonded to metal
- **Safety:** If the car pulls hard to one side when you brake, stop driving it.
- Age: The rubber cracks at the edges, then tears, and the arm moves too far.
- You notice: A knock when braking or going over a kerb, wandering, or a front tyre worn on one edge.
- Look: With the wheels turned, shine a torch on the rubber at the back of the arm: fine surface cracks are normal ageing, a tear right through is not.
- If ignored: The car wanders under braking and tyres wear fast. Too much play is an MOT fail.
- Soon · home job: no, leave it to a garage
- Honda: 51350SAAE01 (lower arm, right), 51360SAAJ01 (lower arm, left)
- **Known on this car:** An owner had an MOT advisory for the rear bush of both front arms: deteriorated, without too much play. · cj6411, cj18207, ukp, mot5
- Level: certain: numbers; likely: place, ages, notice, look, urgency; general: material, ignored, home

### Lower ball joint boot (`ballJointBoot`)
- **ball joint dust cover** · card `lowerArm` · Outer end of each lower arm, at the foot of the hub. · Rubber
- **Safety:** If the front clunks and the steering feels loose, stop driving. Not a home job.
- Age: It splits and lets the grease out and grit in.
- You notice: Nothing at first. Later a clunk over bumps or a creak when steering.
- Look: Look behind each front wheel at the foot of the hub, where the arm ends: the small rubber cap must be whole.
- If ignored: A worn ball joint can come apart, and the wheel folds under the car. A boot that lets dirt in is an MOT fail.
- Soon · home job: no, leave it to a garage
- Honda: 51225S2H003 (ball joint boot)
- Ages on any car · ukp, mot5
- Level: certain: numbers; likely: place, material, ignored, urgency; general: ages, notice, look, home

### Track rod end boots (`trackRodBoot`)
- **track rod end dust cover** · card `rack` · Where each steering rod meets the hub. · Rubber
- **Safety:** If the steering knocks, binds or feels loose, do not drive on: have it checked where it stands or have the car towed. Not a home job.
- Age: It splits, the grease goes and the joint wears.
- You notice: Free play or a light knock at the steering wheel, or uneven front tyre wear.
- Look: With the wheels turned, look at the small rubber cap where the steering rod meets the hub.
- If ignored: A joint that comes apart means no steering on that wheel.
- Soon · home job: no, leave it to a garage
- Honda: 53546S84003 (boot)
- Ages on any car · ukp, mot2
- Level: certain: numbers; likely: place, material, urgency; general: ages, notice, look, ignored, home

### Steering rack boots (`rackBoots`)
- **steering gaiters** · card `rack` · At each end of the steering rack. · Rubber or soft plastic bellows
- **Safety:** If the steering knocks, binds or feels loose, do not drive on: have it checked where it stands or have the car towed. Not a home job.
- Age: It splits in the folds, or a clip comes off.
- You notice: Usually nothing until the MOT. Later knocks or stiffness.
- Look: Turn the steering fully to one side and look behind the wheel, higher and further in than the driveshaft: a ribbed boot round the steering rod.
- If ignored: Water and grit wear and rust the rack, which is an expensive part. A split that lets dirt in is an MOT fail.
- Soon · home job: no, leave it to a garage
- Honda: 53534SEL003 (boot A), 53535SEL003 (boot B)
- Ages on any car · ukp, mot2
- Level: certain: numbers; likely: place, urgency; general: material, ages, notice, look, ignored, home

### Steering column boot at the bulkhead (`columnBoot`)
- **steering column rubber** · card `rack` · Round the steering shaft at the floor, by the pedals. · Rubber and plastic
- **Safety:** The airbag wiring runs in the steering column. Leave the column alone.
- Age: It cracks or slips off.
- You notice: Road noise, fumes or a draught round the pedals, or damp in the driver's footwell.
- Look: Look down past the pedals where the steering shaft goes through the floor.
- If ignored: Water and engine smells come in.
- When convenient · home job: no, leave it to a garage
- Honda: 53320SAAE50 (steering joint cover), 53501SELT60 (grommet)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Strut top mounts (`strutTop`)
- **top mounts** · card `strut` · Top of each front strut, seen under the bonnet. · Rubber bonded to metal
- **Safety:** The spring on a strut is under great force. Never take a strut apart at home.
- Age: The rubber softens, cracks or lets go of the metal.
- You notice: A thud from the front over bumps, or a creak while steering at parking speed.
- Look: Bonnet open, car on its wheels: watch the top of each strut while someone turns the steering. The rubber should not jump or lift.
- If ignored: More knocks and uneven tyre wear.
- Soon · home job: no, leave it to a garage
- Honda: 51920SAA015 (top mount rubber)
- **Known on this car:** MOT advisories for worn upper mounts turn up on cars of this generation. Owners also say that some free movement is normal here with the wheels hanging, and that testers have failed good ones. · cj8166, cj18368, cj18345, ukp, mot5
- Level: certain: numbers; likely: place, material, notice, look; general: ages, ignored, urgency, home

### Strut top bearings (`strutBearing`)
- **strut bearings** · card `strut` · Under the top mount of each front strut. · Steel balls in a plastic or steel ring
- **Safety:** If the steering knocks, binds or feels loose, do not drive on: have it checked where it stands or have the car towed. Not a home job.
- Age: Grease dries, water gets in and it rusts or seizes.
- You notice: Heavy steering that does not come back to the middle, with a creak or twang from the top of a front spring.
- Look: With the car standing on its wheels, have someone turn the steering slowly on the spot while you watch and listen at the front spring. A jerky, twanging spring points here. Keep hands out of the wheel arch.
- If ignored: The steering gets heavier and tyres wear.
- Soon · home job: no, leave it to a garage
- Honda: 51726SAA013 (top bearing)
- **Known on this car:** Forum members suspect this bearing on a car of this generation with heavy steering that did not centre itself; the end of the story is not told. · cj10010, cj17796, ukp
- Level: certain: numbers; likely: place, notice; general: material, ages, look, ignored, urgency, home

### Front bump stops and dust covers (`bumpStops`)
- **bump stops** · card `strut` · Inside each front spring. · Foam rubber and plastic sleeve
- **Safety:** Never take a strut apart at home.
- Age: The foam crumbles and the sleeve splits.
- You notice: A hard bang on deep potholes or speed humps, and crumbs of yellow or black foam.
- Look: Look up inside the front spring at the shiny rod: the sleeve should cover it.
- If ignored: Dirt scores the damper rod and it starts to leak oil.
- When convenient · home job: no, leave it to a garage
- Honda: 51722SAAE02 (bump stop), 51686SAAE02 (dust cover)
- Ages on any car · ukp
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Damper oil seals, front and rear (`damperSeals`)
- **leaking shock absorbers** · card `strut` · At the rod end of all four dampers. · Rubber seal round a steel rod
- Age: It hardens and lets oil and gas past.
- You notice: A floaty ride, bouncing after a hump, or an oily damper.
- Look: Look for wet, oily dirt running down the body of each damper.
- If ignored: Longer stops and less grip on bumps. A badly leaking one is an MOT fail.
- Soon · home job: no, leave it to a garage
- Honda: 51605SAA014 (front damper, right), 51606SAA014 (front damper, left), 52610SAAE12 (rear damper)
- Ages on any car · ukp, mot5
- Level: certain: numbers; likely: place, urgency; general: material, ages, notice, look, ignored, home

### Rear damper bushes and top rubbers (`rearDamperBushes`)
- **rear shock bushes** · card `rearSpring` · Bottom and top ends of each rear damper. · Rubber
- Age: They crack and wear loose.
- You notice: A knock or rattle from the back over small bumps.
- Look: Rock the back of the car up and down and listen at each rear wheel arch.
- If ignored: More noise. A bush worn too far is an MOT fail.
- Soon · home job: no, leave it to a garage
- Honda: 52622SAA005 (lower bush), 52725SB2013 (top rubber)
- Ages on any car · cj18468, ukp, mot5
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Rear spring rubbers (`rearSpringRubbers`)
- **spring seats** · card `rearSpring` · Upper end of each rear spring. · Rubber
- Age: They wear thin or tear.
- You notice: A creak or clunk from the back when the car is loaded or crosses a kerb.
- Look: Look at the top end of each rear spring for torn or missing rubber.
- If ignored: Metal touches metal, paint wears off the spring and it rusts.
- When convenient · home job: no, leave it to a garage
- Honda: 52691SAA000 (upper spring rubber)
- Ages on any car · ukp
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Rear axle beam bushes (`rearBeamBushes`)
- **rear axle bushes** · card `rearBeam` · Front end of each arm of the rear axle. · Rubber bonded to a metal sleeve
- Age: The rubber cracks at the edge, then tears.
- You notice: A creak or thud from the back at low speed, or a back end that feels loose in bends.
- Look: A garage looks at the front end of each rear arm from below. Small surface cracks are common.
- If ignored: Loose handling. A bush worn too far is an MOT fail.
- Soon · home job: no, leave it to a garage
- Honda: 42100SAAG15 (rear axle beam, complete, the list shows no number for the bushes alone)
- **Known on this car:** Owners report creaks from the back and MOT advisories for small cracks here; one tester told an owner not to worry about them. · cj18493, ukp, mot5
- Level: certain: numbers; likely: place, notice, look; general: material, ages, ignored, urgency, home

### Brake hoses (`brakeHoses`)
- **flexible brake hoses** · card `brakePipes` · Behind each front wheel and at each end of the rear axle. · Rubber with woven cords
- **Safety:** If the pedal is soft or sinks, the red brake light stays on, or you see fluid, do not drive: have the car towed. Not a home job. A bulge or a wet hose means: stop driving.
- Age: It cracks on the outside, swells or perishes, and the metal ends rust.
- You notice: Often nothing. A soft pedal, a car that pulls to one side, or one brake that stays on.
- Look: Turn the steering and look at the hose behind each front wheel: no cracks, bulges, wet or rubbing marks. The rear ones are near the ends of the axle.
- If ignored: The hose can burst when you brake hard. A leaking hose is a dangerous MOT fault.
- Soon · home job: no, leave it to a garage
- Honda: 01464SAAG01 (right front hose), 01465SAAG01 (left front hose), 01466SAAJ51 (right rear hose, one of two listed), 01468SAAJ50 (left rear hose, one of two listed)
- Ages on any car · ukp, mot1
- Level: certain: numbers; likely: place, material, ignored, urgency; general: ages, notice, look, home

### Plastic coat and clips on the rear brake pipes (`brakePipeCoat`)
- **rusty brake pipes** · card `brakePipes` · Near the rear axle, just before the hoses. · Plastic coating on steel pipe, plastic clips
- **Safety:** If the pedal is soft or sinks, the red brake light stays on, or you see fluid, do not drive: have the car towed. Not a home job.
- Age: The coat chips and splits, clips break, and the steel below rusts.
- You notice: An MOT advisory or fail for corroded pipes.
- Look: From behind the car, look with a torch at the thin pipes near the rear axle for brown, flaking rust.
- If ignored: A rusty pipe can burst under the pedal.
- Soon · home job: no, leave it to a garage
- Honda: 46391SAA003 (pipe clip), 46395SAA003 (pipe clip)
- **Known on this car:** Owners say these pipes rust near the rear axle, where the coat ends before the hoses. One car failed its MOT on both. · cj12121, cj18345, ukp, mot1
- Level: certain: numbers; likely: place, ages, notice, look, urgency; general: material, ignored, home

### Front caliper: piston boot and slider boots (`caliperBootsF`)
- **caliper gaiters** · card `brakeF` · Inside each front wheel. · Rubber
- **Safety:** If a wheel smokes, smells of burning or is too hot to go near, stop and let it cool. If the pedal is soft or sinks, the red brake light stays on, or you see fluid, do not drive: have the car towed. Not a home job.
- Age: The boots harden and split; water gets in and the piston or pins rust and stick.
- You notice: A hot wheel or burning smell after a drive, a pull to one side, a squeal, or pads worn unevenly.
- Look: After a drive with little braking, hold your hand near each wheel, without touching: one much hotter than the others has a sticking brake.
- If ignored: Pads and disc wear out, the brake overheats and braking is uneven.
- Soon · home job: no, leave it to a garage
- Honda: 01463SAA901 (caliper seal kit), 45235S0A003 (guide pin A), 45262S0A003 (guide pin B)
- **Known on this car:** An owner of a lightly used 2007 car found a seized front piston after smelling burning. Another split a slider boot while cleaning the pins. · cj12753, cj12445, ukp, mot1
- Level: certain: numbers; likely: place, ages, notice; general: material, look, ignored, urgency, home

### Rear caliper: piston boot and slider boots (`caliperBootsR`)
- **rear caliper gaiters** · card `brakeR` · Inside each rear wheel. · Rubber
- **Safety:** If the pedal is soft or sinks, the red brake light stays on, or you see fluid, do not drive: have the car towed. Not a home job. With a weak handbrake, leave the car in gear.
- Age: The boots split and the piston, pins or handbrake arm rust and stick.
- You notice: A weak handbrake, one hot rear wheel, scraping, or rear pads worn out early.
- Look: Same test: after a gentle drive, compare the heat at the two rear wheels without touching them.
- If ignored: Pads wear to the metal, and the handbrake no longer holds.
- Soon · home job: no, leave it to a garage
- Honda: 01473S04010 (caliper seal kit)
- **Known on this car:** Several owners found seized rear calipers; one saw worn slider boots on both sides and rust where one had failed. · cj18677, cj5246, cj18413, ukp, mot1
- Level: certain: numbers; likely: place, ages, notice; general: material, look, ignored, urgency, home

### Brake master cylinder seals (`masterSeals`)
- **brake master cylinder leak** · card `servo` · Below the brake fluid reservoir. · Rubber
- **Safety:** If the pedal is soft or sinks, the red brake light stays on, or you see fluid, do not drive: have the car towed. Not a home job.
- Age: They wear and harden.
- You notice: The pedal sinks slowly under steady pressure, or fluid runs down the front of the servo.
- Look: Look below the brake fluid reservoir for wet or lifted paint, and check the level.
- If ignored: The brakes can fail.
- Stop driving · home job: no, leave it to a garage
- Honda: 01462S04J73 (seal kit), 46185S04J01 (rod seal), 46665S04J01 (reservoir grommet)
- Ages on any car · ukp, mot1
- Level: certain: numbers; likely: place, urgency; general: material, ages, notice, look, ignored, home

### Brake servo vacuum hose (`servoHose`)
- **servo pipe** · card `servo` · From the servo to the intake manifold. · Rubber or plastic, with a one-way valve
- **Safety:** If the pedal goes hard, do not drive: stopping takes much longer. Not a home job.
- Age: It cracks or comes loose.
- You notice: A hard pedal that needs much more push, a hiss with the engine running, or an uneven idle.
- Look: Engine off: press the pedal a few times, hold it down and start the engine. The pedal should drop a little.
- If ignored: Braking takes far more force.
- Stop driving · home job: no, leave it to a garage
- Honda: 46402SAAE01 (vacuum hose)
- Ages on any car · ukp, mot1
- Level: certain: numbers; likely: place, urgency; general: material, ages, notice, look, ignored, home

### Bleed screw caps (`bleedCaps`)
- **brake nipple caps** · card `brakeF` · On the back of each caliper. · Rubber
- Age: They crack and fall off.
- You notice: Nothing.
- Look: Look at the back of each caliper for a small rubber cap.
- If ignored: The screw rusts solid and snaps when a garage needs to open it.
- When convenient · home job: no, leave it to a garage
- Honda: 43353SD5003 (cap)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Handbrake cables: sleeves, boots and guides (`handbrakeCables`)
- **handbrake cable** · card `handbrake` · From the lever under the floor to each rear caliper. · Steel cable in a plastic sleeve with rubber boots
- **Safety:** If it does not hold, park on level ground in gear and have it repaired.
- Age: The sleeve splits, water gets in and the cable rusts, sticks or stretches.
- You notice: The lever comes up too far, the car rolls on a slope, or the brakes drag after release.
- Look: Count the clicks of the lever, and check on level ground that the car rolls freely after release.
- If ignored: The car can roll away, or the rear brakes overheat.
- Soon · home job: no, leave it to a garage
- Honda: 47510SAAJ54 (cable, right), 47560SAAJ54 (cable, left)
- **Known on this car:** Owners often report a weak handbrake on rear-disc cars. Honda also recalled cars of this generation because the lever could fail to latch. · cj65, ukp, mot1, haynes
- Level: certain: numbers; likely: place, notice, urgency; general: material, ages, look, ignored, home

### ABS sensor leads and rubber grommets (`absWiring`)
- **ABS sensor wire** · card `absFront` · From each hub to the body. · Rubber-covered wire
- **Safety:** If the red brake light is on as well, do not drive.
- Age: The cover cracks where it bends with the wheel, and the clips break.
- You notice: The ABS light comes on, often after rain or a bumpy road.
- Look: Follow the thin wire from behind each wheel: look for cracks or a loose clip.
- If ignored: No anti-lock braking until it is repaired. Normal braking still works.
- Soon · home job: no, leave it to a garage
- Honda: 57450SELT02 (front sensor, right), 57455SELT02 (front sensor, left), 57470SAAJ51 (rear sensor, right), 57475SAA003 (rear sensor, left)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Rear hub caps and wheel bearing seals (`hubCap`)
- **wheel bearing seals** · card `brakeR` · In the middle of each rear hub. · Rubber seals and a metal cap
- **Safety:** If the hum turns to a grinding or the wheel feels loose, stop driving.
- Age: The seals wear, water washes out the grease and the bearing roughens.
- You notice: A hum that rises with speed and changes when you steer gently from side to side.
- Look: On a quiet smooth road, note whether the hum changes in long bends.
- If ignored: The bearing gets loose. That is an MOT fail, and dangerous if it breaks up.
- Soon · home job: no, leave it to a garage
- Honda: 42326SFA000 (rear hub cap), 42200SAAG51 (rear hub with bearing)
- **Known on this car:** Early rear bearing failures are well known on 2002 to 2006 cars. Owners believe cars from 2006 have a changed design, so it is less certain for a 2008 car. · cj304, cj17348, ukp, mot5
- Level: certain: numbers; likely: place, notice, urgency; general: material, ages, look, ignored, home

### Tyres (`tyres`)
- **perished tyres** · card `wheel` · Rubber
- **Safety:** A bulge, a deep cut or visible cords: do not drive on that tyre.
- Age: It hardens and cracks between the tread blocks and on the side wall, even with plenty of tread.
- You notice: Longer stops and less grip in the wet, vibration, or an MOT advisory for cracking or perishing.
- Look: Look over both side walls and between the treads for cracks. The last four digits after DOT give week and year of making. Look at the spare too.
- If ignored: A blow-out or poor grip in the wet.
- Soon · home job: no, leave it to a garage
- **Known on this car:** One Jazz of this generation had MOT advisories for cracking or perishing on both rear tyres. · cj18345
- Level: certain: place; likely: notice; general: material, ages, look, ignored, urgency, home

### Exhaust hangers (`exhaustHangers`)
- **exhaust rubbers** · card `exhaust` · Along the exhaust under the floor and at the rear silencer. · Rubber
- **Safety:** Exhaust fumes are poisonous. If you smell them inside, open the windows, stop and have it checked. Never go under a car held only by a jack.
- Age: They stretch, crack and snap.
- You notice: A knock or bang under the floor over bumps, or the tail pipe hanging low or to one side.
- Look: Exhaust cold: crouch behind the car and see whether the tail pipe sits level. Push it gently; it should swing and spring back.
- If ignored: The pipe drags or its joints crack. An insecure exhaust is an MOT fail.
- Soon · home job: if you have done this kind of work before
- Honda: 18215S84A30 (mounting rubber), 18215SZ5003 (mounting rubber), 18215S5AJ01 (mounting rubber)
- **Known on this car:** One owner chased a front suspension knock that turned out to be the exhaust hitting the underside, although no rubber looked broken. · cj2287, ukp, mot6, mot8
- Level: certain: numbers; likely: place, material, notice, urgency; general: ages, look, ignored, home

### Exhaust joint gaskets (`exhaustGasket`)
- **exhaust gasket** · card `exhaust` · At the exhaust's joints under the floor. · Pressed fibre or metal ring
- **Safety:** Exhaust fumes are poisonous. Do not run the engine in a garage. If you smell fumes inside the car, stop driving it.
- Age: It burns away as the joint rusts.
- You notice: A tick or puffing noise, loudest when cold and pulling, and a smell of fumes.
- Look: Outdoors, listen beside the car with the engine just started and cold. Do not touch: it heats up fast.
- If ignored: Fumes can get inside the car, and it gets louder.
- Soon · home job: no, leave it to a garage
- Honda: 18229SAAJ01 (gasket, flexible joint), 18393SH3S00 (gasket, 52.5 mm)
- Ages on any car · ukp, mot6, mot8
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Undertray and its clips (`undertrayClips`)
- **splash shield** · card `splashShield` · Plastic
- **Safety:** If it is dragging, stop and secure it before you drive on.
- Age: The tray cracks at its holes, and clips snap or drop out.
- You notice: Scraping on speed humps, or flapping under the front at speed.
- Look: Crouch in front of the car and look for an edge hanging down.
- If ignored: The wind tears it off, and it can wrap round a wheel.
- Soon · home job: if you have done this kind of work before
- Honda: 74111SAAJ00 (undertray), 91503SZ3003 (clip), 90682SEA003 (screw clip)
- Ages on any car · ukp, mot6
- Level: certain: place, numbers; likely: urgency; general: material, ages, notice, look, ignored, home

### Covers under the floor (`floorCovers`)
- **under-floor panels** · card `undertray` · Plastic
- Age: They crack at the fixings and sag.
- You notice: Flapping or drumming under the front seats at speed.
- Look: Crouch beside the car and look along the underside for a sagging panel.
- If ignored: It can tear off.
- Soon · home job: if you have done this kind of work before
- Honda: 74291SAAG00 (cover, right), 74292SAAG00 (cover, left)
- Ages on any car · ukp, mot6
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Front arch liners and their clips (`archLiners`)
- **wheel arch liners** · card `innerFender` · Plastic
- Age: It cracks at the clips and sags towards the tyre.
- You notice: A rub or buzz from a front wheel with the steering turned or at speed.
- Look: Turn the steering fully and push the liner by hand: it should sit firmly with no missing clips.
- If ignored: The tyre tears it, and spray reaches the wiring and the washer bottle.
- Soon · home job: yes
- Honda: 74101SAA900 (liner, right), 74151SAA901 (liner, left), 91501S04003 (liner clip)
- Ages on any car · ukp
- Level: certain: place, numbers; likely: material; general: ages, notice, look, ignored, urgency, home

### Clips on the fuel and brake lines under the floor (`lowerPipeClips`)
- **pipe clips** · card `brakePipes` · Along the floor. · Plastic
- **Safety:** A fuel smell or brake fluid: do not drive.
- Age: They turn brittle and let go.
- You notice: A buzz under the floor at certain revs.
- Look: A garage looks from below for loose or rubbing lines.
- If ignored: A line rubs through and leaks.
- Soon · home job: no, leave it to a garage
- Honda: 91591SAA931 (fuel pipe clamp), 46396SAA013 (brake pipe clip)
- Ages on any car · ukp, mot1, mot6
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Sealer in the roof gutter and rear seams (`roofSeam`)
- **roof seam sealant** · **no card**, beside `gasStruts` · Rear end of the roof gutter, under the black roof strip, both sides; reported more on the driver's side. · Body sealant
- Age: It dries and cracks, most often in the last stretch of the roof gutter before the tailgate, where roof and rear pillar meet.
- You notice: Water in the spare wheel well after rain, damp boot sides, misted windows, a musty smell.
- Look: Open the tailgate and look at the rear end of the roof gutter, and the seam running down beside the opening, for hairline cracks. Pour water slowly on one place at a time while someone watches inside.
- If ignored: Rust in the seams and wheel well, mould and damp wiring.
- Soon · home job: yes
- **Known on this car:** The most reported leak on this generation. Owners stopped it by cleaning out the crack and filling it with polyurethane sealant; some call silicone the wrong choice. · cj245, cj3271, cj9460, beardmore, cj12121
- Level: likely: place, ages, notice, look, home; general: material, ignored, urgency

### Black roof gutter strips (`roofStrips`)
- **roof strips** · **no card**, beside `body` · In the two long grooves along the roof, above the doors. · Rubber or soft plastic
- Age: They shrink, lift at the ends and let dirt pack underneath.
- You notice: A strip standing up at one end, a whistle or flutter at speed, dirty water marks.
- Look: Run a finger along both strips and see whether an end lifts.
- If ignored: Dirt and water sit on the sealer below, where the leaks start.
- When convenient · home job: yes
- **Known on this car:** Owners lift these strips to reach the cracked sealer; dirt and slime collect under them. · cj9460, cj3271
- Level: likely: place, notice; general: material, ages, look, ignored, urgency, home

### Rear lamp gaskets (`tailLampGasket`)
- **rear light seals** · card `tailLamps` · Behind each rear lamp. · Foam or soft rubber
- Age: It is crushed flat and stops springing back.
- You notice: Water in the boot side pockets or wheel well, a misted rear lamp, or a bulb holder with green or white crust.
- Look: Open the tailgate and look at the gap behind each lamp. Pour water down behind the lamp and watch from inside with the side trim pulled back.
- If ignored: Rust, and lamp faults that come and go.
- Soon · home job: yes
- Honda: 33502SAA003 (base gasket)
- **Known on this car:** An owner saw water run in behind the rear lamps, and a bead of clear silicone stopped it at once. · cj245, ukp
- Level: certain: numbers; likely: place, material, notice, look; general: ages, ignored, urgency, home

### Tailgate seal (`tailgateSeal`)
- **boot seal** · card `tailgate` · Round the tailgate opening. · Rubber
- Age: It flattens, splits at the join and slips off its flange.
- You notice: Damp round the boot opening, road noise or fumes from the back.
- Look: Shut a strip of paper in the tailgate at several places: it should drag when you pull it.
- If ignored: Water and exhaust smell come in.
- Soon · home job: yes
- Honda: 74440SAA023 (tailgate seal)
- **Known on this car:** Owners often suspect it first, but several found the seal good and the leak in the roof sealer. · cj245, cj3271, ukp
- Level: certain: numbers; likely: place, material, notice; general: ages, look, ignored, urgency, home

### Rubber boot and wires at the tailgate hinge (`tailgateLoom`)
- **boot wiring boot** · **no card**, beside `tailgate` · At the top of the tailgate opening, between roof and lid. · Rubber boot round the wires
- Age: The boot cracks or pops out of its hole, and the wires break where they bend.
- You notice: Rear wiper, high brake light, number plate lights or heated rear window that come and go as the lid moves. Water in the boot.
- Look: With the tailgate open, look at the ribbed boot at the top: seated at both ends, no cracks. Move the lid while someone watches the lights.
- If ignored: Lamp faults, blown fuses and a leak.
- Soon · home job: if you have done this kind of work before
- Honda: 32176SAA003 (tailgate hole grommet)
- **Known on this car:** A Club Jazz member put one leak down to this boot having come out of its place in the roof. · cj245, ukp, mot4
- Level: certain: numbers; likely: place, notice; general: material, ages, look, ignored, urgency, home

### Rubber boots and wires at the door hinges (`doorLoom`)
- **door wiring boot** · **no card**, beside `doorFR` · Between the hinges at the front edge of every side door. · Rubber boot round the wires
- Age: The boot cracks and the wires break where they bend.
- You notice: A window, lock, mirror or speaker in one door that works only with the door at a certain angle.
- Look: Open the door and look between the hinges at the ribbed boot. Move the door while someone holds the window switch.
- If ignored: The door's electrics stop, and water runs in along the wires.
- Soon · home job: if you have done this kind of work before
- Honda: 32751SAAE01 (wiring, driver's door), 32752SAAE51 (wiring, passenger's door), 32753SAAE10 (wiring, rear door)
- Ages on any car · ukp, mot4
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Plastic sheets inside the doors (`doorMembrane`)
- **door membranes** · card `doorTrim` · Behind the trim of all four doors. · Plastic sheet on a sticky bead
- Age: The bead dries and lets go, so rain inside the door runs into the car.
- You notice: Wet carpet along a door, often in the rear footwells, although the door seal looks fine.
- Look: After rain, feel the carpet right beside each door sill, and look for water marks along the lower edge of the door trim.
- If ignored: Rotten carpet, mould and rust in the floor.
- Soon · home job: if you have done this kind of work before
- Honda: 72321SAA000 (front right sheet), 72361SAA000 (front left sheet), 72821SAA010 (rear right sheet), 72861SAA010 (rear left sheet)
- **Known on this car:** An owner of a 2004 car had the sheets redone by a dealer, and says leaks into the footwells can come from their bead letting go. Another found the way in behind the rear door trim. · cj3271, cj245, ukp
- Level: certain: numbers; likely: place, ages, notice; general: material, look, ignored, urgency, home

### Door opening seals (`doorSeals`)
- **door rubbers** · card `doorSeal` · Rubber
- Age: They flatten, tear at the corners and pull off the flange.
- You notice: Wind noise that changes when you push the door outwards, drips on the sill, a draught.
- Look: Shut a strip of paper in the door at several places and pull: it should drag. Look for tears at the lower corners.
- If ignored: Wind noise, wet sills and rust under the rubber.
- When convenient · home job: yes
- Honda: 72310SAAE01 (front right), 72350SAAE01 (front left), 72810SAAE01 (rear right), 72850SAAE01 (rear left), 72311S5S003 (seal clip)
- **Known on this car:** Rust under the rubber at the top of the rear doors is reported, and Honda France extended cover for rust round the window frames on 2002 to 2006 cars. · ukp, cj17886, largus
- Level: certain: place, numbers; likely: material, notice; general: ages, look, ignored, urgency, home

### Window strips along the doors (`windowStrips`)
- **window scraper seals** · card `doorFR` · Along the foot of each side window. · Rubber with felt
- Age: It hardens, shrinks and scratches or squeaks on the glass.
- You notice: Squeaking glass, streaks, or a lot of water running down inside the door.
- Look: Look along the bottom of each window: the strip should press on the glass all the way along.
- If ignored: More water inside the door and on the window switch.
- When convenient · home job: if you have done this kind of work before
- Honda: 72335SAA003 (strip, front right), 72375SAA003 (strip, front left), 72835SAA003 (strip, rear right), 72875SAA003 (strip, rear left)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Driver's window switch and its water guard (`windowSwitch`)
- **window switch panel** · card `doorTrim` · On the driver's door trim. · Plastic switch with a rubber or plastic guard
- **Safety:** If it smells of burning or smokes, stop, switch off, get out and move away. Keep the driver's window shut in rain.
- Age: Rain or spilled drink gets in and corrodes the contacts.
- You notice: A window that works by itself or not at all, a warm switch, or a burning smell from the driver's door.
- Look: Is the switch panel warm, or does it smell? Check your number plate for open recalls at gov.uk/check-vehicle-recall.
- If ignored: It can overheat and, in rare cases, catch fire.
- Soon · home job: no, leave it to a garage
- Honda: 35755SAA306 (window switch, driver's door)
- **Known on this car:** Honda recalled UK cars of 2002 to 2008 for this, first in 2010 and again in 2013. · windowRecall, cj5066, haynes, ukp
- Level: certain: numbers; likely: place, ages, notice, ignored, urgency, home; general: material, look

### Window regulator clips and glides (`windowRegClips`)
- **window clips** · card `windowRegulator` · Plastic glides on a steel mechanism
- **Safety:** Keep fingers clear of the glass.
- Age: The glides crack and the grease goes hard.
- You notice: A window that drops into the door, goes up crooked or slowly, or clunks.
- Look: Run the window up and down once and watch whether it stays level.
- If ignored: The window can fall and stay open.
- Soon · home job: if you have done this kind of work before
- Honda: 72210SAAJ04 (regulator, driver's door), 72250SAAJ04 (regulator, passenger's door)
- Ages on any car · ukp, cj6519
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Outside door handles and their pads (`doorHandles`)
- **door handles** · card `doorHandle` · Painted plastic with rubber pads
- Age: The plastic cracks at the pivot and the pads shrink.
- You notice: A loose or limp handle, or a door that opens only from the inside.
- Look: Lift each handle gently: it should spring back by itself.
- If ignored: A door you cannot open from outside. A door that will not open or shut properly is an MOT fail.
- Soon · home job: if you have done this kind of work before
- Honda: 72143S04003 (handle pad), 72119S04003 (handle stop)
- Ages on any car · ukp, mot6
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Clips on the door lock rods (`doorLockRods`)
- **lock rod clips** · card `doorLatch` · Inside each door. · Plastic
- Age: The clips snap and a rod drops off inside the door.
- You notice: A handle or lock knob that moves with no effect, or a rattle in the door.
- Look: Listen inside the door while someone works the handle and the lock knob.
- If ignored: The door stays locked or will not lock.
- Soon · home job: if you have done this kind of work before
- Honda: 72116S04003 (rod clip), 72175SH3003 (rod clip)
- Ages on any car · ukp, haynes, cj2507, mot6
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Inside door grips and covers (`doorGrip`)
- **door pull** · card `doorTrim` · On the inside of each door. · Plastic
- Age: The claws snap and the soft coat goes sticky.
- You notice: A loose or creaking grip when you pull the door shut.
- Look: Pull the grip gently and see whether the cover lifts.
- If ignored: Sharp edges and a grip that comes off in your hand.
- When convenient · home job: yes
- Honda: 83542SAAG01ZA (grip cover, driver's door), 83592SAAG01ZA (grip cover, passenger's door)
- **Known on this car:** iFixit has a repair guide for a broken grip on the 2008 Fit, the same car sold in North America. · ifixit, ukp
- Level: certain: numbers; likely: place, material, notice; general: ages, look, ignored, urgency, home

### Tailgate handle and its cable (`tailgateHandle`)
- **boot handle** · card `tailgate` · Above the number plate. · Plastic handle in a steel bracket
- Age: Dirt and rust grip the handle, and its plastic wears.
- You notice: The boot will not open although the lock clicks, or the handle does not spring back.
- Look: Pull and let go of the handle: it should snap back. Dirt round it is the first suspect.
- If ignored: You are left opening the boot from inside, over the folded seats.
- When convenient · home job: yes
- Honda: 74810S6A003 (handle), 74830SAA003 (cable)
- **Known on this car:** Owners cured sticking by washing dirt out with a spray. One found rust in the bracket gripping the plastic handle. · cj1849, ukp
- Level: certain: place, numbers; likely: ages, notice, look, home; general: material, ignored, urgency

### Tailgate rubber stops (`gateStops`)
- **boot stops** · card `tailgate` · On the edges of the tailgate. · Rubber
- Age: They harden, sink in or fall out.
- You notice: A rattle or squeak from the back that stops when you press on the tailgate.
- Look: Look for two rubber buffers on the lid's edge, both there and even.
- If ignored: Only noise.
- When convenient · home job: yes
- Honda: 74828SX0000 (tailgate stop)
- **Known on this car:** An owner cured squeaks from the back by adjusting the tailgate lock and the door and seat strikers. · cj16072, ukp
- Level: certain: numbers; likely: place, notice; general: material, ages, look, ignored, urgency, home

### Tailgate gas struts (`strutGas`)
- **boot struts** · card `gasStruts` · Steel tube with a rubber seal
- **Safety:** Prop the tailgate before you load the car if it does not stay up by itself.
- Age: The seal wears and the gas gets out, sooner felt in cold weather.
- You notice: The tailgate sinks or drops, above all on a cold day.
- Look: Open the tailgate halfway and let go with your hand just below it: it should rise or stay.
- If ignored: The lid can fall on someone's head.
- Soon · home job: if you have done this kind of work before
- Honda: 04741SAA010 (right strut set), 04746SAA010 (left strut set)
- Ages on any car · ukp
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Rear window lower seal (`rearScreenTrim`)
- **rear window rubber** · **no card**, beside `tailgate` · Along the bottom edge of the rear window. · Rubber
- Age: It shrinks and lifts.
- You notice: Water inside the tailgate or drips when you open it.
- Look: Look along the bottom edge of the rear window for a lifted strip.
- If ignored: Water in the tailgate, rust and faults in the wiper motor.
- When convenient · home job: no, leave it to a garage
- **Known on this car:** According to one owner there is a visible seal only along the bottom of the rear window; the open gap round the rest is normal. · cj17893
- Level: likely: place, notice; general: material, ages, look, ignored, urgency, home

### Windscreen edge trim and bond (`screenTrim`)
- **windscreen rubber** · **no card**, beside `cowlCover` · Round the edge of the windscreen. · Rubber or plastic trim, with the glass glued in
- Age: The trim shrinks and lifts; the glue can let go where there is rust or an old repair.
- You notice: A whistle at speed, or drips at the top of the windscreen in rain.
- Look: Run a finger along the trim. After rain, look at the roof lining by the sun visors for a brown ring.
- If ignored: Rust under the glass and a wet dash.
- Soon · home job: no, leave it to a garage
- Ages on any car · cj17374
- Level: likely: place; general: material, ages, notice, look, ignored, urgency, home

### Rubber seal under the roof aerial (`aerialSeal`)
- **aerial base seal** · **no card**, beside `roofLining` · On the roof, under the foot of the aerial. · Rubber
- Age: It perishes in the sun.
- You notice: A brown ring or a drip on the roof lining below the aerial.
- Look: Look for a cracked rubber foot under the aerial, and feel the lining below it.
- If ignored: A wet roof lining, and poor radio.
- Soon · home job: if you have done this kind of work before
- Ages on any car · cj10892
- Level: likely: place; general: material, ages, notice, look, ignored, urgency, home

### Cabin air outlet flaps (`cabinVents`)
- **rear vents** · **no card**, beside `rearBumper` · Low on the body behind the rear bumper. Not checked on this model. · Rubber flaps in a plastic frame
- Age: The flaps curl or stick, and the foam round the frame crumbles.
- You notice: Water low down in the boot sides, dust, or windows that mist easily.
- Look: With the boot side trim pulled back, look low on the body side for the vent's foam and flaps.
- If ignored: Water in the boot, or stale damp air that cannot get out.
- When convenient · home job: if you have done this kind of work before
- Ages on any car · ventsHJ
- Level: general: place, material, ages, notice, look, ignored, urgency, home

### Scuttle cover, its clips and drains (`scuttleDrain`)
- **panel below the windscreen** · card `cowlCover` · Plastic cover with plastic clips and rubber seals
- Age: The clips break, the cover warps, and leaves block the drains below.
- You notice: A wet front footwell after heavy rain, a gurgle or drips behind the dash, or a rattle by the wipers.
- Look: Clear the leaves, then pour a little water on the grille: it should run out under the car within seconds.
- If ignored: Water overflows into the heater's air inlet and the footwell.
- Soon · home job: yes
- Honda: 74210SAAE01ZA (cover, driver's side), 74220SAAE00ZA (cover, passenger's side), 90602SAA003 (clip)
- Ages on any car · cj17599, cj10892, ukp
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Rubber grommets in the bulkhead (`bulkheadGrommets`)
- **bulkhead grommets** · card `hvAcPipes` · Where pipes and wires pass from the engine bay into the cabin. · Rubber
- Age: They harden and shrink round the pipes and wires.
- You notice: Damp high under the dash, engine smells or more engine noise inside.
- Look: With a torch, look from under the dash for daylight or water marks round pipes and wires.
- If ignored: Water and fumes come in.
- Soon · home job: if you have done this kind of work before
- Honda: 80380SAAE00 (grommet, air conditioning pipes), 79731SAAE00 (grommet, heater hoses), 75826634300 (hole seal, 15 mm)
- Ages on any car · ukp
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Rubber plugs in the floor (`floorPlugs`)
- **floor bungs** · **no card**, beside `frFloor` · In the floor under the carpets and in the spare wheel well. · Rubber or plastic
- Age: They harden, shrink and fall out.
- You notice: A wet carpet after driving through puddles, not after parking in rain.
- Look: Lift the edge of the carpet and look for a round plug that is loose or missing.
- If ignored: Water sits under the carpet and the floor rusts.
- Soon · home job: if you have done this kind of work before
- Honda: 91611SM4003 (floor plug, 25 mm), 91613SN4003 (floor plug, 25 mm), 91615SH3000 (floor cap, 49 mm), 82871671000 (drain hole grommet, 25 mm)
- Ages on any car · ukp
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Bonnet seals and stops (`bonnetSeals`)
- **bonnet rubbers** · card `bonnetSeal` · Rubber
- Age: They flatten and tear.
- You notice: A bonnet that shakes at speed, or engine smells through the vents.
- Look: Open the bonnet and look for flat or torn rubber along the back edge.
- If ignored: Smells and spray reach the cabin air inlet.
- When convenient · home job: yes
- Honda: 74144SAA000 (rear seal), 74142SAA000 (front seal), 74144SR3000 (bonnet cushion)
- Ages on any car · ukp
- Level: certain: place, numbers; likely: material; general: ages, notice, look, ignored, urgency, home

### Bonnet insulation pad and clips (`bonnetPad`)
- **bonnet lining** · card `bonnet` · Felt with plastic clips
- Age: The clips snap and the felt sags and crumbles.
- You notice: A mat hanging down when you open the bonnet.
- Look: Open the bonnet and press the mat at each clip.
- If ignored: It can fall on hot or moving parts.
- Soon · home job: yes
- Honda: 74141SAAN02 (pad), 91501STK003 (clip)
- Ages on any car · ukp
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Bonnet stay bush and clip (`bonnetStayBush`)
- **bonnet stay grommet** · card `bonnetStayClip` · In the passenger's side inner wing. · Rubber bush, plastic clip
- **Safety:** Make sure the rod is firmly in its slot before you lean under the bonnet.
- Age: It splits, and the rod rattles or slips.
- You notice: A rattle under the bonnet, or a wobbly rod.
- Look: Lay the rod in its clip: it should snap in and not move.
- If ignored: The bonnet can drop if the rod slips.
- Soon · home job: yes
- Honda: 91604S5A003 (bush), 90602S2K003 (rod clip)
- **Known on this car:** One owner took this rattle for the air cleaner until a cable tie on the clip stopped it. · cj17532, ukp
- Level: certain: place, numbers; likely: material, notice; general: ages, look, ignored, urgency, home

### Bonnet cable and lever (`bonnetCableSleeve`)
- **bonnet release cable** · card `bonnetCable` · Steel cable in a plastic sleeve, plastic lever
- Age: The cable dries and rusts and the lever cracks.
- You notice: A stiff lever, or a bonnet that needs two people to open.
- Look: Pull the lever while someone presses down on the front of the bonnet.
- If ignored: One day the bonnet does not open.
- Soon · home job: if you have done this kind of work before
- Honda: 74130SAAE02 (cable), 74135SM4003ZA (lever)
- Ages on any car · ukp
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Wiper blades (`wiperBlades`)
- **wiper rubbers** · card `wipers` · Rubber
- Age: The edge hardens, splits and takes a bend.
- You notice: Streaks, judder or squeak, and glare at night.
- Look: Lift the arm and run a finger along the rubber: no nicks, no hard or bent edge.
- If ignored: You see less in rain. Blades that do not clear the screen are an MOT fail.
- Soon · home job: yes
- Honda: Y766ASAA305 (blade, driver's side), Y766AS6A305 (blade, passenger's side), Y766AS6M003 (rubber), Y766BSAAE01 (rubber)
- Ages on any car · ukp, mot3
- Level: certain: place, numbers; likely: material, urgency; general: ages, notice, look, ignored, home

### Rear wiper: blade, arm cover and spindle seal (`rearWiper`)
- **back wiper** · **no card**, beside `tailgate` · In the middle of the rear window, at the bottom. · Rubber blade, plastic arm and cap
- Age: The rubber splits, the plastic arm turns brittle, and the spindle seal hardens.
- You notice: Streaks, a snapped arm, or water inside the tailgate.
- Look: Look at the arm near its pivot for cracks, and along the blade for splits.
- If ignored: Water gets into the wiper motor.
- When convenient · home job: yes
- Honda: 76730S2X003 (blade), 76720SAA004 (arm), 76711SAA004 (pivot cap), 76721SAA004 (arm cover)
- **Known on this car:** An owner reports an arm that snapped and a stump that was hard to get off. · cj17883, ukp
- Level: certain: numbers; likely: place, ages, notice; general: material, look, ignored, urgency, home

### Wiper linkage: plastic sockets and mounting rubbers (`wiperLinkage`)
- **wiper linkage** · card `wiperMotor` · Below the scuttle cover. · Plastic sockets on steel balls, rubber mounts
- **Safety:** Keep hands away with the wipers switched on.
- Age: The sockets wear and pop off, and the rubbers go slack.
- You notice: A clunk at each end of the sweep, loose arms, or one wiper that stops.
- Look: With the wipers off, move an arm gently up and down the screen: it should have almost no play.
- If ignored: A wiper stops in the rain.
- Soon · home job: if you have done this kind of work before
- Honda: 76516SAA004 (mounting rubber), 76517SAA004 (mounting rubber), 76524SAA004 (dust seal), 76520SLA004 (link)
- Ages on any car · ukp, mot3
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Washer hoses and joints (`washerHoses`)
- **screenwash pipes** · card `washerBottle` · From the bottle to the bonnet, and through the car to the tailgate. · Vinyl tube, plastic joints, rubber ends
- Age: The tube goes stiff and slips off its joints, or splits where it bends.
- You notice: The pump hums but little comes out, or washer fluid drips from the bonnet, the front arch or inside the back of the car.
- Look: Work the washer while someone looks under the bonnet and along the tailgate for the drip.
- If ignored: No washers, which is an MOT fail. The rear tube runs inside the car and can wet the boot.
- Soon · home job: yes
- Honda: 76805SAAE12 (hose), 76825SAA004 (rear washer tube), 76827SAA024 (washer tube set), 76829SM4003 (joint)
- Ages on any car · ukp, mot3
- Level: certain: numbers; likely: place, material, urgency; general: ages, notice, look, ignored, home

### Washer pump grommets and bottle seals (`washerPumpSeals`)
- **washer pump seal** · card `washerBottle` · Low on the washer bottle, behind the bumper. · Rubber
- Age: They harden and weep, and a pump can seize if the car stands.
- You notice: A puddle of coloured, soapy-smelling water behind the driver's side front bumper, or an empty bottle within days.
- Look: Fill the bottle and look at the ground in front of the driver's side front wheel after ten minutes.
- If ignored: No washers, which is an MOT fail.
- Soon · home job: if you have done this kind of work before
- Honda: 38516SA0671 (pump seal), 38516SA5671 (pump seal), 38519SB0003 (bottle bush), 76809SAA004 (O-ring), 76806SAAE01 (front pump), 76806SE0J01 (rear pump)
- **Known on this car:** Owners report front pumps that went silent, once after months of standing. A copy pump did not fit the old rubber seal. · cj8157, cj2928, ukp, mot3
- Level: certain: numbers; likely: place, material, notice, urgency; general: ages, look, ignored, home

### Washer jets (`washerJets`)
- **washer nozzles** · card `cowlCover` · Front ones at the bonnet; rear one at the top of the rear window. · Plastic
- Age: Limescale and gelled fluid block them, and the plastic cracks.
- You notice: A weak stream, or one side dry.
- Look: Work the washer from outside with someone at the stalk, and compare the jets.
- If ignored: A dirty screen. Washers that do not clear it are an MOT fail.
- Soon · home job: yes
- Honda: 76810SAAE01 (front nozzle), 76850SAA004 (rear nozzle)
- **Known on this car:** Owners report blocked jets, and one dealer blamed mixed brands of washer fluid turning to jelly. · cj9309, ukp, mot3
- Level: certain: numbers; likely: place, ages, notice; general: material, look, ignored, urgency, home

### Headlamp lenses (`headlampLens`)
- **cloudy headlights** · card `headlamps` · Clear plastic with a hard coat
- Age: Sun and grit wear the coat, and the plastic turns yellow and hazy.
- You notice: A dull, scattered beam and yellow lamps.
- Look: Look at each lens from the side in daylight, and compare the top edge with the bottom.
- If ignored: You see less at night. A bad lens is an MOT fail.
- Soon · home job: yes
- Honda: 33101SAAE52 (headlamp, right), 33151SAAE52 (headlamp, left)
- **Known on this car:** One Jazz of this generation had an MOT advisory for a film on both headlamp lenses. · cj18345, ukp, mot4
- Level: certain: place, numbers; likely: material, notice, urgency; general: ages, look, ignored, home

### Headlamp seals and the rubber cover behind the bulb (`headlampSeals`)
- **headlamp bulb cover** · card `headlightBulb` · Behind each headlamp, round the bulb plug. · Rubber
- Age: The cover splits or is left loose after a bulb change; the lens seal dries.
- You notice: Mist or drops inside the lamp that do not clear after a drive.
- Look: Feel behind the lamp: the rubber cover should sit tight all round the bulb plug.
- If ignored: The reflector goes dull and the plug corrodes.
- Soon · home job: yes
- Honda: 33126S0A003 (rubber cover)
- Ages on any car · ukp, mot4
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Headlamp adjuster clips (`headlampAdjClips`)
- **headlight adjuster** · card `headlampAdjusters` · Plastic
- Age: The ball sockets crack.
- You notice: A beam that shakes or points at the ground on one side.
- Look: Shine the lamps on a wall and compare both sides. Press the lens lightly: it should not wobble.
- If ignored: Wrong aim is an MOT fail.
- Soon · home job: no, leave it to a garage
- Honda: 33131SAAE01 (guide, right), 33181SAAE01 (guide, left)
- Ages on any car · ukp, mot4
- Level: certain: place, numbers; likely: urgency; general: material, ages, notice, look, ignored, home

### Bulb holders and plugs in the rear lamps (`lampHolders`)
- **bulb holders** · card `tailLamps` · Behind each rear lamp. · Plastic
- Age: Heat makes them brittle and the contacts go dull.
- You notice: A rear light that works when you tap it.
- Look: With someone pressing the brake pedal, tap the lamp and watch.
- If ignored: A dead brake light: other drivers do not see you stop.
- Soon · home job: yes
- Ages on any car · mot4
- Level: likely: place; general: material, ages, notice, look, ignored, urgency, home

### High brake lamp seal (`highBrakeLamp`)
- **high level brake light seal** · **no card**, beside `tailgate` · At the top of the tailgate, in the middle. · Foam or rubber
- Age: It crumbles in the sun.
- You notice: Water inside the lamp or drips from the tailgate trim.
- Look: Pour water over the lamp with the tailgate shut, then open it and look for drips inside the lid.
- If ignored: Water in the tailgate, and a dead lamp.
- When convenient · home job: if you have done this kind of work before
- Ages on any car
- Level: likely: place; general: material, ages, notice, look, ignored, urgency, home

### Number plate lamp seals and lenses (`plateLampSeals`)
- **number plate light seal** · card `plateLamps` · Rubber gasket, clear plastic
- Age: The gasket flattens and water rusts the contacts; the lens turns brown.
- You notice: A dim or dead number plate light.
- Look: Side lights on: both should be clear and white.
- If ignored: A dead lamp counts against you at the MOT.
- When convenient · home job: yes
- Honda: 34103S60003 (gasket), 34101S60013 (lens)
- Ages on any car · ukp, mot4
- Level: certain: place, numbers; likely: urgency; general: material, ages, notice, look, ignored, home

### Bumper clips and side brackets (`bumperClips`)
- **bumper clips** · card `rearBumper` · Along the bumper edges, above all at the wheel arches. · Plastic
- Age: They snap in the cold or after a light knock.
- You notice: A bumper edge that stands out at the wheel arch, or a rattle.
- Look: Push the edge of the bumper by the wheel arch: it should click home and stay.
- If ignored: An insecure bumper is an MOT fail, and it can come off.
- Soon · home job: yes
- Honda: 91503SZ3003 (bumper clip), 91503SZ5003 (bumper face clip), 71505SAA000 (rear side bracket)
- **Known on this car:** An owner reports the rear bumper of a 2008 car loose at both wheel arch edges, with broken clips. · cj17583, ukp, mot6
- Level: certain: numbers; likely: place, ages, notice, urgency, home; general: material, look, ignored

### Grille and front bumper clips (`grilleClips`)
- **grille clips** · card `grille` · Along the edges of the grille. · Plastic
- Age: The tabs snap.
- You notice: A buzz or a gap at the front.
- Look: Press along the grille and the top edge of the bumper.
- If ignored: A loose part can fly off.
- When convenient · home job: yes
- Honda: 91503S7A003 (grille clip), 91503SZ3003 (bumper clip)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Door mirror gears, covers and glass clips (`mirrorFold`)
- **wing mirror** · card `mirrors` · Plastic
- Age: The small gears strip, the glass clips snap and the paint peels.
- You notice: Clicking or whirring when the ignition goes on, shaky glass, or flaking paint on the mirror arm.
- Look: Turn the ignition on and listen at each mirror. Press the glass lightly at its edge.
- If ignored: A blurred or missing view. A loose mirror counts at the MOT.
- When convenient · home job: if you have done this kind of work before
- **Known on this car:** An owner reports endless clicking from a power-folding mirror. Paint flaking off the mirror arms is common on light blue cars. · cj16853, cj110, mot3
- Level: certain: place; likely: ages, notice; general: material, look, ignored, urgency, home

### Fuel flap spring and grommet (`flapHinge`)
- **fuel flap catch** · card `fuelFlap` · Plastic and rubber
- Age: The catch and spring turn brittle.
- You notice: A flap that will not pop open or stay shut.
- Look: Work the release while someone presses the flap.
- If ignored: You cannot fill up.
- When convenient · home job: yes
- Honda: 74490SAA003 (fuel flap grommet)
- Ages on any car · ukp
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Black film on the door frames (`blackTape`)
- **door frame tape** · **no card**, beside `doorFR` · On the window frames between the side doors. · Plastic film
- Age: The sun makes it bubble and peel.
- You notice: Peeling or bubbled black film beside the windows.
- Look: Look at the black frames between the front and rear windows.
- If ignored: Only looks, unless rust starts below.
- When convenient · home job: if you have done this kind of work before
- Honda: 67324SAA023ZB (front right film set), 67364SAA023ZB (front left film set), 67824SAA003ZB (rear right film set), 67864SAA003ZB (rear left film set)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Radiator and condenser mounting rubbers (`radiatorRubbers`)
- **radiator bushes** · card `radiator` · Top and bottom of the radiator. · Rubber
- **Safety:** The fans can start by themselves, even with the engine off.
- Age: They harden and shrink.
- You notice: A buzz or shake at the front when the fans run.
- Look: Engine off and cold: rock the top of the radiator. It should be cushioned, not loose.
- If ignored: The radiator's plastic tanks take the shaking and can crack.
- When convenient · home job: if you have done this kind of work before
- Honda: 74172SR3000 (radiator cushion), 74173SJ4000 (radiator cushion), 80107SCC003 (condenser mount), 80175SAA003 (condenser mount)
- Ages on any car · ukp
- Level: certain: numbers; likely: place, material; general: ages, notice, look, ignored, urgency, home

### Air conditioning drain hose (`hvDrainHose`)
- **aircon drain** · card `hvDrain` · Rubber
- Age: It blocks with dirt, or slips off its spout.
- You notice: Clear water with no smell on the front carpet after using the air conditioning, or a slosh behind the dash in corners.
- Look: On a warm day, run the air conditioning for ten minutes parked: water should drip under the middle of the car.
- If ignored: Wet carpet and a musty smell.
- Soon · home job: if you have done this kind of work before
- Honda: 80271SAA900 (drain hose), 80272SAA901 (clamp)
- Ages on any car · ukp, cj10892
- Level: certain: place, numbers; likely: material; general: ages, notice, look, ignored, urgency, home

### Foam on the heater flaps and ducts (`hvFoams`)
- **heater flap foam** · card `hvFlaps` · Inside the heater, behind the dash. · Foam
- Age: It crumbles.
- You notice: Black crumbs from the vents, a hiss behind the dash, or air from the wrong outlet.
- Look: Hold a white cloth over a vent with the fan on full.
- If ignored: Weaker heating and demisting.
- When convenient · home job: no, leave it to a garage
- Ages on any car
- Level: likely: place; general: material, ages, notice, look, ignored, urgency, home

### Heater control cables and knobs (`hvCableClips`)
- **heater cables** · card `hvCables` · Steel cable in plastic, plastic clips and knobs
- Age: The clips snap, and the knobs crack on their shafts.
- You notice: A knob that turns with no effect, stops halfway or feels stiff.
- Look: Turn each knob from end to end and listen for the flap moving behind the dash.
- If ignored: No heat or no demisting.
- When convenient · home job: if you have done this kind of work before
- Honda: 79680SAA003 (temperature cable), 79685SAA003 (air direction cable), 79675SAA003 (fresh air cable), 79581SAA003ZD (knob)
- Ages on any car · ukp, cj17300
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Pollen filter and its lid (`pollenSeal`)
- **cabin filter** · card `hvFilter` · Paper and foam in a plastic tray
- Age: It clogs, gets damp and smells; the lid's catches snap.
- You notice: Weak airflow, a musty smell and windows that mist.
- Look: Drop the glovebox and slide the tray out: a black or damp filter is due.
- If ignored: Poor demisting.
- When convenient · home job: yes
- Honda: 80291SAA506HE (pollen filter), 80292SAAJ01 (lid with tray)
- **Known on this car:** Owners cured or greatly eased misting by changing a black filter. · cj3046, cj6800, ukp
- Level: certain: place, numbers; likely: notice, home; general: material, ages, look, ignored, urgency

### Small stop pads on the brake and clutch pedals (`pedalStopPads`)
- **pedal stoppers** · card `pedals` · High up on the pedal arms, where they press the switches. · Soft plastic
- **Safety:** Do not drive with brake lights that are stuck on or off.
- Age: It turns brittle and crumbles, so the switch it presses stays out.
- You notice: Brake lights that stay on and flatten the battery, crumbs of plastic in the driver's footwell, or cruise and starter faults on cars that have those switches.
- Look: Park facing away from a wall at dusk with your foot off the pedals: the brake lights must be off.
- If ignored: A flat battery, and drivers behind cannot tell when you brake.
- Soon · home job: if you have done this kind of work before
- Honda: 46505SA5000 (pedal stop pad), 46505SA7000 (pedal stop pad), 46905SK7000 (clutch pedal stop)
- Ages on any car · ukp, mot4
- Level: certain: numbers; likely: place, urgency; general: material, ages, notice, look, ignored, home

### Brake and clutch pedal rubbers (`pedalRubbers`)
- **pedal rubbers** · card `pedals` · Rubber
- Age: They wear smooth, split and slip off.
- You notice: A foot that slides, above all with wet shoes.
- Look: Look at both pads: the ribs should still show and the edges grip the steel.
- If ignored: Your foot can slip off the brake.
- Soon · home job: yes
- Honda: 46545538010 (pedal rubber)
- Ages on any car · ukp
- Level: certain: place, numbers; likely: material; general: ages, notice, look, ignored, urgency, home

### Pedal pivot bushes (`pedalBushes`)
- **clutch pedal bushes** · card `pedals` · At the pedals' pivot. · Plastic
- Age: They dry out and wear.
- You notice: A squeak or side play in the pedal.
- Look: Move the pedal from side to side by hand.
- If ignored: More noise and a sloppy pedal.
- When convenient · home job: if you have done this kind of work before
- Honda: 46911SD4930 (pedal pin bush), 46981SR3930 (clutch spring bush), 46982SAA003 (clutch spring bush)
- Ages on any car · ukp, cj9264
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Gear lever gaiter (`gearGaiter`)
- **gear stick boot** · card `lever` · Imitation leather or cloth on a plastic frame
- Age: It cracks and splits at the folds, and the frame's clips snap.
- You notice: A torn gaiter, or more road noise at the lever.
- Look: Look at the folds with the lever in fourth.
- If ignored: Only looks and a little noise.
- When convenient · home job: yes
- Honda: 83414SAA003ZC (gaiter)
- Ages on any car · ukp
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Handbrake cover and lever button (`handbrakeCover`)
- **handbrake trim** · card `console` · On the handbrake lever. · Plastic
- **Safety:** If the lever does not lock, do not trust it. Park in gear.
- Age: The cover's tabs snap and the button gets sticky.
- You notice: A loose cover, or a button that does not spring back.
- Look: Press the button with the lever up a little: it should spring out by itself.
- If ignored: A button that sticks can keep the lever from locking.
- Soon · home job: if you have done this kind of work before
- Honda: 83442SAA003ZA (cover)
- Ages on any car · ukp, haynes
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Console, cup holders and lids (`consoleBits`)
- **cup holder** · card `console` · Plastic
- Age: Thin flaps and clips snap.
- You notice: A loose or rattling console, or a cup that wobbles.
- Look: Press on the console's sides and listen for a creak.
- If ignored: Only noise.
- When convenient · home job: yes
- Honda: 91560SAAJ01 (console clip), 83402SAA003ZA (console cap)
- Ages on any car · ukp
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Glovebox stays and rubber stops (`gloveboxStops`)
- **glovebox stops** · card `glovebox` · Plastic and rubber
- Age: The stay cracks and the stops fall out.
- You notice: A lid that drops hard, sits crooked or rattles.
- Look: Open the lid slowly: it should stop by itself and shut flush.
- If ignored: It can break off its hinge.
- When convenient · home job: yes
- Honda: 77511SAA003 (stay), 77506SAA003 (stop), 77507SAA003 (stop B), 66418SA5000 (lid stop)
- Ages on any car · ukp
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Dash panel clips and vents (`dashClips`)
- **dash rattle** · card `dash` · Behind the edges of the dash panels. · Plastic
- **Safety:** Do not pull at panels near the airbags.
- Age: The clips and vent fins turn brittle.
- You notice: A buzz or tick from the dash on rough roads, worse in the cold, or a vent that will not stay where you point it.
- Look: Press on the dash panels one at a time while the noise is there.
- If ignored: Only noise.
- When convenient · home job: yes
- Honda: 77205S0XA01 (clip), 90666S84A01 (clip)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Pillar and boot trim clips (`trimClipsPillar`)
- **trim clips** · card `cabinTrim` · Behind the pillar and boot trims. · Plastic
- **Safety:** Belt and airbag parts sit behind some of these trims. Do not pull at the pillars.
- Age: They snap when the trim is pulled, or go loose.
- You notice: A buzz from a pillar or the back of the car.
- Look: Press on each trim while someone drives over a rough road.
- If ignored: Only noise.
- When convenient · home job: if you have done this kind of work before
- Honda: 91560S84A11 (pillar trim clip), 91550S50000ZL (boot trim clip)
- Ages on any car · ukp
- Level: certain: numbers; likely: place; general: material, ages, notice, look, ignored, urgency, home

### Sun visor pivots and clips (`visorClips`)
- **sun visor** · card `sunvisors` · Plastic and foam
- Age: The pivot loses its grip and the clip snaps.
- You notice: A visor that drops in front of your eyes.
- Look: Swing each visor and let go.
- If ignored: It can block your view.
- Soon · home job: yes
- Ages on any car
- Level: certain: place; general: material, ages, notice, look, ignored, urgency, home

### Roof lining cloth (`headliningSag`)
- **sagging roof lining** · card `roofLining` · Cloth glued on a moulded panel
- Age: The foam under the cloth crumbles and it hangs down.
- You notice: Cloth that droops or has brown rings.
- Look: Look for loose cloth, and for stains: a ring means a leak above.
- If ignored: It can block the mirror's view.
- When convenient · home job: if you have done this kind of work before
- Ages on any car
- Level: certain: place; general: material, ages, notice, look, ignored, urgency, home

### Seat belts: webbing and stalks (`beltWebbing`)
- **seat belts** · card `pretensioner` · Woven polyester, plastic stalks
- **Safety:** The front belts have an explosive tensioner. Do not take them apart.
- Age: It frays, stiffens with dirt and returns slowly.
- You notice: A belt that hangs slack or does not wind back.
- Look: Pull each belt right out and look at both edges for cuts and fraying.
- If ignored: A weak belt can fail in a crash. That is an MOT fail.
- Soon · home job: no, leave it to a garage
- Honda: 81450SAAE11ZA (front belt, right), 81850SAAE11ZA (front belt, left)
- Ages on any car · ukp, mot7
- Level: certain: place, numbers; likely: urgency; general: material, ages, notice, look, ignored, home

### Seat knobs, covers and foam (`seatBits`)
- **seat trim** · card `seats` · Plastic and foam
- **Safety:** If the seat slides or the back does not lock, do not drive. There are airbags in the seat sides: do not take the covers off.
- Age: Knobs crack and foam crumbles.
- You notice: A knob that turns without effect, yellow dust under the seat, or a sagging cushion.
- Look: Look under the seat for foam dust.
- If ignored: Discomfort. A seat that will not lock is dangerous.
- When convenient · home job: if you have done this kind of work before
- Honda: 81231S5A013ZC (recline knob, driver's seat), 81631S5A013ZC (recline knob, passenger's seat), 81221S3NJ11ZF (height handle)
- Ages on any car · ukp
- Level: certain: place, numbers; general: material, ages, notice, look, ignored, urgency, home

### Rear seat: foot dampers, bushes and lock covers (`magicSeatBits`)
- **magic seat parts** · card `magic` · On the rear seat's feet and hinges. · Rubber and nylon
- Age: The dampers fall off and the bushes wear.
- You notice: A squeak or knock from the rear seat with nobody in it.
- Look: Fold each seat and look for a missing rubber on its foot.
- If ignored: Only noise.
- When convenient · home job: yes
- Honda: 82118SAAN01 (foot damper), 82241SAA003 (nylon bush), 90535S2K003 (cushion bush), 82194SAA003 (cover damper)
- **Known on this car:** An owner cured squeaks from the back by adjusting the seat, door and tailgate strikers. · ukp, cj16072
- Level: certain: numbers; likely: place, notice; general: material, ages, look, ignored, urgency, home

### Parcel shelf pegs (`parcelShelf`)
- **parcel shelf** · **no card**, beside `bootTrim` · Behind the rear seats, over the boot. · Plastic
- Age: The pegs snap or jam.
- You notice: A rattle behind the rear seats, or a shelf that will not come out.
- Look: Take the shelf out for one trip and see if the noise goes.
- If ignored: Only noise.
- When convenient · home job: yes
- **Known on this car:** One owner could not get the shelf out of a 2007 car without a mechanic. · cj17831
- Level: likely: place, notice; general: material, ages, look, ignored, urgency, home

### Steering wheel covering (`steeringWheelCover`)
- **steering wheel** · card `steering` · Soft plastic or leather
- **Safety:** The driver's airbag is in the wheel. Do not take the wheel off yourself.
- Age: It wears shiny, peels or goes sticky.
- You notice: A sticky or peeling rim.
- Look: Look at the top of the rim.
- If ignored: Only grip and looks.
- When convenient · home job: no, leave it to a garage
- Ages on any car
- Level: certain: place; general: material, ages, notice, look, ignored, urgency, home

## Parts with no card yet

- Breather hoses and PCV grommet (`breatherHoses`): beside `intake`. Between the breather cover on the block, the PCV valve, the intake and the air cleaner.
- Shield between radiator and engine (`condenserCover`): beside `radiator`. Upright plastic panel behind the radiator.
- Engine cover mounting rubbers (`engineCoverRubbers`): beside `valveCover`. Under the plastic cover on the engine, if it is fitted.
- Sealer in the roof gutter and rear seams (`roofSeam`): beside `gasStruts`. Rear end of the roof gutter, under the black roof strip, both sides; reported more on the driver's side.
- Black roof gutter strips (`roofStrips`): beside `body`. In the two long grooves along the roof, above the doors.
- Rubber boot and wires at the tailgate hinge (`tailgateLoom`): beside `tailgate`. At the top of the tailgate opening, between roof and lid.
- Rubber boots and wires at the door hinges (`doorLoom`): beside `doorFR`. Between the hinges at the front edge of every side door.
- Rear window lower seal (`rearScreenTrim`): beside `tailgate`. Along the bottom edge of the rear window.
- Windscreen edge trim and bond (`screenTrim`): beside `cowlCover`. Round the edge of the windscreen.
- Rubber seal under the roof aerial (`aerialSeal`): beside `roofLining`. On the roof, under the foot of the aerial.
- Cabin air outlet flaps (`cabinVents`): beside `rearBumper`. Low on the body behind the rear bumper. Not checked on this model.
- Rubber plugs in the floor (`floorPlugs`): beside `frFloor`. In the floor under the carpets and in the spare wheel well.
- Rear wiper: blade, arm cover and spindle seal (`rearWiper`): beside `tailgate`. In the middle of the rear window, at the bottom.
- High brake lamp seal (`highBrakeLamp`): beside `tailgate`. At the top of the tailgate, in the middle.
- Black film on the door frames (`blackTape`): beside `doorFR`. On the window frames between the side doors.
- Parcel shelf pegs (`parcelShelf`): beside `bootTrim`. Behind the rear seats, over the boot.

## Parts that are a small piece of a card, with no mark of their own

- Sealer at the tailgate strut brackets (`strutHoles`): in `gasStruts`. Bolt holes of the tailgate strut brackets, on both sides of the opening.
- Anti-roll bar links (`dropLinks`): in `subframe`. Beside each front strut, between the strut and the end of the bar.
- Door trim clips (`doorTrimClips`): in `doorTrim`. Behind the edges of each door trim.
- Radiator hoses, top and bottom (`radHoses`): in `radiator`. Between the engine and the radiator, one high and one low.
- Small coolant hoses round the throttle and EGR valve (`smallCoolantHoses`): in `throttle`. Round the throttle body and the EGR valve.
- Radiator side tanks (`radEndTanks`): in `radiator`. Both side edges of the radiator.
- Thermostat housing seals (`thermostatSeals`): in `thermostat`. At the gearbox end of the engine head.
- Water pump seal (`waterPumpSeal`): in `waterPump`. Belt end of the engine, driver's side.
- Heater matrix, plastic tanks and pipe seals (`matrixSeals`): in `hvMatrix`. Behind the middle of the dash.
- Valve cover gasket and washers (`valveCoverGasket`): in `valveCover`. Round the edge of the valve cover, on top of the engine.
- Seals round the spark plug wells (`plugTubeSeals`): in `coils`. Below each coil on the engine.
- Oil filler cap seal (`oilCapSeal`): in `oilCap`. Inside the filler cap, on top of the engine.
- Dipstick tube O-ring (`dipstickOring`): in `dipstick`. Where the dipstick tube enters the engine, at the front.
- Oil pan seal, drain washer and small O-ring (`sumpSeal`): in `sump`. Round the oil pan and at its drain plug, under the engine.
- Crankshaft seal, belt end, and timing case sealant (`crankSealFront`): in `chainCase`. Behind the bottom pulley, driver's side.
- Crankshaft seal, gearbox end (`crankSealRear`): in `block`. Between engine and gearbox, hidden.
- O-rings on the cam and crank sensors (`sensorOrings`): in `camSensor`. At the cam sensor and at the crank sensor.
- Rubber joint between air cleaner and throttle (`intakeJoint`): in `throttle`. Between the air cleaner and the throttle body.
- Purge hoses (`purgeHoses`): in `purgeValve`. At the purge valve, under the bonnet.
- Intake manifold and throttle seals (`intakeGaskets`): in `intake`. Where the manifold and throttle body bolt on, front of the engine.
- Air cleaner mounting rubbers and clips (`airboxRubbers`): in `airbox`. Under and beside the air cleaner.
- Air intake duct (`intakeDuct`): in `airbox`. From the front panel to the air cleaner.
- Fuel feed, filler and breather hoses (`fuelHoses`): in `tank`. From the filler behind the rear wing to the tank, and at the fuel rail on the engine.
- Fuel pump seal on top of the tank (`fuelPumpSeal`): in `tank`. On top of the tank, under the cabin floor.
- Injector O-rings and rail seals (`injectorSeals`): in `injectors`. At each injector, front of the engine.
- Belt idler pulley (`beltIdler`): in `belt`. In the belt's path, driver's side of the engine.
- Rubber ring in the crankshaft pulley (`crankPulleyRubber`): in `pulley`. Bottom pulley, driver's side.
- Engine mount, driver's side (`mountRight`): in `engineMount`. By the driver's side wing, at the timing chain end.
- Gearbox mount, passenger's side (`mountLeft`): in `engineMount`. Below the battery tray, on the gearbox.
- Rear engine mount (`mountRear`): in `engineMount`. Low behind the engine, on the subframe.
- Front lower mount (stopper) (`mountFront`): in `engineMount`. Low at the front, passenger's side.
- Clutch hose and reservoir hose (`clutchHose`): in `clutchFluid`. From the bulkhead to the gearbox.
- Clutch master cylinder seals (`clutchMaster`): in `clutchFluid`. On the bulkhead behind the clutch pedal.
- Anti-roll bar bushes (`arbBushes`): in `subframe`. Low down behind the engine, where the bar is clamped to the subframe.
- Lower arm bushes (`lowerArmBushes`): in `lowerArm`. Two on each front arm, where it meets the subframe and body.
- Lower ball joint boot (`ballJointBoot`): in `lowerArm`. Outer end of each lower arm, at the foot of the hub.
- Track rod end boots (`trackRodBoot`): in `rack`. Where each steering rod meets the hub.
- Steering rack boots (`rackBoots`): in `rack`. At each end of the steering rack.
- Steering column boot at the bulkhead (`columnBoot`): in `rack`. Round the steering shaft at the floor, by the pedals.
- Strut top mounts (`strutTop`): in `strut`. Top of each front strut, seen under the bonnet.
- Strut top bearings (`strutBearing`): in `strut`. Under the top mount of each front strut.
- Front bump stops and dust covers (`bumpStops`): in `strut`. Inside each front spring.
- Damper oil seals, front and rear (`damperSeals`): in `strut`. At the rod end of all four dampers.
- Rear damper bushes and top rubbers (`rearDamperBushes`): in `rearSpring`. Bottom and top ends of each rear damper.
- Rear spring rubbers (`rearSpringRubbers`): in `rearSpring`. Upper end of each rear spring.
- Rear axle beam bushes (`rearBeamBushes`): in `rearBeam`. Front end of each arm of the rear axle.
- Brake hoses (`brakeHoses`): in `brakePipes`. Behind each front wheel and at each end of the rear axle.
- Plastic coat and clips on the rear brake pipes (`brakePipeCoat`): in `brakePipes`. Near the rear axle, just before the hoses.
- Front caliper: piston boot and slider boots (`caliperBootsF`): in `brakeF`. Inside each front wheel.
- Rear caliper: piston boot and slider boots (`caliperBootsR`): in `brakeR`. Inside each rear wheel.
- Brake master cylinder seals (`masterSeals`): in `servo`. Below the brake fluid reservoir.
- Brake servo vacuum hose (`servoHose`): in `servo`. From the servo to the intake manifold.
- Bleed screw caps (`bleedCaps`): in `brakeF`. On the back of each caliper.
- Handbrake cables: sleeves, boots and guides (`handbrakeCables`): in `handbrake`. From the lever under the floor to each rear caliper.
- ABS sensor leads and rubber grommets (`absWiring`): in `absFront`. From each hub to the body.
- Rear hub caps and wheel bearing seals (`hubCap`): in `brakeR`. In the middle of each rear hub.
- Exhaust hangers (`exhaustHangers`): in `exhaust`. Along the exhaust under the floor and at the rear silencer.
- Exhaust joint gaskets (`exhaustGasket`): in `exhaust`. At the exhaust's joints under the floor.
- Clips on the fuel and brake lines under the floor (`lowerPipeClips`): in `brakePipes`. Along the floor.
- Rear lamp gaskets (`tailLampGasket`): in `tailLamps`. Behind each rear lamp.
- Tailgate seal (`tailgateSeal`): in `tailgate`. Round the tailgate opening.
- Plastic sheets inside the doors (`doorMembrane`): in `doorTrim`. Behind the trim of all four doors.
- Window strips along the doors (`windowStrips`): in `doorFR`. Along the foot of each side window.
- Driver's window switch and its water guard (`windowSwitch`): in `doorTrim`. On the driver's door trim.
- Clips on the door lock rods (`doorLockRods`): in `doorLatch`. Inside each door.
- Inside door grips and covers (`doorGrip`): in `doorTrim`. On the inside of each door.
- Tailgate rubber stops (`gateStops`): in `tailgate`. On the edges of the tailgate.
- Rubber grommets in the bulkhead (`bulkheadGrommets`): in `hvAcPipes`. Where pipes and wires pass from the engine bay into the cabin.
- Wiper linkage: plastic sockets and mounting rubbers (`wiperLinkage`): in `wiperMotor`. Below the scuttle cover.
- Washer hoses and joints (`washerHoses`): in `washerBottle`. From the bottle to the bonnet, and through the car to the tailgate.
- Washer pump grommets and bottle seals (`washerPumpSeals`): in `washerBottle`. Low on the washer bottle, behind the bumper.
- Washer jets (`washerJets`): in `cowlCover`. Front ones at the bonnet; rear one at the top of the rear window.
- Headlamp seals and the rubber cover behind the bulb (`headlampSeals`): in `headlightBulb`. Behind each headlamp, round the bulb plug.
- Bulb holders and plugs in the rear lamps (`lampHolders`): in `tailLamps`. Behind each rear lamp.
- Bumper clips and side brackets (`bumperClips`): in `rearBumper`. Along the bumper edges, above all at the wheel arches.
- Grille and front bumper clips (`grilleClips`): in `grille`. Along the edges of the grille.
- Radiator and condenser mounting rubbers (`radiatorRubbers`): in `radiator`. Top and bottom of the radiator.
- Foam on the heater flaps and ducts (`hvFoams`): in `hvFlaps`. Inside the heater, behind the dash.
- Small stop pads on the brake and clutch pedals (`pedalStopPads`): in `pedals`. High up on the pedal arms, where they press the switches.
- Pedal pivot bushes (`pedalBushes`): in `pedals`. At the pedals' pivot.
- Handbrake cover and lever button (`handbrakeCover`): in `console`. On the handbrake lever.
- Dash panel clips and vents (`dashClips`): in `dash`. Behind the edges of the dash panels.
- Pillar and boot trim clips (`trimClipsPillar`): in `cabinTrim`. Behind the pillar and boot trims.
- Rear seat: foot dampers, bushes and lock covers (`magicSeatBits`): in `magic`. On the rear seat's feet and hinges.

## Sources

- `cj245` Club Jazz, topic 245: water in the boot. This generation, UK owners. The posts that give a year are for a 2003 car. https://clubjazz.org/forum/index.php?topic=245.0
- `beardmore` Beardmore Bros: Honda Jazz, water in the spare wheel well. This generation; year not given on the page. https://www.beardmorebros.co.uk/website%20pages/jazz_leak.html
- `mot1` MOT inspection manual, section 1, brakes. Any car. https://www.gov.uk/guidance/mot-inspection-manual-for-private-passenger-and-light-commercial-vehicles/1-brakes
- `mot2` MOT inspection manual, section 2, steering. Any car. https://www.gov.uk/guidance/mot-inspection-manual-for-private-passenger-and-light-commercial-vehicles/2-steering
- `mot5` MOT inspection manual, section 5, axles, wheels, tyres and suspension. Any car. https://www.gov.uk/guidance/mot-inspection-manual-for-private-passenger-and-light-commercial-vehicles/5-axles-wheels-tyres-and-suspension
- `mot6` MOT inspection manual, section 6, body and structure. Any car. https://www.gov.uk/guidance/mot-inspection-manual-for-private-passenger-and-light-commercial-vehicles/6-body-structure-and-attachments
- `ukp` Honda parts list for this exact car (research/parts_uk.csv). This car.  (read: local file)
- `mot3` MOT inspection manual, section 3, visibility. Any car. https://www.gov.uk/guidance/mot-inspection-manual-for-private-passenger-and-light-commercial-vehicles/3-visibility
- `mot4` MOT inspection manual, section 4, lamps and electrical. Any car. https://www.gov.uk/guidance/mot-inspection-manual-for-private-passenger-and-light-commercial-vehicles/4-lamps-reflectors-and-electrical-equipment
- `mot7` MOT inspection manual, section 7, other equipment. Any car. https://www.gov.uk/guidance/mot-inspection-manual-for-private-passenger-and-light-commercial-vehicles/7-other-equipment
- `mot8` MOT inspection manual, section 8, nuisance. Any car. https://www.gov.uk/guidance/mot-inspection-manual-for-private-passenger-and-light-commercial-vehicles/8-nuisance
- `haynes` Haynes: common Honda Jazz problems, 2001 to 2008. This generation. https://uk.haynes.com/blogs/tips-tutorials/honda-jazz-mk1-common-problems-2001-2008
- `cj17532` Club Jazz, topic 17532: air filter box and resonator rattling. Jazz, year not given; one owner. https://clubjazz.org/forum/index.php?topic=17532.0
- `cj18179` Club Jazz, topic 18179: splash shield between radiator and engine. 2003 Jazz; one owner. https://clubjazz.org/forum/index.php?topic=18179.0
- `cj18219` Club Jazz, topic 18219: swollen ignition coils. Jazz with eight coils; one owner, run on ethanol fuel for years, so not a normal case. https://clubjazz.org/forum/index.php?topic=18219.0
- `cj18345` Club Jazz, topic 18345: rust, failed MOT. This generation, year not given; one car. https://clubjazz.org/forum/index.php?topic=18345.0
- `cj18368` Club Jazz, topic 18368: rust and MOT advisories. This generation, year not given; one car. https://clubjazz.org/forum/index.php?topic=18368.0
- `cj9264` Club Jazz, topic 9264: squeaky clutch pedal. This generation; several owners. https://clubjazz.org/forum/index.php?topic=9264.0
- `cj17609` Club Jazz, topic 17609: air conditioning pipe with a pinhole. One owner, year not given. https://clubjazz.org/forum/index.php?topic=17609.0
- `cj2287` Club Jazz, topic 2287: knocking noise from the front. 2006 automatic 1.4 and others; the cause was found by taking off each link in turn. https://clubjazz.org/forum/index.php?topic=2287.0
- `cj12121` Club Jazz, topic 12121: known issues on this generation. UK owners; page 2 names the drop links. https://clubjazz.org/forum/index.php?topic=12121.0
- `cj18319` Club Jazz, topic 18319: front drop links. This generation; one car. https://clubjazz.org/forum/index.php?topic=18319.0
- `cj6411` Club Jazz, topic 6411: suspension arm rubber bush. This generation; one MOT advisory. https://clubjazz.org/forum/index.php?topic=6411.0
- `cj18207` Club Jazz, topic 18207: lower arms, brands. 2006 car, and one owner's replacement arms. https://clubjazz.org/forum/index.php?topic=18207.0
- `cj8166` Club Jazz, topic 8166: MOT fail, strut upper mount. 2002 car; owners say the test was wrong. https://clubjazz.org/forum/index.php?topic=8166.0
- `cj10010` Club Jazz, topic 10010: stiff steering and poor self-centring. 2005 Fit 1.4; forum diagnosis, no confirmed end. https://clubjazz.org/forum/index.php?topic=10010.0
- `cj17796` Club Jazz, topic 17796: creaking steering. 2007 Jazz; one owner, another reply. https://clubjazz.org/forum/index.php?topic=17796.0
- `cj438` Club Jazz, topic 438: stiff or notchy power steering. 2007 cars and others. https://clubjazz.org/forum/index.php?topic=438.0
- `cj18493` Club Jazz, topic 18493: rear axle bushes. 2005 Jazz 1.4 i-DSI with a creak; replies about other cars of the family. https://clubjazz.org/forum/index.php?topic=18493.0
- `cj12445` Club Jazz, topic 12445: caliper slider pin boots. This generation; one owner. https://clubjazz.org/forum/index.php?topic=12445.0
- `cj18677` Club Jazz, topic 18677: rear caliper replacement. 21-year-old car; one owner. https://clubjazz.org/forum/index.php?topic=18677.0
- `cj5246` Club Jazz, topic 5246: rear brake binding. 2006 car; caliper replaced. https://clubjazz.org/forum/index.php?topic=5246.0
- `cj12753` Club Jazz, topic 12753: front caliper replacement. 2007 car, little used. https://clubjazz.org/forum/index.php?topic=12753.0
- `cj18413` Club Jazz, topic 18413: screeching from the wheels. 2004 car; seized rear caliper found. https://clubjazz.org/forum/index.php?topic=18413.0
- `cj17348` Club Jazz, topic 17348: wheel bearing noise. This generation. https://clubjazz.org/forum/index.php?topic=17348.0
- `cj65` Club Jazz, topic 65: weak handbrake with rear discs. 2005 car and others. https://clubjazz.org/forum/index.php?topic=65.0
- `cj18468` Club Jazz, topic 18468: rear right clunk. Jazz, year not given; cause not confirmed. https://clubjazz.org/forum/index.php?topic=18468.0
- `cj304` Club Jazz, topic 304: rear wheel bearings. Cars of 2002 to 2006; owners think later ones have another design. https://clubjazz.org/forum/index.php?topic=304.0
- `cj3271` Club Jazz, topic 3271: water in spare wheel well. 2004 car and others. https://clubjazz.org/forum/index.php?topic=3271.0
- `cj9460` Club Jazz, topic 9460: pool of water in boot. 2003 cars and others. https://clubjazz.org/forum/index.php?topic=9460.0
- `cj10892` Club Jazz, topic 10892: damp passenger footwell. Year not given; source of the water not found in the end. https://clubjazz.org/forum/index.php?topic=10892.0
- `cj17599` Club Jazz, topic 17599: drainage hole location. Year not given; advice, no confirmed end. https://clubjazz.org/forum/index.php?topic=17599.0
- `cj3046` Club Jazz, topic 3046: windows steaming up. This generation; several owners. https://clubjazz.org/forum/index.php?topic=3046.0
- `cj6800` Club Jazz, topic 6800: condensation. This generation; several owners. https://clubjazz.org/forum/index.php?topic=6800.0
- `cj17374` Club Jazz, topic 17374: misting on a 2005 car. 2005 car; no confirmed end. https://clubjazz.org/forum/index.php?topic=17374.0
- `cj17583` Club Jazz, topic 17583: rear bumper fixing. 2008 car. https://clubjazz.org/forum/index.php?topic=17583.0
- `cj1849` Club Jazz, topic 1849: tailgate handle problem. 2002 and 2007 cars, and others. https://clubjazz.org/forum/index.php?topic=1849.0
- `cj17883` Club Jazz, topic 17883: rear wiper arm. Year not given. https://clubjazz.org/forum/index.php?topic=17883.0
- `cj8157` Club Jazz, topic 8157: rear washer jet not working. 2008 car. https://clubjazz.org/forum/index.php?topic=8157.0
- `cj2928` Club Jazz, topic 2928: windscreen washers not working. 2004 car. https://clubjazz.org/forum/index.php?topic=2928.0
- `cj9309` Club Jazz, topic 9309: washer jets clogged. 2006 car and others. https://clubjazz.org/forum/index.php?topic=9309.0
- `cj16853` Club Jazz, topic 16853: wing mirror clicking. One owner, year not given. https://clubjazz.org/forum/index.php?topic=16853.0
- `cj110` Club Jazz, topic 110: missing wing mirror paint. This generation, mostly light blue cars. https://clubjazz.org/forum/index.php?topic=110.0
- `cj5066` Club Jazz, topic 5066: recall on driver's door switch. This generation. https://clubjazz.org/forum/index.php?topic=5066.0
- `cj17886` Club Jazz, topic 17886: rust under the door rubber. Year not given; another reply is about a 2013 car. https://clubjazz.org/forum/index.php?topic=17886.0
- `cj16072` Club Jazz, topic 16072: squeaks from the back, solved. Year not given. https://clubjazz.org/forum/index.php?topic=16072.0
- `cj2507` Club Jazz, topic 2507: faulty door locks. 2002 car, basic model. https://clubjazz.org/forum/index.php?topic=2507.0
- `windowRecall` Autocar and Parkers, 2010: Honda Jazz recall, driver's window switch. UK cars made 2002 to 2008. https://www.parkers.co.uk/car-advice/2010/Honda-Jazz-recall/ (read: search summary only)
- `ventsHJ` Honest John, Ask HJ: Leaky Jazz. A Jazz, generation not checked. https://www.honestjohn.co.uk/askhj/answer/24370/leaky-jazz (read: search summary only)
- `largus` L'argus, 2011: rust on Honda Jazz and Civic. Jazz of 2002 to 2006, France. https://www.largus.fr/actualite-automobile/honda-jazz-et-civic-defaut-de-corrosion-960378.html
- `ifixit` iFixit: 2008 Honda Fit inner door grip replacement. 2008 Fit, North America; same doors, other trim. https://www.ifixit.com/Guide/2008+Honda+Fit+Inner+Door+Grip+Replacement/160885
- `cj6519` Club Jazz, topic 6519: electric window problem. This generation; one window, cause not confirmed. https://clubjazz.org/forum/index.php?topic=6519.0
- `cj17893` Club Jazz, topic 17893: rear window seal. Year not given. https://clubjazz.org/forum/index.php?topic=17893.0
- `cj17300` Club Jazz, topic 17300: 2003 car, heater knob will not turn fully. 2003 car, after a radio was fitted. https://clubjazz.org/forum/index.php?topic=17300.0
- `cj17831` Club Jazz, topic 17831: cannot remove parcel shelf. 2007 car. https://clubjazz.org/forum/index.php?topic=17831.0
- `passmot` passyourmot.co.uk: Honda Jazz of 2008, MOT failures by group. Jazz registered in 2008, both generations possible. https://passyourmot.co.uk/make/honda/jazz/vintage/2008/
- `numbers` Project number list (src/data/numbers.ts), from Honda's UK gearbox pages for this car. This car.  (read: local file)
