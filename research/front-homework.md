# Front of the body: facts for the next step
31 December 2026. Answers handover/shot-gap.md, "Before drawing anything". Nothing in src was changed.
Metres, x forward, y up, z towards the driver's side. Level: **measured** = through fitted photo cameras or from a drawing with sizes; **judged** = by eye or by reasoning; **not known**.
W = /tmp/claude-1000/s/755234418129/scratchpad/front-homework (temporary; scripts in W/py, pictures in W/img).

Cars behind the figures: r54 (Australian i-DSI, right-hand drive), m08 and m16 (one Japanese GD1, bumper off, right-hand drive), m10 and m12 (one 2006 1.4, left-hand drive). None is a UK 2008 car. The cameras are those of photos-front/ba4.json. They were kept fixed, so add their own error to every solved point: about 8 mm fore and aft, 8 in height, 5 across (near the bumper 13, 14, 6).

## Build list
| # | What | Now | Change to | Level |
|---|---|---|---|---|
| 1 | Lamp bolt, driver's side; mirror for the passenger's | (1.636, 0.7695, 0.476) | **(1.615, 0.7695, 0.4965)** | measured, x ±8, z ±5 |
| 2 | Inner edge of rail and panel, both sides | PLAN in scene/bay/nose.ts | curve below, up to 25 mm further out | measured |
| 3 | Steel round that bolt | outer edge at z 0.49 | must reach z 0.517 at x 1.596, or the bolt has no steel under it | measured |
| 4 | Washer cap, middle of the lid | (1.622, 0.735, 0.416) | **(1.648, 0.742, 0.430)**, 61 across, point forward | measured; turn is free |
| 5 | Bumper beam | one tall bar, front face at x 1.886 to 1.906 | a step: narrow bar behind and above, wide curved plate in front | measured (edges), judged (one part) |
| 6 | Lower crossmember ("air guide") | tray, front edge x 1.80 to 1.816, y 0.256 | front edge x 1.88 in the middle, 1.842 at z 0.40, y about 0.307 | measured; name judged |
| 7 | Condenser | 660 x 340 x 16 at (1.772, 0.45) | 685 x 322 x 16 to 18, bottom about y 0.26, x about 1.79; add tanks, drier, 2 brackets, 4 rubbers, top seal | sizes measured, place partly judged |
| 8 | Sill joint behind the front wheel | groove 3 mm deep, stops half way | hairline down to the lower edge, slanting forward | judged |
| 9 | Strip below the sill | bare steel grey | body colour, dirty | judged |

## 1. Names
**"Dark bar" above the beam: it is the upper, rear part of the front bumper beam.** Honda "BEAM COMP., FR. BUMPER", 71130-SAA-J00, UK view 85349 item 14, one line in the list.
- Why judged: on a blue car (docs-photos/saku/body_08) the bar and the wide plate below it are both painted body colour, and the UK list has no second part that fits. It lists no bumper absorber (71170 exists only in the US list). No drawing of the UK beam was found.
- It is NOT 71140-SAA-000 / 71190-SAA-000. The US drawing of their counterparts (71141 and 71146, "UPPER") shows ribbed strips, one each side; in m08 that is the black strip under the headlamp.
- Colour: black on the grey car (m08, m16), body colour on the blue one. UK car: not known.
- Fixing: two bolts on each rail end, seen in m08 and m16, solved at x 1.866, y 0.5265 (upper), z 0.454. frame.md has the lower one at y 0.471. The UK list has bolt-washer 8x25, 90104-SV4-000 (item 24), which probably belongs here: judged.

| Edge of the beam | x, y, z | Level |
|---|---|---|
| Bar, rear top edge | 1.80 to 1.82, 0.549, straight across | measured, ±10 |
| Bar, front top edge | 1.835 to 1.845, 0.540, straight across | measured, ±10 |
| Faint seams across the bar | z ±0.30 | measured |
| Bar's ends | run on to the rail ends, about z ±0.45 | judged |
| Wide plate, upper corner | 1.850, 0.519, ±0.348; edge almost straight across | measured |
| Wide plate, lower front corner | 1.891, 0.487, ±0.352 | measured |
| Wide plate, clip or bump in the middle of the front edge | 1.908, 0.4745, 0 | measured |
| Lower edge and depth of the plate, section behind it | - | not known |

