# Body-in-white of the Jazz GD: what is known

Car axes, metres. x = 1.225 - mm/1000 from the chart's front vertical line, -0.775 - mm/1000 from its rear one (2000 mm behind). y = BASE + mm/1000.
S = sourced (printed), D = derived (scaled off a drawing), E = estimated.

## Sources
| id | what | where | use |
|---|---|---|---|
| CH | Honda Frame Repair Chart, plan and side | man/su/SAA2E00J20100000000LEAD90/91 | Printed points. The line work is to scale: plan 0.332 px/mm, side 0.400 px/mm, so 1 px = 3.0 / 2.5 mm |
| BIW | Honda body-in-white picture, high-tensile steel in orange (433 x 272 px) | dl/hn2.gif, from hondanews.com "2007 Honda Fit Body", 31 Mar 2006 | Which members exist, how they join, which are high-tensile. US car of the same GD body; 1 px is 8 to 10 mm, so no sizes |
| FL | Honda picture "Highly rigid cross member construction", floor from below | dl/hn5.gif, same page | Floor member layout, tank opening framed on four sides |
| PR | Text of the same release | dl/hn.html | 36% of the body's weight is high-tensile steel; arched front frame, rocker, A pillar and B pillar named; tailor welded blank for the bulkhead |
| FB | Honda (Japan) Fit fact book, June 2001 | dl/fb12.html, fb13.html | Front rail falls in an arch, runs through to the front floor cross member; thick cross member in line with the B pillar ("zero offset"); members on four sides of the tank; low kick-up of sill and rear rail |
| RS | Rescue sheet, Jazz 2002-2008 5 door, Honda Austria, 08/2009 | dl/rescue.pdf | The only body reinforcements marked are the four door beams. No pillar tubes |

Not found: Honda's body repair manual for the GD, section drawings, sheet thicknesses, steel grades in MPa, weld positions, photos of a stripped GD shell. hondapartsnow.com refuses automated access (403) and was left alone.

## Chart points
| pt | hole mm | x | z | y above BASE mm | grade | note |
|---|---|---|---|---|---|---|
| a | 16 | 1.600 | +-0.4565 | 166 | S | side rail underside, subframe bolt |
| b | 48 | 1.195 | +-0.546 | 592 | x z S, y D | damper top; axis leans 3 deg 31 back, 8 deg 27 in |
| c4 | 13 | 1.400 | -0.445 | 289 | S | gearbox mount, top of left rail |
| c5 | 11 | 1.445 | ? | 213 | S | z not printed |
| c6 | 11 | 1.365 | ? | 222 | S | z not printed |
| d | 11 | 1.443 | +0.481 | 340 | S | engine mount |
| d1 | 11 | 1.327 | +0.471 | 351 | S | engine mount |
| e | 11 | 0.909 | +-0.369 | ? | S | rear subframe bolt |
| f1 | ? | 1.166 | ? | 70 | S | |
| f2 | ? | 0.979 | ? | -22 | S | |
| g | 25 | 0.875 | +-0.470 | -65 | S | |
| h | 25 | 0.775 | ? | -85 | S | lowest point; z not printed |
| i | 11 | 0.625 | +-0.233 | -65 | S | |
| j | 51.2 | 0.525 | +-0.505 | -63 | S | |
| k | 15 | 0.325 | +-0.4725 | -44 | S | |
| l | 15 | -0.025 | +-0.4855 | -52 | S | |
| m | 13 | -0.210 | +-0.3685 | -80 | S | |
| n | 26.2 | -0.370 | +-0.380 | -54 | S | |
| o | 9 | -0.665 | +-0.473 | -45 | S | |
| p | 11 | -0.665 | +-0.1925 | -45 | D | which hole the 385 belongs to is my reading |
| q | 13 | -0.911 | -0.332 | 123 | D | width read off the extension line; left side not printed |
| r | - | -0.867 | +-0.578 | ? | S | trailing arm mount, bracket 81 wide, set at a slant |
| s | 17 | -1.102 | +-0.480 | 98 | S | rear rail underside |
| t | 26.2 | -1.115 | +0.336 | 164 | D | same: left side only |
| u | 20 | -1.167 | +-0.5625 | 436 | S | rear damper top |
| v | 13 | -1.399 | +0.310, -0.210 | 27 | D | beside the spare wheel well |
| w | 20 | -1.630 | +-0.4945 | 189 | S | rear rail, top |
CVT points c1, c2, c3 do not apply to this manual car. g / i / j: three heights (65, 65 or 63) sit within 2 mm of one another; which is which is my reading.

