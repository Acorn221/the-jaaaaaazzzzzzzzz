# Air conditioning under the bonnet (agent for the service ports), started 31 Dec 2026, 16:41

Work folder S = /tmp/claude-1000/s/755234418129/scratchpad/shot-ac (scratch, may be cleared).

## Fixed limits
- KEEP FREE for the charcoal canister: x 1.20 to 1.31, y 0.51 to 0.80, z -0.30 to -0.155 (coordinator, 31 Dec; notes in handbrake-canister.md). Its exact spot is estimated.
  Measured on live's routes (S/canbox.mjs): thick pipe 2.4 mm outside the box at (1.190, 0.801, -0.152), thin pipe 28 mm, hose far away. So nothing needs that space today, but a foam sleeve or clamp on the thick pipe there would. Run the script again after each route change; if a sourced route needs the space, write it here and tell the coordinator.
- The pipes meet the cabin side at the grommet, x 1.14, z -0.165: thick y 0.715, thin y 0.762.
- ABS agent: a9a4dbb7cfefd80ab.

## Sources, each looked at
| Picture | Address | Drive, year, engine | Shows |
|---|---|---|---|
| ReDriven r54 (docs-photos/redriven/r54.jpg) | https://redriven.com/reviews/honda/jazz/used-honda-jazz-gd-review/ | RIGHT, year not stated, i-DSI | Low side: grey cap on the thick pipe beside the fuse box, then the hexagon union (two hexagons). Foam sleeve on the bend behind the brake fluid cap. Clamp with rubber on a bracket above the ABS unit, short bare pipe, crimp, hose |
| GD3 (refs/extra/Gd3engine.jpg) | web address not looked up | RIGHT, photo dated 2003, 1.5 VTEC | Same port, union and hose |
| CarCareKiosk clip, first 14 s only (later parts show other cars) | https://www.carcarekiosk.com/video/2008_Honda_Fit_1.5L_4_Cyl./air_conditioner/recharge_freon | LEFT, 2008, 1.5 VTEC | Low side close up: ribbed grey-brown cap, raised L; neck with thread inside its mouth; clamp = two bright metal bands round a black rubber sleeve |
| Kolesa m_12, m_10 (docs-photos/kolesa) | https://www.kolesa.ru/article/honda-jazz-i-fit-i-s-probegom-variator-kotoryy-smog-i-svechi-kotorye-zamuchaeshsya-menyat | LEFT, year not stated, i-DSI (docs-photos.md calls it right-hand drive: wrong, the brake fluid tank is on the car's left) | High side: grey ribbed cap, raised H, low behind the front panel, on the metal end of a hose. Low side port, clamp, bracket with one bolt. Block with what looks like a sight glass on the thin pipe |
| US drawing SLN4B6000 | hondapartsnow, 2008 Fit Sport manual, a_c_hoses_pipes | LEFT, 2008, 1.5 | L port on the suction hose part; H port on the thin pipe near the bulkhead; switch in a block on the thin pipe, just above its front joint |
| UK list, view 85262, "(RH)" (docs-parts/parts_uk.csv) | list only, no drawing | RIGHT, 2008, 1.4 | Suction hose 80311-SAA-003, discharge hose 80315-SAA-013, suction pipe 80321-SAA-E01, thin pipe in two parts 80341-SAA-023 and 80342-SAA-E03, clamps 80361, 80366, 80381, bracket 80363, switch 80440-S3N-003, cap H 80865-SN7-003, cap L 80866-SAA-003 |

## Decisions
- Low side port: on the thick pipe, above the union (sure).
- High side port: on the condenser end of the discharge hose, as on the left-hand-drive i-DSI. Reading of the hose is mine; the US drawing has it on the thin pipe. Not proven for right-hand drive.
- Switch: on the thin pipe near its front joint, spot estimated.
- 13 and 16 mm couplers: Mastercool leaflet 82894, seen in search results only. SAE J639 table not seen.
- eBay pages and hondapartsnow's own cap photo refused automated reading: left alone.