The bumper's skin is at x 1.938 (z 0) and 1.907 (z 0.352) at these heights, so all this fits behind it.

**"Air guide" below the beam: most likely the lower crossmember of the front bulkhead, painted steel, not an air guide.** Honda "CROSSMEMBER SET, FR. BULKHEAD", 04603-SAA-G42ZZ, UK view 85261 item 4 (part of "BULKHEAD COMP., FR.", 60400-SAA-G42ZZ, item 10). Welded, not bolted.
- Why judged: grey on the grey car, body blue on the blue car, joined to the uprights in saku/body_08, and shaped like the long bowed piece in the US drawing. The UK list has no part called air guide in the views for bumper, fender, bulkhead, condenser or radiator hoses.
- The splash shield 74111-SAA-J00 is a different part and is already built (scene/bay/undertray.ts).

| Point | x, y, z | Level |
|---|---|---|
| Front corner | 1.842, 0.309, ±0.3985 | measured |
| Rear corner | 1.815, 0.328, ±0.398 | measured |
| Front edge at z 0.2 and 0 | 1.87, 1.88 (if y is 0.305 there too) | measured, ±10, height assumed |
| Round pressed mark, passenger's side | 1.826, 0.305, -0.151; the mirrored one lands on the mark in m08 | measured |

It clears the black trim in front of it by 5 to 11 mm (trim at x 1.8906 at z 0, 1.8799 at z 0.2, 1.8474 at z 0.3985). Ours lies about 50 mm lower. Raising it affects the frame's uprights, centre stay and lower condenser rubbers.

## 2. Lamp bolt: why the values differ
**The photos do not disagree. The height did.** The single-photo script read both points at y 0.796, which is the wrong height: the bolt sits at 0.77. One photo gives only a line of sight, and on r54's line 24 mm of height moves x by 25 mm.

| Height used for r54 | Photo's bolt | Our bolt as read there |
|---|---|---|
| 0.796 (used in shot-abs.md) | 1.634, 0.500 | 1.660, 0.482 |
| 0.7755 (top of our bolt) | 1.613, 0.497 | 1.639, 0.479 |

So (1.660, 0.482) was never in the source. It is `arm` in scene/body/lamps/mounts.ts: (1.636, 0.7695, 0.476).

New solve, washer under the bolt head, seven sightings: **(1.6154, 0.773, 0.4965)**.

| Photo, side | Off by, pixels | About, mm |
|---|---|---|
| r54 right / left | 2.5 / 2.0 | 1.4 / 1.6 |
| m10 right / left | 2.9 / 1.0 | 2.5 / 0.9 |
| m08 right | 1.5 | 2.1 |
| m16 left (the bare hole, lamp off) / right | 2.9 / 3.5 | 3.7 / 7.2 |

- No photo pulls: leaving out any one moves the result 1.5 mm or less on each axis.
- Right side alone (1.615, 0.773, 0.496), left side alone (1.615, 0.771, 0.498): it mirrors.
- Keep our height 0.7695. The bonnet's underside is at y 0.793 over the new place (0.784 over the old), so there is more room than before.
- The hole at the back of the strap: (1.5345, 0.798, 0.546) from five sightings; ours is at z 0.525. In the old solve m16 was 33 px off because another place in the photo had been marked.
- data/fixings/outside.ts (lamp-bracket-R and -L) and boxes.ts follow this bolt.

## 3. Inner edge of rail and panel
Fitted to the edge traced in six views: r54 and m10 both sides, m08 right, m16 left. "Out" = how far to move ours, square to the edge. Good to about 3 mm for the shape, plus the camera error.

