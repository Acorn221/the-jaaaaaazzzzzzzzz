# Electrical fault finder (shot-fault), 31 December 2026

What the user asked for: somebody knows which light is out, or which cable an animal chewed, and needs to be told where the fuse, relay, plug or cable is.

## Where it is
- Live since 20:59:43. Opened from the home button "Something's wrong" (ui/wrong, owned by shot-ageing since 21:32:53) and from the search. ui/fault/problems.ts gives the titles and `askAll(q)`; its ids start with `el-`. Only the titles and phrases (list.json) are fetched early, with the page "Something's wrong"; the answers, the panel and the marks come when an electrical page is opened.
- ui/fault/model.ts makes the checks out of the data and holds all fixed sentences. ui/fault/Panel.tsx shows them: `Walk` (what stopped working), `Boxes` (fuse or relay), `Cable` (damaged cable).
- ui/fault/boxes.ts: place of each fuse and relay, for the drawn box, for the car and in words. A test compares it with the shapes in scene/wiring/bodyShapes.ts.
- scene/fault/Scene.tsx: the lit fuse or part, taps on fuses and on the car, and the only call of `rig.fly`, from "Show me".
- Data: research/circuits.json. After changing it run `node src/ui/fault/list.mjs`, which writes src/data/circuits.json and ui/fault/list.json.

## Rules in the code, with tests
- One lamp out: "Does this still work?" first. Yes: the bulb. No: the fuse. Everything else starts with the fuse.
- The part's own fuse comes first (`OWN` in model.ts), not the one that feeds only its relay.
- Bonnet fuse 16 (10 or 15 A) and cabin fuse 3 (7.5 or 10 A) keep both ratings, with "Check your fuse cover".
- Airbags, ABS, power steering, and runs with homeRepair false: what fails and "Leave it to a garage", never a repair step.
- Garage only by `NOT_SURE` in model.ts: engine harness behind, in front of and low in front of the engine. Which wires pass there is not known.
- Rear door runs, the boot runs right, left and along the rear panel, and both sill earth points carry "Leave wires in a yellow sleeve, and those of the ABS, alone." (`NEAR_ABS`).
- The fuse page shows the safety line (`SAFE`) above "Feeds". No colour code in capitals reaches the page (`colour`, `plain`).
- Bonnet fuses 1 to 3 are bolted and always live: their red line is `BOLTED`, never `SAFE`. Every red line of a fuse comes from `fuseCare`, through `redLines` and `slotLines`, in model.ts. Live since 21:30:02.
- Garage-only pages: the garage line comes first, above the fuse, and once (`redLines` for the checks, `slotLines` for the fuse list, `remark` in `steps`). Live since 21:48:40.
- On a fuse check, what the part itself warns of (fan starts by itself, do not drive) also stands above the fuse: `top` in `redLines`. Live since 22:06:08.
- Search: if the typed words give nothing, "does not turn/move" is tried as "not working" (`STILL` in problems.ts, live since 21:39:58). Not for "won't turn off" or a seat.
- Cabin fuse numbers are all "Number estimated". The page asks once for the highest number on the cover (29 or 23).

## Checked on live, 31 December
- Five tasks by real clicks: left dipped beam out, radio and room lamp dead, rear wiper dead, horn relay, chewed cable behind the engine. Phone 390x844 and wide 1440x900 passed, no console errors. The view moves only on "Show me".
- Full tests on a copy of live from 21:12:45: 933 passed, 1 skipped, none failed.
- Undo: remove src/ui/fault, src/ui/wrong, src/scene/fault, src/data/circuits.json, and only these lines in the eleven changed files; never put whole old files back.

## Estimated, and tagged so on the page
- All cabin fuse numbers.
- The place of most relays; bonnet relays partly, too. Wire colours at many plugs. Most wire routes.

## Missing
- No photo of the 2008 UK fuse cover was found. One would settle all cabin numbers, bonnet 16 (10 or 15 A) and cabin 3 (7.5 or 10 A).
- With an older cover (23) the numbers are given, but no picture and no light on the car.
- Not known: place of the door lock, door unlock and engine main relays; part numbers of most cabin relays; which wires run in the engine harness branches.
- Not drawn: door wiring, room lamps and most wires behind the dash. The page says so.

## Small, for later
- Before "Show me" the label of the fuse floats over the closed car and points at nothing.

## For the TODO list
1. Get a photo of the fuse cover of a 2008 UK 1.4 i-DSI, then settle the cabin numbers and the two double ratings.
2. Find a wiring diagram for the right-hand drive car: colours, routes and the engine harness branches.
3. Find the place and part number of the lock, unlock and engine main relays.
4. Draw the door, tailgate and dash wiring, so that "Show me" works there.
5. Add a picture and lit fuses for the older cover with 23 fuses.
