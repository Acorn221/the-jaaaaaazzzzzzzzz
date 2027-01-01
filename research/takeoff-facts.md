# Facts for "Take a part off": the next 23 parts

Written 31 December 2026 for the owner of the take-off mode. It covers the parts after front bumper, headlamp, rear bumper, rear lamp, battery and inner glovebox. All steps are in our own words.

## How to read the lines
Every fact ends in `[source | level | car]`. No tag on a sub-line means: same as the line above.

Sources
- **HM key**: Honda workshop manual, third-party copy, page key as saved on disk. Car: Jazz for Europe, 2002 to 2005 edition. NOT confirmed for 2008. Many pages are drawn for left-hand drive.
- **HM-old key**: same, but the page is for the engine with a throttle cable ("without ETCS"). Our car has an electronic throttle, so hoses and plugs around the throttle differ.
- **UKP**: UK parts list for this car. It gives numbers, not safe quantities.
- **USP**: US parts list, 2008 Fit GD3, 1.5, left-hand drive. Quantities come from here.
- **AII nnnnn**: Honda's fitting sheets for US accessories, 2008 Fit. **Metra**: aftermarket radio kit sheet, US Fit 2007-2008.
- **FF nnnnn**: owners on fitfreak.net, topic number, US cars mostly. **CJ nnnnn**: owners on clubjazz.org, UK, topic number.
- **MODEL**: read from this project's 3D model or mark file. **T** / **N**: `torques.ts` / `numbers.ts`, with the card name.