| x | z | y seen | Out, mm | | x | z | y seen | Out, mm |
|---|---|---|---|---|---|---|---|---|
| 1.6975 | 0.3932 | 0.729 | 2 | | 1.6118 | 0.4717 | 0.767 | 20 |
| 1.6930 | 0.4093 | 0.731 | 2 | | 1.5989 | 0.4755 | 0.770 | 15 |
| 1.6876 | 0.4251 | 0.733 | 1 | | 1.5875 | 0.4851 | 0.771 | 17 |
| 1.6808 | 0.4401 | 0.734 | 1 | | 1.5754 | 0.4952 | 0.775 | 18 |
| 1.6719 | 0.4556 | 0.737 | 4 | | 1.5625 | 0.5049 | 0.781 | 18 |
| 1.6573 | 0.4679 | 0.747 | 13 | | 1.5491 | 0.5140 | 0.788 | 17 |
| 1.6408 | 0.4729 | 0.755 | 22 | | 1.5355 | 0.5233 | 0.794 | 15 |
| 1.6253 | 0.4737 | 0.762 | **25** | | 1.5216 | 0.5329 | 0.798 | 13 |

- **The passenger's side mirrors it**: the two sides fitted separately agree within about 4 mm over this stretch. Move both.
- Behind x 1.52 the edge is not known: too few views. Blend back to ours.
- "y seen" is the crest of the rounded fold, 4 to 14 mm below our flat top. Keep our heights; use it only as a check.
- Plate under the lamp arm, rear corners: outer (1.596, 0.770, 0.517), good; inner (1.597, 0.772, 0.479), rounded, ±8.
- Conflict to solve while building: nose.ts holds the outer edge beside the lamp up to 15 mm further in on purpose, for the lamp's flange. With the bolt at z 0.4965 that no longer works at the arm. Our outer edge between there and the front was not measured.

## 4. Washer cap
| | Value | Level |
|---|---|---|
| Middle of the lid | (1.6485, 0.742, 0.4295), from r54, m08, m16; without r54 (1.649, 0.742, 0.430) | measured |
| Size | 61 across the round part (±2), tip 31 from the middle in r54, 38 in m08 | measured |
| Tilt | leans forward about 6 degrees, ±4 | measured, weak |
| Turn | r54: point 12 degrees from straight ahead, towards the driver's side. m08: 102 degrees the other way, towards the engine. m10 and m12: 139 degrees, back and outward. Ours: 52 degrees towards the engine | measured |
| Colour | on the photos #016aa4 (r54), #45b7dc (m08), #2cb4cf (m10), #3acaf2 (m12); ours #4db4cf | judged |

- The three cars have the cap in three positions, so it can evidently sit any way round and ours is **not wrong**. If one is wanted, use r54's.
- Ours is not clearly too pale either: only r54 is much darker. Something like #2aa9d6 lies between them.
- The left-hand-drive car's cap solves to (1.641, 0.727, 0.406): do not mix it in.
- Room: with the edge above, 7 to 10 mm to the panel; 44 mm to the bonnet. Not with the old edge. Part of our lamp (scene/body/lamps/index.tsx) lies at y 0.724 right under the new place: check it against the filler neck, which must move too (missing/Missing.tsx).

## 5. Condenser
Sizes: NRF 35791, a replacement for 80110-SAA-013, the UK list's number, with a dimensioned drawing ([Winparts](https://www.winparts.co.uk/cooling-system-heating/air-conditioning/air-conditioning-condensor/c15/condenser-air-conditioning-easy-fit-35791-nrf/p1222840.html)). Printed: 735 between the pins, 685 core length, 322 height, depth 18, ports 15.5 and 10.2. The rest was scaled off that drawing, ±3 mm. Another maker gives 16 deep ([NTY](https://carparts247.co.uk/nty-122723035.html)); its 754 x 285 does not match and was not used.