## State (31 Dec, 17:20; newer facts in the 18:20 section)
Built, NOT live. Live source of 17:15 + mine + the ABS agent's bay files are merged in S/both by S/merge.sh (three-way; run it again after each change in live; it says CONFLICT if one needs hands). Types clean there; 299 related tests passed in S/app.
- New: src/scene/bay/aircon.ts (shapes), AirCon.tsx (drawing, caps that unscrew), acCaps.ts, aircon.test.ts.
- Changed: Bay.tsx (old A/C out, bonnet cable CABLE 2 cm aside at the union, estimated as before), perf/builders.ts (one line), engine/ancillaryShapes.ts and ancillaries.tsx (`lines` out), wiring/bodyShapes.ts (`toAlt`, see shot-wire.md), ui/find spots, boxes, targets, acts, find.test, data/fixings.ts.
- One common step with the ABS agent, after the interface agent's side panels (17:50).
- Tools: S/overlay.py draws the shapes over r54, GD3 and m_12 (needs S/mesh.json, made by S/dump.test.ts); S/room.py measures pipes against the clash agent's saved car; S/path.py searched the thin pipe's way; S/pics.mjs and shoot.sh take pictures from the photos' cameras.
- Clash job: PORT=5561 bash S/../shot-clash/tool/run.sh S/both ac-both still.
- Open: clash result, full tests, pictures, reviewer. Condenser brackets, rubber mounts and drier are not built (Front.tsx, lamps agent). Which compressor port is suction is my reading of a drawing.
- Switch plug and lead: the wiring agent's switch 4 brings them, collar at (1.748, .379, .360). Two pins, from Honda's European A/C diagram for the older version.
- The configs in S/app and S/both have their own cacheDir: never copy them to live.

## Corrections after laying the shapes over the photos (17:00 to 17:14)
- The solved low side point (1.381, .841, .376) is the middle of the CAP; the pipe below it is at (1.381, .822, .3855).
- Behind the brake and clutch tanks r54 shows the thick pipe low and in plain sight; live has it about 4 cm too high. Only its sight line is known, its place fore and aft is set to pass behind both tanks.
- The thin pipe could not be made out in either right-hand-drive photo. (The first version of this line said its route was hidden from both cameras. That was wrong; see the 18:20 section.)
- High side port now judged at height .664 (pipe), from the space above the radiator's end.

## Places worked out from the photos (31 Dec, 16:50)
Cameras: r54 and m_10 from frame/t2/ba4.json; m_12 and GD3 solved by me (S/tri.py, S/tri2.py; results m12.json, gd3.json). Metres.
- Right-hand drive, r54 with GD3; errors about 15 mm fore and aft, 10 mm in height, 5 mm across: low side cap (1.381, .841, .376); union (1.422, .800, .391) to (1.446, .782, .394); bends (1.297, .880, .417) (1.326, .852, .412) (1.359, .843, .386); crimp's ring (1.543, .769, .423).
- Between union and crimp, and along the hose, points are read by hand between the two photos, not solved.
- Left-hand drive, m_10 with m_12 (same car): clamp (1.501, .817, .456) to (1.548, .808, .449), its bolt (1.521, .805, .485); low side cap (1.372, .805, .423).
- High side cap: seen in m_12 only, so it lies on a line: (1.700, .60, .288), (1.698, .63, .300), (1.696, .66, .312), (1.694, .69, .324). Height judged at about .655. In r54 the front panel would hide it.
- Note for the engine agent: the oil filler cap solves to x 1.42 to 1.43 in both pairs, the model has 1.371. y and z agree within 15 mm. Raised with the engine agent, whose own solve gives 2 to 3 cm forward, not 5 to 6. Shared photos, so not settled; nobody moves it.

## Honda workshop manual, third-party copy: A/C part location pages, two drawings already on disk
Read for places only, with the coordinator's leave (31 Dec). Nothing copied into the model, nothing more to be fetched.
- Front of the car: the thin pipe ends in a small block low at the condenser's right end, beside the compressor; the pressure switch stands upright in it, lead from above. An arrow points to it in both drawings.
- The discharge hose climbs from the compressor, bends over and comes down on a joint at the condenser's top right corner. Another arrow ends at that corner: it may mean the high side port or the upper mount. The words are not in the pictures, so this supports the H port's place but does not prove it.
- The cabin unit and the thin pipe's zigzag look like the left-hand-drive layout. So neither drawing settles right-hand drive.

## Order agreed with the coordinator (31 Dec, about 17:25)
- Common step = air conditioning + ABS unit with its plug and pipes. I lead the merge. The ABS agent's wheel sensors follow as their own step; we do not wait for them.
- In line on live: dipstick, lamps' second switch, crash bar, then this step or the rendering, whoever is ready first. Merge again after each.
- Condenser brackets, rubbers and drier: later step, once the lamps' second switch and the crash bar are live.