BASE is not printed. chassis/ride.ts uses 0.232, bay/layout.ts and engine/bolton/mounts.tsx use 0.28. See "Contradictions".

## Members
| member | shown by | known | unknown, so estimated |
|---|---|---|---|
| Bumper beam | BIW (high-tensile) | presence, ribbed front face, bolted to the rail ends | section, height |
| Front side rails | CH BIW FB PR | CH: 0.913 apart, underside 166, top 289, arch down to -85, width about 65 (D). BIW: front third is ordinary steel, the rest high-tensile | thickness, bead spacing |
| Radiator support frame | BIW | two uprights, centre stay, lower tie | sections |
| Upper rails | BIW (ordinary steel) | run from the A pillar over the arch to the lamp rail | section |
| Strut towers | CH BIW | b; sides high-tensile, cap ordinary | sheet shape |
| Bulkhead, cowl | BIW PR | one tailor welded blank, vertical beads, cowl box above | bead sizes |
| A pillar, upper and lower | BIW PR | high-tensile, quarter light post, rows of holes | sections |
| B pillar | BIW PR FB | high-tensile, flared foot, in line with the cross member | sections, depth |
| Roof side rail | BIW | high-tensile from the A pillar to just behind B, ordinary behind | section |
| C pillar, quarter inner | BIW | ordinary steel, quarter window framed | section |
| Roof header and bows | BIW | front header, one wide bow at the B pillars, two thin bows, rear header high-tensile | sizes |
| Sill | BIW PR CH | high-tensile, rows of holes in the top face | section |
| Floor frames | CH FL FB | j to l frame each side, bows round the tank | depth beyond the chart lines |
| Front floor cross member | CH FL FB | behind the tank opening, x about -0.16 to -0.25, m | section |
| Rear cross member | CH | o, p | section |
| Rear side rails | CH BIW FB | q, s, w; 0.96 to 0.99 apart; high-tensile | thickness |
| Rear wheel housings | CH BIW | outline in the side view, damper box at u | beads |
| Rear panel, tailgate frame | BIW CH | presence, corner gussets | sections |
| Sheet thickness, MPa, weld pitch, sealer | nothing | - | all of it |

## Contradictions in the model
1. Two values for the chart's base line, 0.232 (suspension, floor) and 0.28 (front rails, engine mounts): a 48 mm step in one piece of steel. Neither is printed. 0.232 assumes the lowest hole is the published 140 mm ground clearance. Against that, hole n (-54) is in the rear footwell floor, which Honda's 1280 mm cabin height puts at 0.213: that gives about 0.267.
2. With 0.232, holes n, m, o and p lie 25 to 60 mm below the present rear footwell (0.213).
3. bay sideRails stop at x 1.59; the rest of the rail did not exist. The sills were plain boxes.
4. The B pillar trim leaves about 35 mm to the door seal. A pressed pillar with a belt reel inside is normally deeper, so the trim is probably 20 to 40 mm too far out (E).