| Piece | UK number | Count | Place and shape | Level |
|---|---|---|---|---|
| Condenser | 80110-SAA-013 | 1 | frame top about y 0.59, bottom about 0.26, ±15; x about 1.79, ±10 | derived from the bracket ring |
| End tanks | part of it | 2 | z ±0.343 to ±0.369, 317 high | measured (drawing) |
| Drier tube | part of it | 1 | **passenger's side**, outside the tank, z -0.366 to -0.403; 247 high plus a 27 wide, 40 high foot below; foot starts 22 above the frame's bottom | size measured; side from the US drawing (same condenser number) |
| Filter in the tube | 80101-SAA-003, later 80101-SFE-003 | 1 | inside, cannot be seen | parts list |
| Upper port 15.5, lower port 10.2 | part of it | 2 | driver's side; blocks 290 to 324 and 22 to 46 above the bottom, at z 0.359 to 0.401 and 0.348 to 0.387 | measured (drawing); side agrees with shot-ac.md |
| Upper brackets | 80115-SAA-020 right, 80116-SAA-020 left | 1 + 1 | black pressed arm with a ring about 40 across; ring's middle (1.791, 0.607, ±0.36), bolted to the frame at about (1.756, 0.615, ±0.38) | ring measured on the left; bolt ±15 |
| Bracket bolts | 95701-06012-04 (6x12 flange, UK items 16 and 17) | 1 each | see above | number: UK list; use at the brackets: US drawing |
| Upper rubbers | 80107-SCC-003 | 2 | on the pins at z ±0.3675; cone, 30 across, 24 high | US count; size measured (drawing) |
| Lower rubbers | 80175-SAA-003 | 2 | same z, pointing down into the lower crossmember | US count; seat not known |
| Top seal | 80117-SAA-000 | 1 | pale grey strip lying from (1.789, 0.606) up and back to (1.771, 0.635), z ±0.30 | place measured, ±10; name judged |
| Cover | 74149-SAA-J00 | 1 | upright plate at one end in the US drawing, but that is another number | shape and side not known |

The right bracket in m08 also carries a flat tab with a hole just inboard of the ring; the left does not show one. The pale band above the condenser in both photos is this seal, not fins. A round black thing below the left ring in m16 was not identified.

## 6. Sill
**Pale sliver:** part of the painted skin (scene/Body.tsx, made in src/geo/body.ts). Constant `SILL.front` 0.743 at line 491, cut at line 596: a groove 3 mm deep and 3 to 6 mm wide at x 0.743, from y 0.30 down to 0.26, where it stops dead. Its front wall leans 54 degrees forward and catches the light. Both sides.
- Real cars do have a joint there, but a hairline without a pale patch. It runs on to the lower edge of the skin, slanting forward by very roughly 60 mm (to about x 0.80). Seen on a 2006 UK S, a 2007 UK SE and a 2007 blue car (scratchpad refs/commons c02, c19; dl-rad/wm/se07.jpg). Presence judged on clear photos; the slant is an estimate.
- Suggestion: 1 mm or less deep, carried down to y 0.22 along that slant.

**Grey strip:** the plain stand-in sill, `plainSills()` in scene/frame/lower.ts, drawn in scene/frame/Lower.tsx line 34 with `M.floor` (#83888c). Outer face z about 0.73, y 0.164 to 0.219. It shows whenever the pressed sills are off, so with all doors shut. The pressed sill's lower part is drawn in `M.dark` (InCar.tsx), so the colour also jumps when a door opens.
- Real cars show a strip there, of about this height once the view from above is allowed for: the welded flange, set back under the skin. On the red 2007 SE it is body colour under dirt and chips; on the silver 2006 car dark and dirty; on two others pale and ragged by the wheel.
- So keep the shape and change the colour. The note in frame/side.ts line 282, "nothing in body colour shows below the skirt", does not hold for the red SE. Use the same colour in both places.

## Still not known
UK beam's colour, section and lower edge; shape and side of the condenser cover; seat of the lower rubbers; rail edge behind x 1.52; our outer edge ahead of the lamp arm; exact slant of the sill joint. A photo of a UK car with the bumper off would settle most of it.

## Watch
- Clearances here were read from the saved car of clash run canister3. No clash run was made with the new shapes: beam, crossmember, condenser, bolt and cap all move.
- Not fetched: autodoc.co.uk refused. No site on the forbidden list was opened; some appeared in search results only.