Levels: `sourced` (a source for this generation says so), `owner` (an owner's word only: treat as estimated), `derived` (from the model or from two sourced facts), `estimated`, `not known`.

Marks: ids are in `src/data/fixings`. `-R` is the driver's side (z plus), `-L` the passenger's side. x plus is forward, y plus is up. "more" = the source counts more than are marked.

## Rules for all parts
- Never get under a car held by a jack. Use stands on firm level ground, or do not do the part. In a scrapyard use only cars that the yard has put on its own stands or wheels, and ask first. [safety rule of this project]
- Airbags (steering wheel, passenger side of the dash, front seats), belt tensioners in the front belts, A/C pipes, fuel lines, brake hydraulics and loaded springs: no steps. Reason: they can fire, spray, freeze, burn, or take away the brakes. Each part below says where it passes near.
- Dead battery. Works without power: bonnet cable, door keys, all bolts and clips. Does not work: moving glass, parking the wipers. Whether the tailgate opens without power is not settled; see part 15. [derived]
- A donor battery or a jump pack gives power for a moment, but never while airbag plugs are apart. [estimated]
- Torque: where no figure is given, write "no torque found". Do not fill in a usual value.
- After any battery disconnection: radio may ask for a code (see Radio); clock, one-touch window and idle may need setting.
  - Honda's US fitting sheets tell the fitter to have the radio code ready before taking the battery lead off. [AII 37454, AII 37590 | sourced | US 2008 Fit]. Whether the UK 2008 radio asks: not known. An owner of an older 1.3 says it did not. [CJ 2644, search summary only | owner]

---

## 1. Door mirror (R and L)
**First off:** front door trim (part 3). [CJ 13950; FF 53436 | owner | 2009 Jazz; US GD]. No Honda page for the mirror is on disk.

**Fixings**
- 3 nuts, 6 mm thread, with washer, for each mirror. [USP 94071-06080, 6 a car | sourced | US 2008]
- 10 mm socket. [CJ 13950 | owner | 2009 Jazz, next generation]
- Place: a triangle pointing to the front of the door. The front nut is behind a round black plug ahead of the window frame's front edge. The other two are reached through round holes in the door's inner panel. [FF 53436, two owners | owner | US GD]
- Marks: **none**. Torque: none found. [T has no @mirrors]

**Plugs:** one lead, in a ribbed tube, plug inside the door. [USP | sourced | US]. The plug is behind the plastic sheet. [CJ 13950 | owner | 2009 Jazz]. Heated glass exists on this wiring. [HM wiring, see docs-wiring.md | sourced]

**Tools:** 10 mm socket with extension, trim tool, magnet on a stick, string, tape.

**Order**
1. Take the door trim off. [as above]
2. Peel the plastic sheet back at the front only. The glue is sticky: keep it off glass and cloth. [FF 53436 | owner]
3. Undo the plug. Tie a string to the lead before pulling it out, so the new lead can follow. [FF 12073 | owner | UK poster, year not stated]
4. Pull out the round black plug and hold the mirror from outside.
5. Undo the 3 nuts. Stop them falling into the door: magnet, or a little grease in the socket. [FF 53436, CJ 13950 | owner]
6. Lift the mirror away outwards, lead following: out z plus for R, z minus for L. [derived | model]

**Breaks easily:** nuts lost in the door; the round plug; the plastic sheet. On refitting, the lead must follow the big door loom, clear of the glass: one owner's window nearly cut it. [FF 53436 | owner]
**Hands:** 2 useful, one holds the mirror. [estimated]. Under the car: no.
**Dead battery:** not needed to remove. Glass fully up gives most room, but this is not essential. [estimated]
**Check after:** both adjusting directions, heating, lead clear of glass through full travel.
**Used part:** side; same number of wires in the plug; glass not cracked; heated or not; folding by motor or not (both appear in the manual's wiring titles). Take the plug end and compare. Number: not in N. Paint code.
**Not known:** whether the mirror can come off with the trim only half loose; interchange before and after the 2004 facelift.

## 2. Radio
The radio is one piece with the centre panel's face, so the centre panel comes out first.
**First off:** gloveInner; then the passenger's lower cover: `undercover-passenger-1/2`. [HM J26220219291 | sourced]. The manual says 3 clips and draws 2: more 1, in doubt.
The driver's lower cover must be open too, for one of the centre bolts: `undercover-driver-knob`, `undercover-driver-clip`. [same page, step 5]

**Fixings**
- Lower cover of the heater panel: 1 screw `heater-cover-screw`, 2 clips `heater-cover-clip-1/2`, and hooks. [HM J26220219291KDAD01 | sourced]
- Centre panel: 2 bolts from below, 5 x 0.8 mm: `centre-bolt-1/2`. 5 N·m, T @radio. **Loosen only; the manual does not take them out.** [HM KDAD04 | sourced]. Metra: 8 mm heads. [US]
- Centre panel clips: 9 (1 to push out from behind, then 8). [HM KDAD05/06 | sourced]. The last drawing lists 8 + 1 of another kind; we take the one pushed from behind to be one of these, which the page does not say. Marks `centre-clip-1…7`: more 2. Metra counts 7 metal clips on the US panel.
- Radio to panel: 7 screws. [HM J10311113151KDAD01 | sourced]. Marks: **none**.
- Heater panel to centre panel: see part 17.

**Cables and plugs**
- Three heater cables: `hv-cable-recirculation`, `hv-cable-direction` (both reached through the glovebox opening), `hv-cable-temperature` (from under the dash). Unhook the inner wire and the outer sleeve. [HM KDAD03 | sourced]
- Plugs under the panel: 2, and a harness clamp. [HM KDAD01, drawn LHD; KDAD02 RHD]
- Plugs behind the panel: heater panel switch, aerial lead, rear demister switch, radio (20 way); 2 harness clips on the panel's brackets. [HM KDAD06 and text; 20 way from the wiring pages | sourced]. The hazard switch: the page does not name its plug, so look for one more. [not known]

**Tools:** cross-head screwdriver, 8 mm socket, trim tool, short spanner to push the first clip, cloth.

**Order**
1. Ignition off, negative lead off (Metra asks for this; the manual page does not). Note the radio code first if you have it.
2. Inner glovebox, the passenger's lower cover and the driver's lower cover off.
3. Screw out of the lower heater cover, pull the cover down by hand.
4. Undo the 2 plugs and the clamp behind it.
5. Unhook the 3 heater cables. Mark which is which; do not bend them.
6. Loosen the 2 bolts from below.
7. Reach through the glovebox opening and push the nearest clip out from behind with a spanner.
8. Pull the panel straight towards you, a bit at a time. Do not lever on its face. Out: x minus.
9. Undo the plugs and the aerial, take the panel to a table.
10. Take out the 7 screws, lift the radio off the panel.

**Breaks easily:** clips, panel face, cable ends. **Hands:** 1. **Under:** no.
**Passes near:** passenger airbag, above and behind the glovebox. Leave it, and its yellow plug, alone.
**Dead battery:** no trouble.
**Refit:** hook the cables on and adjust them (part 17).
**Check after:** radio, aerial, hazard switch (must work), A/C and rear demister, fan speeds, hot and cold, all air directions.
**Used part:** whole panel with radio fits this dash only; colour; steering wheel buttons; ask for the code or a slip with it. Number: not in N. The faces for cars with automatic heater differ.
**Not known:** whether the UK 2008 radio asks for a code; the right audio fuse (docs-wiring.md is unsure between inside 26 and bonnet 8).

## 3. Front door trim (R and L)
**First off:** nothing.
**Fixings** [HM J16126721401 | sourced | Europe 2002-05, drawn LHD]
- Inner handle: the list says 2 screws, the drawing shows 1 place: `door-front-handle-R/L`. More 1 in doubt. An owner of a 2009 Jazz undid 1. [CJ 13950 | owner]
- Grip cover: 6 upper hooks, 4 lower hooks. No marks. [KDAD03]
- Under the cover: the list says 2 screws, the drawing points at 3 places: `door-front-grip-1/2-R/L`, more 1 in doubt. An owner of a 2009 Jazz undid 3. [KDAD04 looked at; CJ 13950]
- 7 clips round the edge: `door-front-clip-1…7-R/L`. [KDAD05]
- Torque: none found (screws in plastic: hand tight).
**Plugs and rods:** rod of the inner handle; window switch plug (driver's side can have two); rod of the lock knob.
**Tools:** cross-head screwdriver, small flat screwdriver wrapped in tape, forked trim tool.

**Order**
1. Handle screw out. Pull the handle forward, half out, and unhook its rod.
2. Grip cover: start at its lower front edge with the taped screwdriver, then work to the rear.
3. Undo the window switch plug(s).
4. Screws out of the grip.
5. Free the clips with the forked tool, as near to each clip as you can: lower edge and sides first.
6. Lift the panel **up** off the window seal (y plus), then in. Bend it as little as possible. Free the lock knob on the way.
7. Hang nothing on the wires.

**Breaks easily:** clips (buy spare: 91560S84A01), the grip cover's hooks, the handle rod's clip.
**Hands:** 1. **Under:** no. **Dead battery:** no trouble. If the next job is the glass, see part 4 first.
**Passes near:** no airbag in the UK door is known from our sources. The seat has its own side airbag: do not touch the seat's yellow plug.
**Check after:** handle opens the door, lock knob, all window switches, speaker, no rattle; plastic sheet stuck down all round, or water gets in.
**Used part:** N @doorTrim: R 83533SAAE13ZA, L 83583SAAE13ZA. Side, trim colour, electric windows, clips and lower pocket whole.

## 4. Front window regulator with motor (R and L)
**First off:** front door trim (part 3); then the plastic sheet.
**Fixings** [HM J54400020371 | sourced; drawings KBAD01/02 looked at]
- Glass to regulator: 2 bolts 6 x 1.0, **9.8 N·m**: `glass-front-1/2-R/L`.
- Regulator and motor: 7 bolts 6 x 1.0, **8 N·m** (T @windowRegulator): `front-window-1…7-R/L`. Two kinds, keep them apart: 3 are taken out, 4 are only loosened and stay with the regulator. [HM text step 4 + KBAD02]
  - Taken out ("C"): both at the foot of the rail, `front-window-3` and `-4`, and the front one at the top of the rail, `front-window-2`.
  - Loosened ("D"): the 3 round the motor, `front-window-5`, `-6`, `-7`, and by the count the rear one at the top, `front-window-1` (its arrow has no letter in the drawing).
  - [matching letters to marks: derived, by position]. **This corrects our mark note, which says two are loosened and which two is not known.**
**Plugs:** motor plug, 1 harness clip.
**Tools:** 10 mm socket and extension (size of head: estimated), tape or a wedge for the glass, grease.

**Order**
1. Trim off. Peel the sheet back.
2. Plug the window switch in again and move the glass until both glass bolts show in the opening. Unplug.
3. Take the 2 glass bolts out while someone holds the glass. Pull the glass up and out through the window slot. [HM]. Taping it up at the top of the frame instead is common practice, not on the page. [estimated]
4. Undo the motor plug and the harness clip.
5. Take out the 3 bolts, loosen the other 4, hold the regulator and unhook it.
6. Bring regulator and motor out through the big opening in the door: towards the cabin. Out z minus for R, z plus for L. [derived]
**Breaks easily:** glass if it drops; the cable of the regulator kinks; glued sheet.
**Hands:** 2 for the glass. **Under:** no.
**Dead battery: this one matters.** With no power the glass cannot be moved to the opening. Bring a jump pack for the car's battery, or choose a car with that window half down. Feeding the motor straight is possible in principle, but the pins are not given here. If the motor is dead with glass up, reaching the bolts: not known.
**Safety:** sharp panel edges, wear gloves. Never have fingers in the rail when the switch is used.
**Check after:** grease the rail, run the glass slowly, see that it closes evenly, then tighten.
- One-touch (driver): the manual has a reset page, but the procedure itself is not on disk. [HM page title]
- A window supplier's version for Hondas in general: glass down, door open, then four times "ignition off, hold the down switch, ignition on, let go", each within 5 seconds; then glass right down, and hold up until shut and 1 second more. [powerwin.com.au | other public page | no model named]
- A simpler one: right down, right up, hold up 3 seconds more. [twigstechtips | owner | Jazz/Civic, no year]
**Used part:** N @windowRegulator: 72210SAAJ04 R, 72250SAAJ04 L, listed with motor. Side; plug; run it on 12 V before paying.

## 5. Front wiper motor and linkage
**First off:** both wiper arms, bonnet's rear seal, both cowl covers. [HM J54300065721, J18500017471 | sourced]
**Fixings**
- Arm nuts: `wiper-nut-driver`, `wiper-nut-passenger`, **18 N·m** (T @wipers).
- Bonnet rear seal: pulls out of its groove, no clips of its own.
- Cowl covers: along the rear edge 7 clips by the manual, `cowl-rear-1…5`, more 2; at the ends 2, `cowl-end-1/2`; at the front 3, `cowl-front-1/2`, more 1. [HM KBAD01, has its own drawing for right-hand drive]
- Frame to body: 3 bolts, **9.8 N·m** (drawing KBAD02 shows all 3): `wiper-frame-1/2`, more 1.
- Motor to frame: 2 screws `wiper-motor-1/2`; crank nut on the motor spindle **22 N·m** (KBAD03). Crank nut: no mark.
**Plugs and pipes:** motor plug, 5 way; washer hose at the cowl cover.
**Tools:** 10 mm and 12/14 mm sockets (arm nut head: not known), cross-head screwdriver, trim tool, masking tape, marker, grease.

**Order**
1. Wipers in the parked place, ignition off. Mark each blade's place on the glass with tape.
2. Lift the caps, undo the arm nuts, rock each arm loose. Do not lever against the glass.
3. Open the bonnet, pull the rear seal off.
4. Front clips out with a clip tool. Lift the passenger's cover first and unhook it from the driver's. Undo the washer tubes. Then lift the driver's cover.
5. Undo the motor plug.
6. Take out the 3 bolts, lift frame, links and motor out together: up and forward. [direction: derived, model]
7. On the table: mark the crank against the frame, undo the crank nut, then the 2 screws.
**Breaks easily:** cowl clips, cover edges, arm splines, hose end.
**Hands:** 1. **Under:** no.
**Dead battery:** wipers that stopped half way stay there. Mark them where they are, and do not trust that place for refitting.
**Refit:** Honda puts sealant in the groove of the bonnet's rear seal, from end to end. Grease the moving parts. Connect the plug, run the wipers and switch off so the spindles stop in the parked place. Only then fit the arms to the marks.
**Check after:** both speeds, parking, washers, blades clear of the edge and of each other (wet glass), water drains away under the cover.
**Used part:** N @wiperMotor: motor 76505SAAE11, links 76530SAA004 and 76540/76550SAA004; arms N @wipers. Must come from a right-hand-drive car: the frame is handed.

## 6. Ignition coils (8)
**First off:** front row: engine cover. Rear row: nothing, but the harness has to be moved aside. [HM 90A26100034101 | sourced]
**Fixings**
- Engine cover: 2, `engine-cover-1/2`. The drawing shows bolts with a domed head, our mark says nut; the parts list says special bolt with washer 90001PWA000 x2. Suggest changing the mark's wording. No torque found.
- Coils: 1 bolt each, 6 mm: `coil-front-1…4`, `coil-rear-1…4`. **9.8 N·m** (T @coils).
**Plugs:** 1 for each coil.
**Tools:** 10 mm socket and extension (estimated head size), small screwdriver for stiff plug catches.
**Order**
1. Ignition off, engine cold.
2. Front: cover off, up. Rear: free the harness holder from its brackets.
3. Number the coils with tape. Undo a plug: press the catch, pull on the plug and not on the wires.
4. Bolt out, twist the coil a little and pull it straight up along the plug hole.
5. Keep dirt out of the open hole; cover it.
**Breaks easily:** plug catches gone brittle, rubber boot at the coil's foot.
**Hands:** 1. **Under:** no. **Dead battery:** no trouble.
**Passes near:** fuel rail and injectors beside the manifold. Leave them shut.
**Check after:** smooth idle, no engine warning lamp. If a whole row is dead, look at fuses 2 and 24 before buying coils: one owner changed 8 coils and it was the fuses. [CJ 18219 | owner | UK Jazz]
**Used part:** two kinds, 30520PWAS01 (A) and 30521PWAS01 (B). N does not say which row. One other list gives A front and B rear (docs-ecu.md): **conflict not settled, compare with the old coil.**

---

## 7. Air filter housing
**First off:** nothing. [HM-old M3A20336312601 | sourced, for the older engine]
**Fixings**
- Housing: the page gives **12 N·m** for its bolt (T @airbox). It names one, the drawing shows a second on the inlet part. An owner of a 2007/08 US Fit undid two 10 mm bolts, the box standing on soft rubbers. [FF 98562 | owner]. USP: 2 special bolts 6 x 35; and 8 x 20 x2, 8 x 16 x2 which fit the stays or the housing, not known which. Marks: **none**.
- Clamp of the rubber joint to the throttle: 1. [USP 90005-RGA-000 | US]
- Lid: 4 clips in both parts lists, 17217P2J300. [UKP number; USP x4]. A filter maker's photo sheet for the 1.4 of 2007-08 shows 2 to unhook. Marks `air-lid-1/2`; more 2 in doubt.
- Hose clip of the breather hose: 1.
**Plugs and pipes:** breather hose; clean air tube to the front. The older engine has an air temperature plug: our car probably has a blank there. [docs-ecu.md | estimated]
**Tools:** 10 mm socket, cross-head screwdriver, pliers.
**Order**
1. Ignition off, engine cold.
2. Loosen the clamp at the throttle. Slide the breather hose off.
3. Undo any plug on the housing.
4. Undo the housing bolts.
5. Pull the housing off the throttle joint and its rubbers, then lift it. Out: up. [derived; exact path not known]
6. Cover the open throttle with a clean cloth. Count the cloths out again.
**Breaks easily:** lid clips, rubber feet left behind, the rubber joint 17228PWAJ10.
**Hands:** 1. **Under:** no. **Dead battery:** no trouble.
**Bolt mix-up:** an owner put the long air box bolt into the radiator fan's hole and pierced the radiator. Keep them apart. [FF 98562 | owner]
**Check after:** joint fully on and clamped, no whistle, idle steady, filter in the right way.
**Used part:** N @airbox: 17201PWEG10 case set, 17210PWAJ10 lid. Housings for the cable throttle can differ at the joint: compare the opening. Lid clips all there.

## 8. Alternator
**First off:** battery negative lead; airbox; then see the route below.
**Route: two ways, sources differ**
- Honda: intake manifold off. [HM-old 07A14100012901 | sourced, for the older engine]
- Owners of 2007 US Fits: manifold stays. One took off the EGR valve and its two studs, right above the alternator, and it came out easily. Another undid the bottom bolt from below with a long extension and worked it out of the top. Others say the manifold off makes it far easier. [FF 77761, FF 70089 | owner | US 1.5, same layout but not our engine]
- One owner also loosened an A/C pipe and the ABS unit's fixings. **Do not copy that.** The A/C must stay shut and the brake pipes must not move.
- For the take-off mode: give Honda's order, and name the other as "owners say", with no steps. EGR details for our engine: not known.
**Fixings**
- Lock bolt 8 x 1.25: `alternator-lock`, **24 N·m**.
- Mounting bolt 10 x 1.25: `alternator-mount`, **44 N·m**.
- Cable nut 6 x 1.0: `alternator-cable`, **8 N·m**. (all T @alternator)
- Belt adjuster: `alternator-adjust`.
- Manifold's nuts and bolts: no marks for this job checked; torque not found for the manifold.
**Plugs:** 1 plug, 1 thick white cable, 1 harness clamp.
**Tools:** 10, 12 and 14 mm sockets (12 mm deep used by an owner on the lower bolt), long extension, joint, belt gauge or ruler.
**Order**
1. Negative lead off. This matters: the thick cable is live straight from the battery.
2. Clear the way (airbox, then manifold).
3. Loosen lock bolt and mounting bolt, turn the adjuster back, slip the belt off. Draw the belt's path and its direction.
4. Undo plug, cable nut and clamp.
5. Take out the two bolts, lift the alternator out. Out: up. [owner's account; path not proved]
**Breaks easily:** plug catch, cable end, belt; gaskets if the manifold comes off.
**Hands:** 1, 2 are easier. **Under:** the owners' way of reaching the lower bolt is from below: only on stands.
**Passes near:** A/C compressor and its pipes (do not open), fuel rail on the manifold (do not open), coolant hoses to the throttle (cold engine only, catch the spill).
**Refit:** belt under a 98 N push: used belt 5.5 to 8.5 mm, new 3.5 to 5.0 mm (with A/C); run a new belt 5 minutes and measure again. [HM-old A14100022201 | sourced]
**Check after:** charge lamp goes out; about 13.5 to 14.8 V at the battery with the engine running. [voltage: estimated, usual range; no Jazz source]
**Used part:** N @alternator 31100RSH004 (Mitsubishi). 2002 cars had another one, 31100PWA004: do not assume it fits. Pulley must have the same ribs. Turn by hand: no rumble. Ask for a test.

## 9. Starter
**First off:** battery negative, then positive; splash shield. [HM-old 07A46500056901 | sourced, for the older engine]. Shield fixings: `tray-screw-R/L`, `tray-corner-R/L`, `tray-tab-R/L`, and the arch liners' front feet.
**Fixings** (T @starter)
- Bolt 10 x 1.25: `starter-bolt-10`, **44 N·m**.
- Bolt 12 x 1.25: `starter-bolt-12`, **64 N·m**. It goes in from the other side.
- Cable nut 8 x 1.25: `starter-cable`, **9 N·m**. Do not overtighten: an owner cracked the new starter's plastic.
- Heads: an owner of a US Fit used 14 mm and 17 mm for the bolts, 13 mm for the cable nut, 10 mm for the brackets. Another found 12 mm on the old nut. [FF 95672 | owner]
**Plugs:** thick cable under a rubber cap; thin black/white wire.
**Tools:** the sockets above, long extension, swivel joint, breaker bar.
**Order**
1. Battery leads off, negative first. The thick cable comes from the battery, so never start with it connected.
2. Car on stands, shield off.
3. Thin wire off, then the cap back and the cable nut off. (One owner could reach the cable only after the starter was loose.)
4. Undo the two bolts, holding the starter: about 3.3 kg.
5. Take it out. Owners moved a harness bracket, the dipstick tube's bolt and a hose out of the way first. Out: down is likely, not proved. [FF 95672 | owner; direction estimated]
**Breaks easily:** shield clips, the grey plug near it, the plastic round the cable post.
**Hands:** 1, 2 are safer. **Under the car: yes.** Only on proper stands. In a yard: only if the yard has put the car up. One owner reports doing it with only the air box off and hoses moved aside; from above or below is not said. [FF 95672]
**Refit:** cable end with its crimped side facing out. Positive lead first, then negative.
**Check after:** starts cleanly, no grinding, cable cap on, clear of the exhaust.
**Used part:** UK number not known. Match by eye: 9 teeth, two bolts, plug. Whether manual and CVT cars share it: not known. Test on a battery at the yard, starter held firmly.

## 10. Radiator fan
**First off:** airbox, and the coolant bottle, to make room. [FF 98562 | owner | US Fit 2007/08]. No Honda page for the fan alone is on disk. The manual's radiator job, as an owner sums it up: drain, front bumper and beam off, lift the radiator out, then the fans come off it. [CJ 5093 | owner's summary of the manual | GD]
**Which fan:** two stand side by side, one for the radiator and one for the A/C. In the US car the driver's side one, left there, is the radiator's. Whether ours are placed the same way round: **not known, read the number on the shroud.**
**Fixings**
- Two 10 mm-head bolts at the top of each fan; the foot stands on a peg or bolt, no bolts to undo there. [FF 98562 | owner]. USP: 6 x 20 x2 for the radiator fan, 6 x 16 x1.
- Our marks `fan-1…8` give 4 a fan, 2 of them at the foot. **They do not agree with this. Use the top ones only, `fan-1…4`, and check them.** The foot marks `fan-5…8` are in doubt.
- Motor to shroud: 3 screws 4 x 12; fan to motor: 1 nut 5 mm. [USP]. No marks. Torque: none found.
**Plugs:** 2-way plug at each fan, wire held to the shroud with clips.
**Tools:** 10 mm socket, long and short; torch; card to protect the radiator.
**Order**
1. Ignition off **and battery negative off: the fan can start by itself.**
2. Airbox and coolant bottle aside. Radiator cap only when cold.
3. Plug off, wire out of its clips.
4. Slide a sheet of card between fan and radiator.
5. Two top bolts out. Lift the shroud straight up off its foot, clear of the hoses.
6. Out: up for the A/C fan by the owner's account. The radiator fan was only lowered aside. A big hose had to be pushed over. Whether the radiator fan passes upwards with the radiator in place: not known.
**Breaks easily:** radiator fins, plug catches, fan blades.
**Hands:** 1. **Under:** not for the way above, as far as told.
**Passes near:** A/C condenser and pipes just ahead: do not open or lean on them.
**Bolts:** those of the two fans differ in length. A long one can pierce the radiator.
**Check after:** fan turns freely by hand; runs when the engine is hot (or with A/C on); no drip.
**Used part:** N @radiator: fan 19020PMET01, motor 19030PWAJ51, shroud 19015PWAJ51. A/C fan 38611PWAJ01, 38616PWAJ01, 38615PWAJ01. Same plug, blades whole, no wobble.

## 11. Wheel
**First off:** centre cap if it covers the nuts.
**Fixings:** 4 nuts: `wheel-front-1…4-R/L`, `wheel-rear-1…4-R/L`. **108 N·m**, crosswise. [HM 00B20200036401; T @wheel | sourced]
- Thread 12 x 1.5, 19 mm socket: shops say so for other Jazz years, one source says 17 mm. [other public pages | estimated]. Try the socket before you need it.
- Locking nut: possible on any used car. Look for the key in the boot or glovebox first.
**Tools:** wheel brace or 19 mm socket with bar, jack, stands, chocks, torque wrench.
**Order**
1. Firm level ground, handbrake on, in gear, a chock at the opposite wheel.
2. Loosen each nut half a turn while the wheel is on the ground.
3. Lift at the point shown in the car's handbook. Our sources do not prove the exact points. Set a stand. Never reach under on the jack alone.
4. Nuts off, pull the wheel straight off: outwards.
5. Stuck to the hub: tap the tyre from side to side, car on its stand. [estimated]
**Breaks easily:** studs if a nut starts crooked; alloy face.
**Hands:** 1. **Under:** no. **Dead battery:** no trouble; the handbrake is a cable.
**Rear wheel:** the handbrake holds the rear wheels, so chock the front.
**Check after:** nuts seated by hand first, crosswise, then to torque on the ground. Check again after about 50 miles. [distance: estimated, common practice]
**Used part:** 4 holes on 100 mm. SE tyre 185/55R15; the S has 175/65R14. Offset 53 mm is one seller's word. [docs-chassis.md]. Look at the tyre's age code, cracks, buckles on the inner rim. No number was found for the wheel. Whether steel and alloy wheels use the same nuts: not known.

## 12. Pollen filter
Already entered by you. Nothing found that contradicts it. [HM G24100022401 | sourced]
- First: gloveInner. No fixings, the tray pulls straight out towards the seat (x minus).
- Note the arrow for the air direction before the old one comes out.
- Number: 80291SAA506HE, tray 80292SAAJ01. Honda's interval: 30,000 km or 12 months.
- Never swap a used filter: buy new. The tray and its catches are the used part worth taking.

---

## 13. Rear parcel shelf and boot trim
**Shelf**
- The Honda page on disk shows a roller cover, not this car's hard shelf. [HM K0J26273400000KDAD02]. Photos show a hard shelf in the UK car. [see the photo refs of this project]
- A 2007 Jazz owner thread describes a shelf with a sprung bar: pull the front part gently towards you and lift it, then push the end tabs at the rear inwards and lift. The asker could not free it that way. This may be the roller type. [CJ 17831 | owner]
- Cords to the tailgate on the hard shelf: how they clip on is **not known**; owners report lost cord clips. [CJ 14329 | owner, next generation]
- Level for any shelf step: estimated at best. Suggested step: "Unhook the cords from the tailgate, then lift the shelf off its two side rests", with the note that the catch was not proved.
**Fixings of the shelf:** none known. No marks. Used part: check both cords, both pegs, no sag.

**Boot trim** [HM K0J26273400000KDAD02 and J26273400000KDAD03 | sourced, drawings looked at]
Order, and marks:
1. Floor lid: 7 clips at its front edge, `boot-floor-1…7`.
2. Four tie-down hooks, 1 bolt each, 6 x 1.0, **9.8 N·m** (T @bootTrim): `tie-down-1/2-R/L`.
3. Trim across the back of the boot: pull straight up; 4 clips, `rear-trim-1/2-R/L`.
4. Pull the rear door's rubber seal off next to the trim; the trim hooks over the edge below it.
5. Side trim: 2 screws a side, `boot-side-screw-1/2-R/L`; clips `boot-side-clip-1…5-R/L`. The drawing lists 4 + 4 + 2 + 2 clips of four kinds for the two sides and the back together.
6. Left side: unplug the boot lamp. Out: inwards.
7. Trim round the rear side window (only if wanted): lift the belt's upper cover, upper belt bolt out, `belt-rear-upper-R/L`; then 7 clips, `quarter-1…7-R/L`. The lower belt bolt `belt-rear-lower-R/L` lets the side trim free of the belt.
- Belt bolts: 7/16-20 UNF, **32 N·m**. [on the drawing]. No line in T: suggest adding it.
**Tools:** trim tool, cross-head screwdriver, 10 mm socket for the hooks, 14 or 17 mm for the belt bolts (size: not known).
**Belts:** the rear ones have no tensioner that our sources know of. The front ones do: do not touch those. Belt bolts must go back to torque, belt not twisted. If unsure, leave the belt and stop after step 6. **Do not offer a used belt as a part.**
**Breaks easily:** clips, hook edges, lamp plug.
**Hands:** 1. **Under:** no. **Dead battery:** see part 15 for opening the tailgate; the rear seats fold as another way in.
**Check after:** belts run and lock, seat backs latch, boot lamp, seal seated.
**Used part:** colour, side, holes for the lamp. No numbers in N.

## 14. Rear door trim (R and L)
**First off:** nothing. Same method as part 3. [HM J16166221401 | sourced | Europe 2002-05]
**Fixings**
- Handle: 1 screw, `door-rear-handle-R/L`.
- Grip cover: hooks. Under it 2 screws, `door-rear-grip-1/2-R/L`.
- Small corner trim behind the window: 1 clip, 2 hooks. No mark.
- 7 clips: `door-rear-clip-1…7-R/L`.
- Torque: none found.
**Plugs and rods:** handle rod, window switch plug, lock knob rod.
**Order**
1. Handle screw out, handle forward and half out, unhook the rod.
2. Grip cover off from its front lower edge, then to the rear; pull it forward to free the last hook.
3. Unplug the switch, 2 screws out.
4. Corner trim: pull its rear edge to free the clip, then unhook it.
5. Free the 7 clips, free the lock knob, lift the panel **up**.
**If the car has winding handles** (older base cars): a spring clip behind the handle is hooked out with wire first. The SE has electric windows.
**Tools, breakage, hands, dead battery:** as part 3.
**Check after:** handle, lock knob, child lock lever in the door edge, switch, plastic sheet.
**Used part:** N @doorTrim: R 83733SAAE22ZA, L 83783SAAE22ZA.

## 15. Tailgate trim and rear wiper motor
**First off:** nothing for the trim. For the motor: the trim, and the arm outside. [HM J26273400000KDAD04, J54300065722 | sourced]
**Opening it**
- The handle works through a cable, and a lock motor locks it. [USP]. With a flat battery and the lock shut: owners differ on what works. An inner lever behind a small hole in the trim is described, reached from the boot over the folded seats. [clubjazz topics, search summary only | owner]. **Level: not known.** Unlock with the key first and try.
- Once open, the gas struts hold it. Cold or worn struts may not: have someone hold it. Struts are loaded: no steps for them here.
**Trim fixings**
- Pull pocket: 2 hooks, out first.
- 2 clips with a centre pin beside it: push the pin in, then pull. No marks.
- 10 clips round the panel: `gate-clip-1…4`, more 6.
- USP also has 2 small screws for the group; where they go is not known.
**Wiper fixings**
- Arm: 1 nut 6 mm under a cap, **8 N·m**. No mark. (T @tailgate)
- Motor: 3 bolts 6 x 16, **9 N·m**. No marks.
- Plug: 4 way.
**Tools:** trim tool, clip tool, 10 mm socket, tape.
**Order**
1. Pocket out, pins pushed, then pull the panel straight off beside each clip, lower edge first. Out: towards the boot.
2. Mark the blade's place on the glass. Cap up, nut off, rock the arm loose.
3. Unplug the motor. 3 bolts out, holding the motor.
4. Motor out inwards; the spindle slides out of its rubber in the panel. [derived]
**Breaks easily:** the 10 clips (cold plastic), arm cap, spindle rubber (leaks if left out).
**Hands:** 1. **Under:** no.
**Dead battery:** the arm cannot be parked. Mark where it stands.
**Check after:** run and park the wiper before fitting the arm; wash wipe; no water inside.
**Used part:** N @tailgate: motor 76710SAA014, arm 76720SAA004, blade 76730S2X003. Turn it on 12 V before paying.

## 16. Instrument cluster
**First off:** nothing.
**Fixings** [HM J26220234721, K0J22100030051 | sourced, drawings looked at]
- Surround panel: hooks and 6 clips (3 kinds, 2 of each). A Honda US sheet says 6 clips and 4 tabs. [AII 37590]
- Cluster: 4 screws. No marks. Torque: none found.
- For the hoods round it (only if they are the part wanted): lower hood 4 screws and 5 clips, upper hood 5 screws. No marks.
**Plugs:** the drawing shows 3 places on the back; the wiring pages name two, 30 and 20 way. Undo every plug you find.
**Tools:** cross-head screwdriver, cloth. No levering with a screwdriver on the faces.
**Order**
1. Ignition off, key out. Negative lead off is wise.
2. Steering column to its lowest place.
3. Surround panel: pull its lower edge towards you first, then the top. Out: x minus.
4. Lay a cloth on the column cover.
5. 4 screws out. Tilt the cluster, undo the plugs, lift it out over the column.
**Breaks easily:** surround hooks, clear lens (scratches), plug catches.
**Hands:** 1. **Under:** no.
**Passes near:** the steering wheel's airbag. The wheel stays on, nothing on it is undone. Do not switch the ignition on while the cluster is unplugged: warning lamps may store a fault. [estimated]
**Dead battery:** no trouble. But the mileage cannot be read in the yard without power: get it from the yard's papers.
**Check after:** every warning lamp lights with the ignition and goes out with the engine; gauges, lights, doors-open lamp.
**Used part**
- N @cluster: 78120SAAD22; the list also has 78120SAAC22. **Which one this car has is not known: read the label.** Lens 78156SAA601.
- Mileage: whether it is kept in the cluster of this car is not known; for many Japanese cars it is, so expect the donor's figure. Write down both figures and the date, and tell a later buyer. Do not alter it to a false figure. [general shop pages | estimated]
- The immobiliser is not in the cluster on this car: its unit is at the ignition lock. [docs-wiring.md]. One seller says otherwise for Jazz clusters without naming years.
- Miles per hour, petrol, manual gearbox: a CVT cluster shows the gear.

## 17. Heater panel (dials)
**First off:** centre panel and radio (part 2). [HM G24100031401 | sourced]
**Fixings**
- 3 dials pull off by hand.
- Self-tapping screws, 4 x 16. Count: 6 in USP, 8 in the Metra sheet, 6 or more in the Honda drawing. **Not settled.** No marks. Torque: none.
**Plugs and cables:** fan switch 7 way, A/C 5 way; 3 cables, already loose at the heater end: `hv-cable-recirculation`, `-direction`, `-temperature`.
**Order**
1. Centre panel on a table, face on a cloth. Radio out.
2. Pull the 3 dials off.
3. Screws out. Lift the panel away with its 3 cables.
4. A cable is changed by spreading its holder a little and pulling the sleeve out. Mark all three.
**Breaks easily:** cable holders, dial shafts, small lamps.
**Hands:** 1. **Under:** no. **Dead battery:** no trouble.
**Passes near:** nothing of the A/C circuit is opened: only its switch.
**Refit:** Honda has all three cables adjusted. Hook each cable to its lever, set dial and flap to the same end, then clip the sleeve. [HM; the wording of the setting is ours | derived]
**Check after:** hot to cold, each air direction, outside and inside air, all fan speeds, A/C lamp.
**Used part:** N @heater: base 79501SAA003ZD, fan switch 79570SAA003, A/C switch 80410SAAE02ZD, knob 79581SAA003ZD. Manual type only: the automatic panel does not fit. Colour of the face.

## 18. Front wing (R and L)
No Honda page for taking the wing off is on disk. Put the whole part at level estimated unless a line says otherwise.
**First off:** frontBumper; headlamp of that side; wheel; arch liner; fairing. An owner names bumper, headlamp and the cowl cover on that side. [FF 104986 | owner | US GD]. A US shop names headlamp and arch liner. [hondapartsnow, search summary | other public page | up to 2009]
**Arch liner** [HM J18526234602KBAD01 | sourced, drawing looked at]
- `liner-screw-1/2`; `liner-foot` (1 clip with screw head); `tray-screw`, `tray-corner`; round clips: 5 on the left, 4 on the right; left also 1 bolt on the ledge at the top.
- `liner-clip-1…4` are marked on both sides: more 1 on the left, and more 1 bolt on the left.
- The wheel should be off. One clip right at the top of the arch is hard to reach. [FF 104986]
**Fairing in the gap behind the wing** [HM J18526226956 | sourced]
- 2 clips with centre pins from the door gap (door open), then from the arch 1 centre-pin clip at the top and 1 other clip at the foot: 4 a side. No marks.
**Wing bolts**
- Along the top beside the bonnet: `wing-bolt-1…3`. Their number is this project's own estimate.
- Others: a US shop names an upper one reached with the door open, one low at the rear and one low at the front. USP lists 10 bolts 6 x 16 and 4 bolts 6 x 15 for both sides and all parts of the group, so at most 7 a side. **Exact count and places: not known.** Tell the user to look and count, and to stop if the wing does not move.
- Stay 60212SAAG00 / 60262SAAG00 stays with the car or the wing: not known.
- Torque: none found. Head 10 mm: estimated.
**Plugs:** side indicator in the wing, 1 plug.
**Order**
1. Bumper, headlamp, wheel (car on a stand), liner, fairing.
2. Tape the edges of door and bonnet.
3. Unplug or push out the side indicator.
4. Mark round the bolt heads. Lower and hidden bolts first, one top bolt last.
5. Cut the paint or sealer line gently if it holds. Lift the wing up and out sideways: R z plus, L z minus. [derived]
**Breaks easily:** paint on door and bonnet edges, corner of the wing, liner clips.
**Hands:** 2 for the last bolt. **Under:** no, only from the side of the arch.
**Passes near:** brake hose and wheel sensor lead in the arch: leave them. The washer bottle's neck on the right.
**Check after:** even gaps to door and bonnet, door opens without touching, indicator works, bare metal painted.
**Used part:** 60211SAAG10ZZ R, 60261SAAG10ZZ L. [UKP; not in N: suggest adding]. The US wing has other numbers and a different front end: does not count as the same. Rust at the foot and arch lip, filler (magnet), colour code.

## 19. Bonnet
**First off:** nothing for lifting it off, if the hinge bolts can be reached. Honda takes the cowl covers off to loosen the hinges (part 5). [HM J18533200000M | sourced, page is for adjusting]. If only the 4 bolts at the bonnet are undone, whether the cowl may stay: not known.
**Fixings**
- Hinges: 2 bolts to the bonnet and 2 to the body on each side, 6 x 1.0, **9.8 N·m**. [HM KBAD01 looked at, T @bonnet; USP 6 x 15 x8 | sourced]. **No marks at all.**
- Not needed: catch `bonnet-lock-1…3`, rubber seal `bonnet-seal-*`, pad `bonnet-pad-*`.
**Pipes:** washer tube to the 2 jets on the bonnet. Pull it apart at the joint near the hinge. [UKP 85225; place of the joint: not known]
**Tools:** 10 mm socket, marker, tape, blankets.
**Order**
1. Bonnet up on its own stay. Blankets over both wings and the screen's foot.
2. Washer tube apart, out of its clips.
3. Draw round the hinge plates with a marker.
4. One person at each side takes the weight. Lower bolts loose first, then all four at the bonnet.
5. Lift it off: up and forward. Stand it on edge on a blanket.
**Breaks easily:** corners, paint, tube.
**Hands: 2, always.** **Under:** no. **Dead battery:** no trouble: the release is a cable.
**Danger:** it falls on the glass if the stay slips or wind takes it.
**Refit:** hinge slots set left, right and forward. Rubber stops set the height at the edges. Catch is moved until the hook meets it in the middle. Touch-up paint on the bolts, grease on hook, catch and hinges. [HM]
**Check after:** let it down gently first, see that hook and catch meet, close it, pull hard on it, try the second catch, washers work. **A bonnet that does not lock must not be driven.**
**Used part:** N @bonnet 60100SAGH00ZZ, hinges 60120SAA000ZZ R, 60170SAA000ZZ L. The US bonnet differs. Look at the front edge for rust and at the hook.

---

## 20. A door as a whole
No Honda page for taking a door off is on disk. Level estimated unless a line says otherwise.
**First off:** nothing on the door. To reach the lead's plug: front door, perhaps the kick panel, `kick-1/2-R/L`; rear door, the lower trim of the centre pillar.
**Fixings, each door**
- Hinges: 2 hinges, each 2 bolts to the door and 2 to the body. USP: 8 mm bolts 8 x 22 x8 and 8 x 24.5 x8 for two front doors, which fits 4 + 4 a door. [sourced for the US count; which kind goes where: not known]
- Marks at the door: `hinge-door-front-1…4-R/L`, `hinge-door-rear-1…4-R/L`. At the body: `hinge-body-front-1…4-R/L`. Rear door to body: **no marks**.
- Check strap: 1 bolt to the body, `strap-front-R/L`. USP 8 x 22 x2 for two doors, which fits. Rear strap: no mark.
- Torque: **none found**, for hinges or straps.
- Catch loop on the body stays: `striker-front-1/2`, `striker-rear-1/2`.
**Plugs**
- Front: where the door's lead parts from the car is **not found**. Look in the rubber sleeve between the hinges and behind the kick panel.
- Rear: likely 10 way at the foot of the centre pillar. [docs-wiring.md | derived]
**Tools:** 12 mm socket (estimated for 8 mm bolts; the paint makes them tight), trim tool, marker, blanket, padded support.
**Order**
1. Glass up. Battery negative off.
2. Find and part the plug. Free the rubber sleeve from the pillar, pull the lead through.
3. Draw round the hinge plates on the door.
4. Padded support under the door's lower edge. It only steadies the door; a person holds it.
5. Strap bolt out. From here the door can swing too far and dent the wing.
6. Lower hinge first, then the upper, at the door side. That keeps the body side's setting.
7. Lift the door away: outwards, R z plus, L z minus. [derived]
**Breaks easily:** wing edge, sleeve, lead if pulled, paint.
**Hands: 2, always.** **Under:** no.
**Dead battery:** glass cannot be raised; carry the door upright with care.
**Passes near:** front seat belt tensioner in the centre pillar. Its plug is near the rear door's plug at the foot of the pillar: **if a yellow plug is there, leave it.** If the pillar trim must come off near the belt reel, stop there.
**Check after:** even gaps, door shuts without lifting, seal tight, all windows, locks, mirror and speaker work, no lamp says a door is open. Honda sets the door by loosening hinge bolts. [hondabook.ru | other public page | GD]
**Used part:** N @doorFR and the cards for the other doors: 67010SAAG01ZZ (front R, bare). Colour, rust along the lower seam, water holes open. A loom may differ by trim: an owner found one plug more on a US Sport's rear door. [FF 86636 | owner]. So swap the loom of your own door over if the plugs differ. Locks: keep your own key cylinder.

## 21. High brake lamp and number plate lamps
### High brake lamp
**First off:** nothing. Tailgate open.
**Fixings:** 2 bolts. [HM J32113331601 | sourced; its drawing carries the code of another Honda, so do not copy its shape]. Two owners of US Fits also found 2, with 10 mm heads. [FF 19029 | owner]. USP shows only one 6 mm nut in the group: conflict, 2 is better supported. No marks. Torque: none.
**Plug:** 2 way on the bulb holder. Bulb 21 W: the holder turns a quarter turn to the left. [Honda US owner's handbook 2008, search summary | sourced]
**Order**
1. Press the tabs at both sides of the inner cover, pull the cover off.
2. Undo the plug.
3. Hold the lamp, take the 2 bolts out.
4. Lamp out: which way is not told. Try outwards gently first, and do not force it. [not known]
**Breaks easily:** the cover's tabs, tabs between lens and case.
**Used part:** lamp 34302SAAG03, cover 34271SAAG01. [UKP; not in N: suggest adding]

### Number plate lamps (2)
**First off:** tailgate trim (part 15). [HM J32100037301 | sourced; its drawing also carries another Honda's code]
**Fixings:** none with a tool: the bulb housing is squeezed at both sides and pulled in, the lens pushed out. No marks needed.
**Plug:** 2 way each. Bulb 5 W.
**Order**
1. Trim off, plug off.
2. Squeeze the housing's two catches, pull it inwards.
3. Take the lens out from outside.
**The strip above the plate** is another part: it needs the rear wiper motor off and has 4 bolts at **9.8 N·m** and 6 clips. [HM J18573437303 | sourced]. Not needed for the lamps.
**Used part:** N @plateLamps 34100S60013, lens 34101S60013, bulb 34901S6DG01HE.

**Both:** hands 1; under: no. **Dead battery:** see part 15 for opening; lamps cannot be tried, so look for black glass and green pins.
**Check after:** press the brake pedal with someone behind the car; side lights on; no water in the lens. A dead brake or plate lamp fails the MOT.

## 22. Throttle body
**Warning about the pages:** the Honda pages on disk are for the cable type. Our car has the electronic Bosch type. Hoses and plugs below come from the photos and lists in docs-ecu.md.
**First off:** airbox (part 7).
**Fixings**
- 4 long bolts: `throttle-bolt-1…4`. The older type's drawing shows 4 at 12 N·m. UKP names one kind for ours, 8 x 50. USP has 4 of 8 x 60 on the US electronic one.
- **Torque: conflict.** T @throttle says none found for ours. The mark's 12 N·m belongs to the other type. Show "no torque found".
**Plugs and pipes:** one oval 6 way plug; plug of the purge valve that sits on it; purge hose; 2 small coolant pipes.
**Tools:** 12 mm socket (estimated), pliers, 2 hose clamps or plugs, cloths, tray.
**Order**
1. **Engine cold, ignition off for some minutes, negative lead off.** Hot coolant scalds. The plate can move by itself: keep fingers out.
2. Airbox off.
3. Undo the 6 way plug, then the purge valve's plug and hose.
4. Pinch the two coolant hoses, pull them off, plug them, catch the spill.
5. Bolts out crosswise, a little at a time.
6. Throttle body straight off its studs or face: along the bolts, towards the gearbox side, z minus. [derived | model]
7. Cover the hole in the manifold.
**Breaks easily:** plug catch, the 2 pipes, the plate if pushed by hand or tool.
**Hands:** 1. **Under:** no. **Dead battery:** no trouble taking it off.
**Passes near:** the fuel rail: not touched. The purge hose carries petrol vapour: no flame, no smoking.
**Refit:** new gasket 16176PWEG01. Top up coolant and let the air out as the coolant job on this site says.
**Learning the idle**
- For our Bosch system: **not known.**
- A Fit manual text online (named 2007 onward, next generation) has the throttle values reset with Honda's tester, then an idle learn. [hfitinfo.com, search summary | other public page]
- Owners of US GD cars: battery back on, warm up, about 5 minutes at idle without load, not counting the time the fan runs. [FF 93648 | owner]
- Suggested words: "It may need a reset with a Honda tester. If the idle stays high or a lamp stays on, have this done."
**Check after:** no leak, idle, pedal response, no lamp. A throttle that sticks: do not drive.
**Used part:** N @throttle 16400PWEG01, on the part Bosch 0 280 750 141. The cable type is on CVT cars and some older manual cars: it does not fit. Plate turns smoothly by its motor; pipes straight.

## 23. Exhaust rear box
**First off:** nothing.
**Fixings**
- Joint in front of the box: 2 bolts with springs, 8 x 1.25, 13 mm heads: `exhaust-joint-1/2`. **22 N·m**, turn about between the sides. [AII 37490; T @exhaust | sourced | US 2008 Fit, manual gearbox]
- 2 rubbers on hooks at the rear of the box. [AII 37490; docs-fitting.md | sourced, US]. No marks.
- Ring gasket between the pipes: always new. UKP lists 18393SH3S00 (52.5 mm) and two flexible-joint gaskets, 18229SAAJ01 and 18229SNAA01: which goes to this joint is not known. Match by shape.
**Plugs:** none. The oxygen sensors sit further forward.
**Tools:** 13 mm socket and long bar, rust oil, wire brush, soapy water or silicone for the rubbers, hanger pliers, gloves, goggles.
**Order**
1. Exhaust stone cold.
2. **Car on stands or on a lift. Never under a car held by a jack.** Goggles on.
3. Oil the bolts and wait.
4. Support the box.
5. Bolts out a bit at a time from side to side. The springs are small and slack off as the bolts come out; keep bolts, springs and order.
6. Pull the rubbers off the hooks, one side then the other.
7. Out: back and down, over the hooks. [estimated]
**Breaks easily:** rusted bolts shear; pipe rusts through at the joint; one owner's box dropped off there. [CJ 13107 | owner | Mk1]
**Hands:** 2 are safer to hold the box. **Under the car: yes.**
**Passes near:** fuel tank and its pipes, rear brake pipes, handbrake cables. No grinder or flame there. If the bolts will not move, a garage should cut them.
**Dead battery:** no trouble.
**Refit:** new gasket, rubbers soaped, bolts by hand, box hanging free, then torque.
**Check after:** no blowing at the joint, no knock on the body, tight again after a run.
**Used part:** seldom worth buying used: rust starts inside. Honda 18030SAA010 (N @rearSilencer; the list is unclear which boxes it covers). New aftermarket: Walker 22923, Bosal 163-395, EEC EHA320. Their lengths differ by 10 mm.

---

# Missing or doubtful marks in `src/data/fixings`

Counted against batch 4 (the newest folder under the fixings scratch copy). "Need" = how many more.

| Part | Need | What | Source | Sure? |
|---|---|---|---|---|
| Door mirror | 6 | nuts 6 mm, 3 a side, triangle pointing forward | USP, owners | count yes, place no |
| Radio | 7 | screws radio to panel | HM J10311113151 | yes |
| Centre panel | 2 | clips, 9 in all | HM J26220219291 | probably |
| Passenger lower cover | 1 | clip, 3 in the list, 2 drawn | HM | doubt |
| Front door trim | 1 + 1 a side | handle screw (2 listed, 1 drawn), grip screw (2 listed, 3 drawn) | HM J16126721401 | doubt |
| Rear door corner trim | 1 a side | clip | HM J16166221401 | yes |
| Cowl covers | 2 + 1 | rear edge 7, front edge 3 | HM J18500017471 | yes |
| Wiper frame | 1 | third bolt, 9.8 N·m | HM J54300065721 | yes |
| Wiper motor | 1 | crank nut, 22 N·m | same | yes |
| Airbox | 2 lid clips; 2 or more housing bolts, 12 N·m | | UKP, USP, HM-old | lid doubtful, housing count open |
| Fan | see part 10 | `fan-5…8` at the foot doubtful; 3 motor screws and 1 nut a fan | FF 98562, USP | doubt |
| Cluster | 4 | screws | HM K0J22100030051 | yes |
| Cluster hoods | 9 screws, 11 clips | with the surround panel's 6 clips | HM J26220234721 | yes |
| Heater panel | 6 to 8 | screws 4 x 16 | USP, Metra | count open |
| Tailgate trim | 6 + 2 | round clips, centre-pin clips | HM J26273400000KDAD04 | yes |
| Rear wiper | 1 + 3 | arm nut 8 N·m, motor bolts 9 N·m | HM J54300065722 | yes |
| High brake lamp | 2 | bolts, 10 mm heads | HM, owners | yes |
| Number plate strip | 4 + 6 | bolts 9.8 N·m, clips | HM J18573437303 | yes (USP counts 3 bolts) |
| Bonnet hinges | 8 | bolts 9.8 N·m | HM J18533200000M, USP | yes |
| Front fairing | 4 a side | clips | HM J18526226956 | yes |
| Arch liner, left | 1 + 1 | clip, bolt on the top ledge | HM J18526234602 | yes |
| Front wing | not known | bolts at the pillar, foot and front | none | no |
| Rear door | 4 a side + strap | hinge to body, check strap | none | no |
| Exhaust rear box | 2 | hanger rubbers | AII 37490 | yes |
| Shelf | not known | cords, side rests | none | no |

Notes to correct on marks that exist
- `front-window-*`: the note says two bolts are only loosened, and which is not known. The page and drawing give 4 loosened and 3 taken out. See part 4.
- `engine-cover-1/2`: called a nut, read from a photo. The Honda drawing and USP show a special bolt.
- `throttle-bolt-*`: shows 12 N·m from the cable type; T says none found.

Suggested for the number and torque files: wings 60211SAAG10ZZ / 60261SAAG10ZZ, high brake lamp 34302SAAG03 and cover 34271SAAG01 (all from the UK list); rear belt bolts 32 N·m; number plate strip 9.8 N·m. No number found: door mirror, radio, wheel, starter (UK), boot trims.

# Conflicts and gaps, in short
1. Alternator: Honda takes the manifold off, owners do not.
2. Coils A and B: which row is not proved.
3. Cluster: C22 or D22 not known.
4. Throttle: bolts, torque and idle learn not proved for the Bosch type.
5. Fan: foot bolts, side of each fan, and the way out not proved.
6. Doors: plug of the front door, torques.
7. Wing: no Honda page, bolt places not known.
8. Hard shelf: how it unhooks.
9. Tailgate with a flat battery.
10. UK radio code.

# Web pages read for this file
- fitfreak.net topics 53436, 12073, 70089, 77761, 95672, 98562, 104986, 93648, 12420, 86636, 19029
- clubjazz.org topics 13950, 17831, 14329, 5093, 13107, 12928, 16053
- powerwin.com.au (window reset), twigstechtips.blogspot.com (window reset), hondabook.ru (doors)
- Lines marked "search summary" were read only as a summary in search results, not on the page itself.
