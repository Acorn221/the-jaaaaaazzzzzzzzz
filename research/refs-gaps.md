# Evidence for the gaps: Honda Jazz GD, UK 2008, 1.4 i-DSI SE manual

Labels: **MANUAL** Honda drawing (site covers 2002-2008; drawn on the early car with rear drums, L12A/L13A). **PART** maker's photo of a replacement part listed for the GD 1.4. **US** 2008 US Fit 1.5 VTEC automatic, left-hand drive.
MANUAL pages: `http://www.hondafitjazz.com/manual/A00/HTML/<path>.HTML`. Drawings have the same name stem. Red text on the pictures was added from Honda's own label files by man/draw.py.
"Scaled" means read off a picture by me, so approximate. PART shapes come from Walker, Bosal, Polmo and ABS, not Honda: expect the route and flanges to match the car, small details may not.
No number plate is visible in any picture listed here. raw/, hm/ and hm2/ are working copies and contain unsorted or rejected items.
Two of our files changed while I worked (HOSE_END in corner/geo.ts, the well in chassis/geo.ts), so check model values quoted here against the current code.

## 1. Inside the front wheel arch
| file (arch/) | source | version | shows | size |
|---|---|---|---|---|
| SAA2E00D14300014751KBAD01 to 08 | 00/SAA2E00D14300014751KBAT00 | MANUAL | whole front hose job. 01, 02: hose ends in a square metal block, hangs straight down from it; wheel sensor lead clipped beside it. 03: block bolts (8 mm bolt plus locating pin) to a three-hole plate, plate bolts to the arch with two 6 mm bolts. 04, 05: banjo on the caliper's inboard side, hose rises and crosses the strut's lower bracket to a tab held by one 8 mm bolt, beyond the strut's two knuckle bolts | none safe; perspective |
| SAA2E06D10600065301KBAD01 | 06/SAA2E06D10600065301KBAT00 | MANUAL | arch without wheel or liner: sensor lead, hose loop, track rod, driveshaft, lower arm | disc is 258 mm on our car, but drawn turned and possibly the older 239 mm disc |
| hose_SL5972_straight.jpg, hose_SL5972_curved.jpg | https://www.winparts.co.uk/brake-system/brake-hoses-cables/brake-hoses/c635/brake-hose-sl-5972-abs/p148360.html (other side: SL 5973, p148361) | PART, GD, 01464-SAA-G00/G01 | hose, strut tab, block; one picture includes the body plate | **published: 547 mm overall, 530 mm second length; M10x1 pipe thread, 10 mm banjo.** Tab is 46 to 54 % along (the two pictures disagree), so tab to block is about 250 to 290 mm |
| SAA2E00J18526234602KBAD01 | 00/SAA2E00J18526234602KBAT00 | MANUAL | arch liner in one piece, with ribs, front wall and floor plate; mudflap; every fastener (left 5 clips and a bolt, right 4 clips) | none |
| SAA2E00J18526234611KBAD01 | 00/SAA2E00J18526234611KBAT10 | MANUAL | rear wheel strake, 1 screw and 1 clip | none |
| luk_fig3.jpg (turned upright) | https://www.techtips.ie/LuK/luk-clutch-academy-honda-jazz-ii-gd-14p.pdf | real photo, GD 1.4 petrol manual 02-08, year not given | gearbox side from below: outer and inner joint boots, bare shaft, lower arm or subframe tube, gearbox end casting | ring spanner is 14 mm by the text, but nearer the lens |

Not found: a photo of the hose, bracket or liner on a car.