## Corrections and additions, 18:20
**Two faults in my own tools, both fixed**
- Sight checks (S/path.py, path2.py) kept the shut bonnet's outer skin in the way, so they called everything hidden. All their "seen 0" results are void. path3.py and path5.py leave the whole bonnet out of the sight check, and path5.py also fills the engine's castings, because a search that sees only surfaces runs through the inside of the block. The grid search is still too kind at the edges: S/sight.py tests real triangles, and a picture settles it.
- S/room.py takes the radius in MILLIMETRES. I once gave it metres, which made the gaps look 6 mm too big. It now refuses anything below 1. It leaves AirCon.tsx out, so the port caps are measured by S/capgap.py.

**Routes, all EST**
- Thin pipe: behind the engine at y .69, past the timing cover, then low and forward to the switch.
- Bonnet cable (CABLE in Bay.tsx): past the H cap, down and under the ABS unit, up beside the fuse box. Both photos show no cable crossing the thick pipe, which is why it moved. Its true way is not known.

**Lead not settled:** both right-hand-drive photos show a slim tube sloping down behind the engine, bare in r54 and foam covered with a bright end in GD3, near (1.30, .80, .23). It could be the thin pipe. The two views meet at only 13 to 33 degrees and the tube looks different in each, so it was not used.

**Shapes changed after r54:** crimp (wide collar, smooth sleeve, one row of dimples, low lip), clamp (pressed strap over a rubber sleeve, arched arm; the bracket's far end is EST), hose print (HFC134a from r54, >OUTER: EPDM< from m_12, maker's name left out), darker metal and caps.

**Ribbed sleeve with pink tape (card bayRibbed):** path from r54 and GD3, then moved up to 17 mm to clear the pipe and the EGR valve. About 12 mm thick. Purpose not confirmed: no source names it. White or blue tape on two other cars.

**Clicks:** the parts stand in no <Part>, so they are wrapped in the ABS agent's scene/find/Tap.tsx. The last argument of spot(...) must be a real <Part> id or be left out, or the card stays on "Still loading this part".

**Merge:** S/merge.sh takes live, mine and shot-abs/step1; S/solve.py settles three known conflicts (targets.ts, find.test.ts, ancillaries.tsx) and stops on any other. S/round.sh NAME runs clash, tests, card check and pictures in turn.

## Going live with the ABS unit, 19:20 (S = the scratch folder shot-ac; live since 19:38:37)
- **The step is 24 files**, listed in S/live-193837/files.txt. S/app is my source, S/both the merged copy that is tested, S/live-src the live it was merged on.
- **If live moves first:** `bash shot-abs/step1.sh`, `bash S/merge.sh`, types, `node S/marks.mjs` (no fixing mark of live lost), then the full tests. `bash S/golive.sh` is a dry run, `golive.sh GO` copies after a backup. It refuses if live has moved since the merge or the copy differs from the tested one.
- **Fixings** are now split into src/data/fixings/*.ts. My four marks are added at the end of the list in data/fixings.ts by S/addfix.py.
- **Build settings:** S/both must use live's present vite.build.config.ts (merge.sh sees to it). With an older one the size check stops with "the car's code is not among the files that index.html names".
- **Clash run of 18:43, crash bar included:** my parts touch only at their own joints, the cabin joint and the compressor (1.1 mm). The bonnet cable touches only its clip and grommet. A brake pipe seats 3.4 mm in its ABS nut, as meant.
- **Bonnet cable** has its own card (bonnetCable). Route estimated.
- **Red care lines** for acPipes, acLow, acHigh, acSwitch, acCondenser, brakePipeNuts and absPlug are in this step (ui/find/targets.ts, checked by care.test.ts).
- **Test note:** the mouse check says acHigh, acSwitch, acCondenser and bonnetCable are "not opened". Once the test shuts the card, the bonnet or bumper is solid again in front of them. Their cards open from the finder.

**Still open:** condenser brackets, rubbers and drier; the switch's plug and lead (wiring agent's switch 4; until then the fan lead passes about 3 mm from the discharge hose); the four compressor mounting bolts are not marked; metal a little too shiny, pink tape a little too strong; the slim tube behind the engine.

## LIVE, 31 Dec 2026, 19:38:37
- Merged on the 19:27:55 live. Backup from just before the copy: S/live-193837/src.
- On live: types clean, 841 tests passed. The reviewer (abbfd4d93517b465a) has confirmed the page: 3 of 26 fixed views changed, all as intended, no console errors.
- Sizes, measured one merge earlier (only texts changed since): phone's first view 3,364 KB of 3,500, full 5,861 KB of 7,500, without the still pictures.
- All cards: 408 clean on the 18:59 merge. My own repeat on the last merge was never run; the part numbers agent checked all 408 on a version that includes this step.
- **For later, from the reviewer:** find out how the pressure switch is really reached (its card says from above, its picture looks in from the front with the bumper gone), and make the pipes a little less grey and smooth.