## Height of the chart's base line (car axes, road at 0.007)
The drawing has 2.5 mm per pixel; traced lines are good to about 3 mm.
| method | base line at | range | what it rests on |
|---|---|---|---|
| Rear wheel housing, height | 0.205 | 0.173 to 0.236 | tops of three traced flange lines 479, 485, 491 above the line (circles with centre x fixed at the skin's arch); room over the tyre at rest 115 +-25 mm is EST |
| Rear wheel housing, centre height against the skin's arch centre (0.300) | no use | 0.135 to 0.179 | fitted centres 121 to 165 above the line move with the choice of line, and nothing shows housing and arch are concentric |
| Rear damper | 0.239 | 0.226 to 0.253 | top +436; KYB 343487 366 mm closed, 520 open (search summary of retail listings, pages not opened; other makes 434 to 440 closed, 528 to 534 open); 60 to 90 mm short of open at rest is EST, lower eye is EST |
| Front damper | no result | - | no published length found |
| Hole n (-54) in rear footwell, 1280 mm cabin height | 0.272 | 0.260 to 0.285 | roof skin 1.531, lining 20 to 30, carpet 0 to 15 EST; lower if the hole is in a pressed channel |
| Boot floor sheet (+195), measured boot floor 0.476 | 0.246 | 0.226 to 0.266 | board and mat 15 to 55 mm EST |
| Ground clearance 140 mm at the lowest hole (-85) | at least 0.232 | lower limit | the exhaust may hang lower; an Australian listing says 125 mm |
Chosen 0.240: inside the damper, boot and clearance ranges. The wheel housing (0.205) and footwell (0.272) results lie 35 and 32 mm either side. The methods do not agree within 15 mm, so it is ESTIMATED, about +-20 mm.

## Widths measured from hn2.gif (Honda body-in-white picture, 433 x 272)
Method: parallel-projection fit (azimuth -43.0, elevation 15.7 degrees, 127.6 px/m) to 10 points already in the model; leaving points out changes the scale by 0.3 px/m. One pixel is 11 to 12 mm along the car.
Check against known lengths: small front window's lower edge 179 mm (model 173); quarter window's upper edge 278 mm (model 266 to 290). Three points missed by 5 to 7 px, so places are good to about 25 mm, short widths to about one pixel each side.
Orange tones tell faces apart: forward and upward faces are light, outward faces dark.

| Member | Reading | Drawn |
|---|---|---|
| Centre pillar, visible width | 121 mm at y 1.39, 144 at 1.16, 167 at 0.95, 224 at 0.63 (includes part of the side wall) | flange to flange 120 to 180 mm, foot fillets 150 mm |
| Centre pillar, wall depth | 32 mm near the roof, 36 at y 1.16, 54 at the belt line | 15 to 40 mm |
| Sill | outer face 85 mm, flange 19 mm, ledge 6 px | 95 mm face, 16 mm flange, 40 mm ledge |
| Post behind small window | 29 mm | about 33 mm |
| Windscreen pillar, square to its run | 109 to 138 mm including depth | follows the traced glass and door lines |
| Bumper beam | 90 to 130 mm tall, 0.95 m wide, bow under 20 mm | 95 mm, 0.96 m, 18 mm |
| Radiator frame | 0.88 m wide, lower edge y 0.25 | the same |

hn5.gif (207 x 136, floor from below) is too small for widths; it shows only that the front floor members slant inboard towards the front.
The picture is from Honda's 2001 material and may show another market's body. Not checked against a UK shell: reinforcement extent, sill length, radiator frame, roof bows.

## Front rail, corrected
LEAD90, line centres read on both sides: box 354 to 457 mm from the centre line between 240 and 690 mm behind the axle line (4 mm); slants at 90 to 240 mm (8 mm) and 700 to 900 mm (10 mm). My first version had taken the outer weld flange for the box; found by the agent building the floor.

## Second round: underside photos and fitting sheets

Cars: photos are of a 2006/2007 US Fit (NHTSA test 5664), sheets as named. Heights are mm above the chart's base line unless stated.

### Chart hole w is in the rear rail's underside, not in the boot floor
Photo v5664_30.jpg, camera fit from docs-body/tools/ba3.py, script frame/tools/tail.py. The rearmost large hole shows on both rails, so the spacing does not depend on how the camera is centred.

| Assumed height | Spacing of the pair | Chart w |
|---|---|---|
| 62 (what the model had) | 909 | 989 |
| 189 (printed) | 977 | 989 |
| 210 | 988 | 989 |

The next hole forward (left rail) comes out at x -1.627 for 189; the chart prints -1.630. Which of the two is w is not settled; the height is the same.
Rail depth: spacer tubes 39 and 30 (Witter, Towsure), 36 (Brink). The bolts probably pass through the two holes 119 apart (Witter's section scales to about 125; no sheet prints x). Floor over the rails about 229, derived, 10 either way. Height between the rails: not known.

### Base line 0.240 or 0.255
Decision by the coordinator: 0.240, as an estimate.
- For about 0.255: rail top above the road 536 and 547 (scaled off tow bar sheets, 15 either way; model 522); rear footwell (0.272); lab strut height 855 (load not stated; model 825).
- For 0.240: steel boot floor 463 above the road against Honda's load floor of 462 and 470; rear damper length and stroke; rear wheel housing (0.205).

### Sill
Flat underside 45 to 60 below the base line, 15 either way (photo fit): drawn at 52. Seven plugs a side, x good to 10. Lab sill bottom 180 above the road: model 181.

### Hole j
Printed 63 below the base line. Left out of the photo fit, it comes out at about -5, while i, g, h and n agree with the chart to 2. Disputed; the printed figure is kept.

### Front rail
Hole 70 behind the front end (Roadmaster 521558-1). Size and sideways place estimated. Corrected 31 December, afternoon: the rail end now stands where the drawing puts it (x 1.857, model 1.850), and the beam's bolts in photos agree to 13 mm.

### Bumper beam (drawn since, see "Front end")
Bumper-off photos of a Japanese GD1 (dl-rad/naz/11.jpg, 10.jpg): about 950 wide, with a deeper middle part about 720 wide, and end plates with two bolts. Lab: 400 to 525 above the road (US car).

## Door openings, wheel housings and subframe seats (31 December)
| What | Source | Level | Error |
|---|---|---|---|
| Painted face from the skin's edge to one fat black seal, no gap | dl2/17, 18, 21 (UK car), kolesa/k24 | sourced | - |
| Rear flange follows the rear door card, 10 mm outside it | dl2/18: widest face at the striker, seal in one straight diagonal | derived | 25 mm |
| Front flange at the pillar's foot, 12 mm inside the front door's own seal line | that line is in body/doors/steel.ts; the 12 mm is judged | estimated | - |
| Flange depth beside the trim (y 0.7 to 1.2) | set by the trim and the shut door, both fitted to photos | estimated | - |
| Damper hole u: 1125 apart, 436 above the base line, 20 mm | LEAD90, LEAD91 | sourced | relative heights only |
| Narrow damper tower, wall close to the tyre | bootside/ff/gut_04, gut_07 (US Fit, trim out) | derived | - |
| Housing wall at z 0.612 | between the trim's face (0.602) and the drawn tyre (0.6225) | derived | about 7 mm |
| The box drawn round u is longer (x -1.06 to -1.27) than the tower | the solved trim is in its way ahead of x -1.13; not explained by any source | open question | - |
| f2: 246 behind the axle, 22 below the base line, z 0.385; f1: 59 behind, 70 above, z 0.4565 | LEAD90, LEAD91 | sourced | relative heights only |
| Rear pad's outline | scaled off LEAD91 | derived | about 5 mm |
| Front bracket's outline, hole size, nuts | none | estimated | - |
| No outer rail flange between x 0.72 and 0.45; hole j in the floor sheet | NHTSA 5664, photos 26 and 28, read by the floor's owner; I looked at both photos and agree there is no visible flange, but did not measure again | derived | 10 mm |

## Front end, measured from photos (31 December, afternoon)
Four cameras solved together by least squares (scripts frame/t2/cam.py, ba4.py; result ba4.json): Kolesa m_10 (2006 1.4, left-hand drive), Redriven r54 (Australian i-DSI), Ameblo m_16 and m_08 (Japanese GD1 with a lamp and the bumper off). Tied to the model by the lamp outline, the bonnet edge and the wing seam, and by the left-right symmetry of the parts. Most residuals are 1 to 5 px. None of the cars is a UK 2008 car. Metres, right side.

| Point | Solved x, y, z | Before | Now | Level |
|---|---|---|---|---|
| Bump stop | 1.715, 0.728, 0.438 | z 0.390 | 1.711, 0.4335 | derived |
| Large hole in the panel | 1.728, 0.725, 0.297 | none there | same | derived |
| Outer bumper clip | 1.760, 0.697, 0.430 | z 0.360 | 1.758, 0.677, 0.430 | derived; height judged, the shut bonnet needs the room |
| Inner bumper clip | 1.778, 0.697, 0.144 | 1.816, z 0.130 | 1.772, 0.690, 0.145 | derived |
| Lamp arm's bolt | 1.613, 0.772, 0.498 | 1.636, 0.476 | 1.636, 0.476 (lamp's owner) | derived |
| Hole at the back of the strap | 1.532, 0.797, 0.548 | none | 1.532, 0.800, 0.525 | derived |
| Lock | 1.731, z 0 | 1.800 | 1.735 | derived, 20 mm |
| Radiator cap | 1.669, 0.758, -0.330 | 1.686, 0.708, -0.355 | 1.670, 0.752, -0.333 | derived |
| Beam bolts on the rail end | 1.866 and 1.860, 0.524 and 0.471, 0.453 | none | 1.855, 0.498 and 0.443, 0.4565 | derived; heights moved about 26 mm down to the rail's section |
| Washer cap | not solved: seen beside the panel in m_10 and r54 | 1.622, 0.735, 0.425 | 1.622, 0.735, 0.416 | derived; moved to clear the panel's edge |
| Bonnet stay, foot | 1.379, 0.828, -0.603 | 1.722, 0.70, -0.43 | 1.379, 0.834, -0.599 | derived, 14 mm between the two lines of sight |
| Stay, lower bend | 1.350, 0.890, -0.595 | straight | same | derived, 1 mm |
| Stay, upper bend | 1.317, 1.020, -0.625 | straight | same | derived, 12 mm |
| Stay, black grip | 1.302, 1.055 to 1.271, 1.127, -0.625 | yellow sleeve | same | derived, 4 mm (lower end) |
| Stay, holder on the strap | 1.562, 0.805, -0.485 | none | 1.562, 0.789, -0.479 | derived (m_10 and r54), 10 px off |
| Stay, hole in the bonnet | not seen | 1.45, -0.42 | 1.340, -0.633 with the bonnet shut | derived: where the rod's line meets the open bonnet's frame; edge of the bonnet there at 0.6505 |

One-sigma errors of the fit: 3 to 7 mm across the car, 8 to 14 fore and aft, 7 to 14 in height; the bolts in one direction 18.
Front edge of the panel: bows about 15 mm between middle and ends. The old model bowed 50 mm.
Beside the lamp the strap's outer edge stands up to 15 mm further in than the photos, for the lamp's flange and housing.
Estimated, no source: section and slope of the upper rail, depth and lower edge of the lamp support panel, exact outline of its opening, depth of the frame's sides, all folds and small holes, beam depth.

Heights and edges changed by hand after the solve, because the parts would otherwise cut each other:
- Lamp arm's seat 0.766 instead of 0.771: the shut bonnet's underside is at 0.779 there. The strap's edge dips 7 mm under the arm.
- Bumper beam 0.4285 to 0.5525 high, 18 mm above the solved-to-rail place: the bumper's lower opening edge and its rim end just below it.
- last 90 mm of each rail's underside 12 mm above the chart's height: at the chart's height the rail showed below that opening edge. Either the chart's base line, the skin or the rail's section is off by this much; not settled.

The stay turns about an axis square to the wing near its foot. Turned 121 degrees down about that axis alone, the solved rod passes the solved holder within 11 mm and lies free of radiator cap, front panel and shut bonnet. That is a check on foot, bends and holder together; the angle itself is judged.

## Roof rail above the doors: the edge the door seal follows
The painted rail is `outer.roofRail` in scene/frame/geo.ts (made by side.ts). Its flange is 16 mm wide (`FLANGE`) and its free edge points down into the opening. The body-side door seal pushes on to that edge: rubber to about 16 mm up the flange, its bulb outward, the lining's edge tucked under its inner lip. The rest of the rail, from the seal up to the roof's outer skin, is body colour.
PHOTO (UK car, critic-cabin/dl2/17, 18, 21, and kolesa/k24): painted steel from the skin's edge to one fat black seal, without a gap. None of these shows the top of the opening itself, so the rail's section there is ESTIMATED.

Right side, metres; the left is its mirror image. y and z of the free edge, and z of the outer skin at that height:

| x | y | z | skin z |
|---|---|---|---|
| 0.28 | 1.333 | 0.535 | 0.599 |
| 0.22 | 1.357 | 0.528 | 0.589 |
| 0.16 | 1.376 | 0.523 | 0.581 |
| 0.10 | 1.386 | 0.519 | 0.577 |
| 0.04 | 1.382 | 0.520 | 0.578 |
| -0.02 | 1.372 | 0.522 | 0.581 |
| -0.08 | 1.371 | 0.523 | 0.581 |
| -0.14 | 1.373 | 0.521 | 0.579 |
| -0.20 | 1.375 | 0.519 | 0.577 |
| -0.26 to -0.38 | centre pillar | | |
| -0.44 | 1.390 | 0.508 | 0.565 |
| -0.50 | 1.407 | 0.501 | 0.557 |
| -0.56 | 1.404 | 0.500 | 0.556 |
| -0.68 | 1.400 | 0.498 | 0.555 |
| -0.80 | 1.395 | 0.498 | 0.554 |
| -0.92 | 1.389 | 0.498 | 0.554 |

In code: `contours(member, 0)` in frame/side.ts walks the same edge as points with their outward direction.
Seen in the normal car with the rail switched on (trial, 31 December): the wide black strip of interior/ScreenPillar.tsx covers most of the rail, and the headlining ends 5 to 10 mm short of the seal in places. Strip and lining have to follow this edge in the same switch that shows the rail.

Steps to show the rail in the normal car, after the strip and the lining's edge follow it (from the owner of the `doorFrame` set, aecda6308b9a0d914; they apply once that set is live):
1. frame/geo.ts, buildDoorFrame: add the rail with `F(side.outer.roofRail, creased)`: a front and a rear piece per side, cut on the centre pillar.
2. In build(), take it out of `outer`, as with aPost, and draw it in Frame.tsx from the new set.
3. InCar.tsx, one line in each door's list: `{ id: 'frRoofRail', near, g: q => q[s].roofRail[d], y: 1.45 }`.
4. frame.test.ts fails until `doorFrame` names the rail in its list; intended. That set's limit of 70,000 triangles has 4,570 left.

The rail to use (31 December): copy /tmp/claude-1000/s/755234418129/scratchpad/frame/v, src/scene/frame/side.ts and geo.ts, piece `outer.roofRail`. In that copy the bare steel also has corrected lighting (frame/paint.ts) and the windscreen pillar is being smoothed; whoever shows the rail should take those files from live if they have gone live by then.