## 2. Underside
| file (under/) | source | version | shows | size |
|---|---|---|---|---|
| centre_walker22920_*.jpg | https://www.winparts.co.uk/exhaust-system/exhaust/resonator-exhaust/c1745/middle-silencer-22920-walker/p257585.html | PART, GD 1.4 i-DSI, replaces 18220-SAA-003 | **there is a middle silencer.** One welded piece from catalyst flange to rear silencer flange: long, nearly straight run, can, then a big sideways bend | **published: 1650 long, 135 high, 700 wide (mm, whole part).** Scaled on 1650: can about 235 long and 93 across in side view; starts about 440 from the flange at the bent end |
| centre_polmo.jpg | https://www.winparts.co.uk/exhaust-system/exhaust/resonator-exhaust/c1745/middle-silencer/p1453186.html | PART, same fit | same route, second maker, three hanger hooks | oblique view |
| rear_walker22923_side.jpg | https://winparts.co.uk/exhaust-system/exhaust/exhaust-backbox/c1744/exhaust-backbox-end-silencer-22923-walker/p257584.html | PART, GD 1.4 | rear silencer, S-bent inlet, turned-down tip, two rear hooks | **published: 810 mm long.** Scaled on it: can about 310 x 200 |
| rear_bosal163-395_*.jpg | https://www.winparts.co.uk/exhaust-system/exhaust/exhaust-backbox/c1744/end-silencer-163-395-bosal/p278970.html | PART, GD 1.4 | the same from side and both ends; oval can, two-bolt flange | assuming the same 810 mm: can about 300 x 190 |
| SAA2E07A20316116201MAAD01, SAA2E97A20326900000DAAD02 | 07/SAA2E07A20316116201MAAT00, 97/SAA2E97A20326900000DAAT00 | MANUAL | catalyst with ribbed clamshell heat shield, sensors in both ends, two-bolt flange behind; second view in place | none |
| SAA2E07A20326428501KBAD01 | 07/SAA2E07A20326428501KBAT00 | MANUAL | tank, straps, ribbed tank guard, centre cross beam (already used by the model) | none |
| SAA2E07A20326428001MAAD01, 02 | 07/SAA2E07A20326428001MAAT00 | MANUAL | fuel pipes nose to tank; filler and breather to the flap, with clips | filler hose overlap 40 mm |
| SAA2E00D14300014751MAAD01 | 00/SAA2E00D14300014751MAAT00 | MANUAL, left-hand drive | all brake pipes; under-floor run | none; mirror the front part with care |
| cable_right_K17262.jpg, cable_left_K17263.jpg | https://www.winparts.co.uk/brake-system/brake-hoses-cables/parking-brake-cables/c637/cable-parking-brake-k17262-abs/p517453.html and .../cable-parking-brake-k17263-abs/p517454.html | PART, GD, **rear disc**, 47510-SAA-J53/J54 and 47560-SAA-J53/J54 | handbrake cables with floor grommet, brackets, clip and ends | **published: 1695 mm inner, 1504 outer; the other 1634 and 1443.** Sides taken from a seller's listing (47510 = right) |
| SAA2E00D00060845111KBAD01, SAA2J00D00060800000MCJD03 | 00/SAA2E00D00060845111KBAT01 | MANUAL, **rear drum** | lever, equaliser, cables and brackets; equaliser under the console | none. Drum cables are shorter: 1593 and 1653 |
| SAA2E06D10600065301KBAD02, SAA2E000000000K0051BAAD05 | 06/SAA2E06D10600065301KBAT00, 00/SAA2E000000000K0051BAAT00 | MANUAL, rear drum | rear corner from below: arm, spring, damper, pipe, cable, sensor lead. K0051BAAD05 shows the towing eye, round rubber mounts and driveshaft; it is a FRONT view | none |
| SAA2E00J18526227031KBAD01 | 00/SAA2E00J18526227031KBAT00 | MANUAL | two front floor under covers, 8 clips; left is the large one (already used) | none |
| SAA2E000000000K0051BAAD06 | 00/SAA2E000000000K0051BAAT00 | MANUAL | second towing or tie-down point | none |
| us2008_nose_from_below.jpg | https://www.carcarekiosk.com/video/2008_Honda_Fit_1.5L_4_Cyl./oil/change_oil_and_oil_filter (at 1 s) | **US**: deeper bumper | real plastic splash shield, open around the sump | none. Later close-ups in that video are stock footage of another car: do not use |

How the exhaust was placed (my inference, not a source): 1650 mm back from our catalyst flange at x 0.632 gives -1.02; 810 mm forward of our tip at -1.775 gives -0.965. The two agree within about 55 mm.
The bent end must be the rear one, because our catalyst is central and our rear silencer is 0.39 m to the right. The can then lies at about x -0.34 to -0.58.

Not found: any photo of the whole underside; a separate photo of the tunnel or rear heat shields; genuine Honda silencer dimensions.

