# Missing parts: state at pause (31 Dec, about 02:56)

Nothing of mine is in the live project. No live file is half edited. Everything is in this folder; `car/` is the working copy.

## Go on from here
1. `./all.sh`: copies live into car/, applies apply.py, apply_boot.py, apply_small.py, starts the hidden server (5411), runs tsc. It keeps src/scene/missing and the files in keep.txt. Read any "NOT APPLIED" line.
2. `cd fit; rm -f ../shots/*; VIEWS=../v3.json node dump.mjs mine > ../dump.log 2>&1` (one browser slot; writes shapes, then 19 pictures to shots/), then `node clash.mjs mine; python3 mine.py`.
3. Pictures beside photos (`python3 sheet.py out cols width files...`; photos: out/ww.png, cw2.png, rm.png, sp.png, sp1.png, bw.png) go to the review agent abbfd4d93517b465a. Go live only on their approval (coordinator's rule).
4. Going live: copy car/src/scene/missing without preview.ts, heater.ts, ducts.ts; copy spareShape.ts and boot/floor.ts to their places; run the three apply scripts on live; tsc, vitest, console check.
   apply_boot.py: tell a36921474d229e859 first and merge into their live Boot.tsx.

## Ready in the copy, never pictured in full
| Part | State |
|---|---|
| Wiper motor and linkage | two app pictures seen (body off), look right. Clash list shows the driver's spindle through the scuttle panel and into the arm's boss; I take both as intended, not proven by picture |
| Washer bottle, pumps, neck, hoses | hoses moved off the impact sensor and shortened at the inner wing after the 02:33 clash check; not checked again |
| Horn | no clash found |
| Battery clamp and box | base raised 4.6 mm after the clash check; not checked again. Bolts at x1+0.0105 and x0-0.0095, z -0.44 |
| Rear bonnet seal, hinge covers, stay bush | old cowlSeal comes out of Bay.tsx (agreed). Seal's lowest point for z 0.23-0.39 is 0.9474 (limit 0.945) |
| Wheel wrench and bag | off-line render only |
| Lifting boot floor | store useBootFloor (`up`, `flip`) in scene/interior/boot/floor.ts. Never seen in the app, no clash check |
| Spare wheel (scene/chassis/spareShape.ts) | gold rim, T115/70 D14 read from the 2008 SE photo. Off-line render only. 24k triangles |
| Subframe weight | off-line render only; place to about 40 mm, size judged |
| Seat foot covers | off-line render; missing/feet.test.ts passes: stands on the steel, moving seat clears it from -40 to +170 mm |
| Belt height adjusters | off-line render only; sizes judged |

## Checks
- tsc in the copy clean at 02:43. vitest there at 02:38: 269 passed, 1 failed (find.test "knows where every part is"): boxes missing for my four new parts, since added to boxes.json, and for bonnetStay, undertray, catalyst, which are not mine. Not run again.
- Clash check of 02:33 was before the latest fixes and without boot floor, spare wheel, subframe weight, seat covers and belt adjusters.
- Not checked: wiper rods against the dash pad, whose front edge is now at x 1.16 (aa7d1c13147ef739d will notch it if given the point); wiper arms through the whole sweep.
- missingBay is 52k triangles against a 40k budget; missingSmall 13k, lid 9k. The 60k cabin budget is unused. Tell aecda6308b9a0d914.

## Permissions I have
- aca5182e7ef6b3c42: Bay.tsx, panels.ts, removal of cowlSeal. Keep the trough floor at 0.9185 or higher. Their two patches wait for my switch.
- a77fabd6e4ce3e677: `<SeatFeet>` in Seats.tsx; point seats/feet.test.ts at the new shapes. They stay out of Seats.tsx until I say I am done, then delete the old feet.
- a324347d2f2cc1cf1: first two boxes of `kit` in Shell.tsx, and the spare wheel in Underbody.tsx.
- adebf8398a30e7f52: driver's wiper pivot in marks.ts; want pictures parked and mid-sweep.

## To tell when live
aca5182e7ef6b3c42 (in); a5e77b4648f477aa0 (battery bolts above, count 2 from a photo, no torque found); ab8c06d224d88acbc (washer card, cap box, useBootFloor); aecda6308b9a0d914 (triangles); a77fabd6e4ce3e677, a324347d2f2cc1cf1, adebf8398a30e7f52, a36921474d229e859.

## Not built
- Heater box, blower, ducts: other agent, see HVAC-HANDOVER.md.
- Side mount weight 50830-SAA-E01: on the UK list, no picture of its shape found.
- Jack: not proven for this car. Rear bumper beam: UK list has only the extension 71550-SAA-G00ZZ.
- Front beam and rear wiper motor were already in the model.
- Battery cover 31522-SEL-010 and hinge cover clips: listed, not modelled.

## Gaps sent to their owners
Gearbox stays (ad341162635db6a15), pedal parts (afe4441c731521f1d), control units and sensors (aa705690ef4fb1feb).
Not sent yet: exhaust heat plates (some exist already, check first), dash mouldings, seats, subframe and rear beam, body skins; see research/docs-parts.md.
The final table of the whole gap list is not written yet.