## 3. Front footwells
| file (foot/) | source | version | shows | size |
|---|---|---|---|---|
| SAA2E00D14300014801MBAD01 | 00/SAA2E00D14300014801MBAT10 | MANUAL | brake pedal from the side with toe board outline: flat floor, short slope, upright wall, step forward, upright wall | published height 141 mm (manual gearbox). Scaled on it: slope **113 mm long at 59 degrees**, then an upright **158 mm** high; pad centre 126 mm and pivot 434 mm above the floor. Schematic |
| SAA2E01E34116317041MBAD01 | 01/SAA2E01E34116317041MBAT30 | MANUAL, left-hand drive drawn | clutch pedal, same toe board shape, bracket, master cylinder | published for right-hand drive: height 150, stroke 130-140, free play 6-20, released height at least 61 mm. **Not to scale**: its height and stroke arrows give scales about 25 % apart |
| SAA2E00J26220219371KDAD03, KDAD01 | 00/SAA2E00J26220219371KDAT10, KDAT20 | MANUAL, left-hand drive drawn | felt or plastic covers under the dash above both footwells, with cut-outs and clips; pedal pads visible | none |
| SAA2E00J54226562001KDAD01, SAA2EK4J54200000000DEAD04 | 00/SAA2E00J54226562001KDAT00, K4/SAA2EK4J54200000000DEAT21 | MANUAL (second is right-hand drive) | fuse box behind the driver's lower dash, two nuts; relays; keyless receiver at the outer end | none |
| SAA2E97A20326900000DAAD04 | 97/SAA2E97A20326900000DAAT00 | MANUAL, right-hand drive | engine computer upright, **just left of the centre stack**; inertia switch beside it; diagnostic socket right of the console | none |
| SAA2E04J54200000000DEAD08, DEAD06 | 04/SAA2E04J54200000000DEAT23, DEAT22 | MANUAL, right-hand drive | 08 draws the same computer at the **far left end** of the dash, above the superlocking relays. 06: steering control unit behind the column, airbag unit under the console | none |
| SAA2EK0J26273400000KDAD01 | K0/SAA2EK0J26273400000KDAT01 | MANUAL | kick panel shape and clips, sill trims, pillar trims | none |
| SAA2E00J26200016101KBAD01, 02 | 00/SAA2E00J26200016101KBAT00 | MANUAL | carpet, its joints and hold-downs, bare floor | none |
| us2008_driver_footwell.jpg | https://www.carcarekiosk.com/video/2008_Honda_Fit_1.5L_4_Cyl./fuse_interior/check (at 1 s) | **US**: lower dash and fuse lid differ from UK, two pedals only | real carpet, brake and accelerator pads | none |
| us2008_behind_glovebox.jpg | https://www.carcarekiosk.com/video/2008_Honda_Fit_1.5L_4_Cyl./air_filter_cabin/replace (at 18 s) | **US** | blower and filter; a metal control unit at the outer end, function unknown | none |

I judged the carcarekiosk car to be a GD from its VTEC engine cover, heater knobs and mirror switch; the site's own label says 2008.
Not found: a photo of the pedals from the side, a real toe board length, a UK footwell without trim.

## 4. Console rear, boot, parcel shelf, lamp, spare wheel
| file (rear/) | source | version | shows | size |
|---|---|---|---|---|
| SAA2E00J26216516401KDAD02 | 00/SAA2E00J26216516401KDAT00 | MANUAL, manual gearbox | whole console: **round rear cup holder**, tray, rear end wall, 2 screws low on the sides at the back, 2 front clips, 1 centre clip | none |
| SAA2J00J26216516401KDJD01 | same page | MANUAL | lid behind the handbrake lever | none |
| SAA2EK0J26273400000KDAD02 | K0/SAA2EK0J26273400000KDAT02 | MANUAL | roller tonneau cover, spare wheel lid (7 clips along its front strip), both side trims, rear sill trim, 4 tie-down hooks. **Boot lamp plug is on the left trim, "for some models"** | none |
| SAA2EK0J26273400000KDAD03, KDAD04 | 00/SAA2E00J26273400000KDAT03, KDAT04 | MANUAL | quarter pillar trim; tailgate trim, 10 clips and pull pocket | none |
| SAA2E00J32300000000DAAD01 | 00/SAA2E00J32300000000DAAT00 | MANUAL | interior lamps. It also marks a "tailgate light" on the tailgate; our 2008 UK photos show the lamp in the left trim instead, so trust the photos | none |
| us2008_well_empty.jpg, us2008_well_wheel.jpg, us2008_jack.jpg | https://www.carcarekiosk.com/video/2008_Honda_Fit_1.5L_4_Cyl./tires_and_wheels/change_a_flat_tire (at 27, 264 and 9 s) | **US** | real bare well: round at the front, **open and flat-floored towards the rear panel**; two damping pads, wheel bracket; wheel in place; jack behind the rear sill trim | none; the spare's size is not stated |

Already ours and better for the UK car: shot-seat/web/sw/10.img (2008 UK well with spare), sw/09.img and critic-cabin/A10.jpg (shelf, left trim lamp).
The rest of the carcarekiosk tyre video is stock footage of a Hyundai: do not use.
Not found: a photo of the console's rear end; the shelf off the car.

## 5. Paint
| file (paint/) | source | says |
|---|---|---|
| list_2007.html | https://carpaintcode.vernicispray.co.uk/2-en-418-2007-honda-jazz-2007.jsp | Jazz 2007 blues: Vivid Blue Pearl B-520P, **Sirius Blue Metallic B-528M**, New Blackish Blue Pearl B-92P |
| list_2008.html | https://carpaintcode.vernicispray.co.uk/2-en-418-2008-honda-jazz-2008.jsp | Jazz 2008 blues: Vivid Blue, **Sirius Blue B-528M**, Blackish Blue, and Cerulean Blue Metallic BG-53M |
| list_2006.html, list_2009.html | same site | Sirius is in 2006 and gone in 2009. Ice Blue B-506M is in none of the four years |
| B528M_vernicispray.jpg, BG53M_vernicispray.jpg | same site | shop swatches. Cerulean is a strong turquoise, not pale. The Sirius swatch looks grey-green, so do not take a shade from either |

Other name: US shop paintscratch calls B-528M "Lunar Blue Mist Metallic" on a 2007 Jazz (https://www.paintscratch.com/touch_up_paint/Honda/2007-Honda-Jazz-Lunar-Blue-Mist-Metallic-Clearcoat-B-528M.html). Same code.
Against: automotivetouchup's 2007 page lists B-506M and B-538M and not B-528M. It is a US shop's list, not a UK one.
Conclusion: for a pale blue 2008 GD, Sirius Blue B-528M is the only pale blue in the one year-by-year list found. Good support, not proof: it is a paint seller's list and not Honda UK's.
Not found: a Honda UK colour list or brochure for 2007 or 2008.

## 6. Seat folding
| file (seat/) | source | version | says |
|---|---|---|---|
| om2008fit_p94.html, p95.html | https://www.manualsdir.com/manuals/99893/honda-2008-fit.html?page=94 and 95 | US 2008 Fit owner's manual | Folding down: "Move the front seat cushions as far forward as possible"; lower the centre head restraint for the driver's side section; pull the lever on the outside of the seat-back; fold. To raise it, move the front seat forward again, then set it back |
| om2008fit_p93.html | same, page=93 | US 2008 Fit | Tipping the cushion up: pull up, fold the leg down, push against the seat-back. **No front seat movement is mentioned.** Long mode: front seat fully forward, then recline the back level with the rear cushion |

So the front seats do have to go forward, fully, for folding down and for raising again, then return. The instruction gives no distance.
Not found: front seat travel in millimetres; the UK handbook's wording.

## Tried without result
Blocked automated access, so left alone: Autodoc Club (it has a GD strut mount guide, by its title; not opened), eBay, Amayama, Cox Motor Parts, onlinecarparts, Honda techinfo, ManualOwl, AutoUncle, Car & Classic, Grassroots Motorsports, JC Whitney; Minkara is closed to UK visitors.
No usable content: Megazip (page came back without its diagram), Synetiq (part gone), Pistonheads and AA adverts (gone), SBI Motor (down until 3 January 2027), photobucket pictures of a Fit footrest, Wikimedia Commons, towbar leaflets (no underside).
xr793.com has no 2007 or 2008 UK Jazz brochure under the obvious names; its 2008 Australian one is the next model.
