# Handover: "Take a part off" (scrapyard mode)

S = /tmp/claude-1000/s/755234418129/scratchpad. My folder is S/shot-takeoff: `next` is live plus the first patch below, `reg` that plus the second, `base` the live version they were made from, `z` my files as first copied.

Live since 31 December 2026, 22:18:46. Old files: S/shot-takeoff/backup-221846. The closed red cover on the battery: live since 22:42:15, old file in S/shot-takeoff/backup-cover-224215.

## In the mode
Headlight, front bumper, rear light, rear bumper, battery, glovebox, pollen filter, front door trim, door mirror. Sides count as jobs of their own.

Coils, windscreen cover and wiper motor are on live in `LATER`, not shown. The first patch below shows them, the second adds the window regulator.

## Next jobs: two patches
NOT live. Both beside this note, saved 31 December, 23:51:
1. `shot-takeoff-next.patch`: ignition coils, scuttle cover, front wiper motor. Goes on alone.
2. `shot-takeoff-regulator.patch`: front window regulator. Only after the first, and not to go live yet: shapes first.

From the project folder: `patch -p1 < research/handover/shot-takeoff-next.patch`.

Done, on live's files of 23:13: types and 22 related tests for each patch; for the first, phone pictures of every step off and back, looked at one by one (S/shot-takeoff/pic: `x_c_off.jpg`, `x_c_on.jpg`, `x_w1.jpg`, `x_w2.jpg`). The coil wording was changed after those pictures.
Not done: full tests, page size, wide screen, a phone in the hand, the reviewer's look.

**After the bonnet hinge:** `bonnet-hinge.patch` is ready for review. On live the bonnet opens 49 degrees instead of about 85 and hinges about 20 cm too far back. That patch also moves the foot of the wiper frame and adds a shelf. So run the ways out and the pictures of the scuttle cover AND the wiper motor again on top of it; the results below count only for the old bonnet. The wiper posts may be 3 and 5 cm off too (end of `fixings.md`).

For the reviewer to decide:
- Coils, cover and wiper motor are on the test's list of jobs that need no 3 minutes' wait. None goes near an airbag plug. For the coils only the key is out.
- Cover and wiper motor have a step to take the negative battery lead off. It says that this is our advice and Honda does not ask for it. The step for the arms warns that the wipers can start with the key on, and says to keep the key in your pocket.
- On the way back the lead goes on for a moment before the arms are fitted, so that the wipers park. Parking them is Honda's step; the lead on and off again follows from our advice.

Seen in the pictures, still open:
- Rear coils: they slide up out of the picture, behind the bonnet.
- Rubber seal, step 5: nothing in the picture shows which seal, and it stays on.
- Wiper motor plug, step 8: no mark on the plug.
- Wiper motor apart, step 11: the frame is already gone, so the marks of the 2 screws hang in the empty space.

### Ignition coils
- Steps: key out, bonnet; engine cover off (`engine-cover-1`, `-2`); front four (`coil-front-1` to `-4`); wiring holder off its brackets, rear four (`coil-rear-1` to `-4`).
- Sourced: the order, one bolt M6 and one plug each, 9.8 N·m (Honda manual 90A26100034101; `torques.ts` @coils). Two kinds, 30520PWAS01 and 30521PWAS01.
- Missing: which kind goes in which row (T1; research/docs-ecu.md has a lead: front 30520, rear 30521); head size of the bolts; torque of the engine cover.
- Way out: front 0 of 183 rays touch, rear 1 of 183 (brake servo). The plugs' leads now stay on the car.
- Shape: the rear wiring holder is not a piece of its own, so the picture does not show it coming off.

### Scuttle cover, below the windscreen
- Steps: bonnet; negative lead; arms (`wiper-nut-driver`, `-passenger`); rubber seal; front clips (`cowl-front-1`, `-2` and 1 more); cover off (`cowl-rear-1` to `-5` and 2 more, `cowl-end-1`, `-2`), washer hose. On the way back the wipers are parked before the arms go on.
- Sourced: 3, 7 and 2 clips, two halves, passenger's first (Honda drawing J18500017471, right-hand drive); 18 N·m for the arm nuts.
- Estimated: the places of the clips. Missing: marks for 3 clips, head size of the arm nuts.
- Way out: forwards and up, 0 of 457 rays touch (was 14).
- Shape: the model has the cover in one piece. For "passenger's half first" it has to be split.

### Front wiper motor
- Steps: the cover first; plug; 3 bolts (`wiper-frame-1`, `-2` and 1 more); frame out in one piece; on the bench the crank nut and 2 screws (`wiper-motor-1`, `-2`).
- Sourced: the order, 3 bolts, 9.8 N·m, crank nut 22 N·m (Honda manual J54300065721). Motor 76505SAAE11, frame for right-hand drive only.
- Estimated: the way the frame comes out. Missing: marks for the third bolt (drawing KBAD02: beside the motor, put in from the front) and for the crank nut; bolt head sizes.
- Way out: 1 of 887 rays touches the gap round the bonnet.

### Front window regulator, right and left
Why this one: Honda's page covers it step by step with drawings, every fixing is marked already, and it follows on from the door trim, which is live. Window, mirror and trim faults have 27 threads in `research/workflows.md`. The starter needs work under the car, and sources disagree on the alternator.
- Steps: door trim off first; plastic sheet; power on for a moment and glass lowered; power off again, wait 3 minutes; 2 glass bolts with a helper (`glass-front-1`, `-2`); glass out through the slot; motor plug and wiring clip; loosen 4 bolts (`front-window-1`, `-5`, `-6`, `-7`); take out 3 (`front-window-2`, `-3`, `-4`); regulator out. Ids end in `-R` or `-L`.
- Sourced: that order, 9.8 N·m for the glass, 8 N·m for the regulator (Honda manual J54400020371). 72210SAAJ04 right, 72250SAAJ04 left.
- Estimated: putting the battery lead back to lower the glass and taking it off again. Worked out from the drawing, not said in the text: which bolts are only loosened.
- Missing: teaching the one-touch closing again; how to reach the glass bolts with a dead motor and the window shut; bolt head sizes.
- Shapes first:
  1. The large opening in the door ends at x 0.24. With the glass lowered, the front bolt is near x 0.31 and stays hidden behind the steel. Honda's drawing shows both bolts at the opening. Check opening and rail against that drawing and a photo (`src/scene/body/doors/geo.ts`, lines 29 and 30).
  2. The regulator comes straight out, through the door steel. It is about 0.49 m tall and no opening is taller than 0.22 m, so it has to tilt and thread out. The mode can only move a part in a straight line: it needs a way out with several legs and a tilt, with a test. Not started.
  3. The contact check has to include the door steel. It says 0 of 261 here, which is NOT proof: it does not see the door steel. Its rays start 12 mm ahead of the part, probably already past the steel.
  4. In the step "glass", the back of the car covers part of the picture.

## What is where
- `src/data/takeoff/`: `parts.ts` each part's steps, `index.ts` works out the route, `types.ts`, `list.ts` the short list that loads with the page, `takeoff.test.ts`.
- `src/ui/takeoff/`: `Entry.tsx` (loads with the page), `Panel.tsx`, `state.ts` (saved place), `words.ts` (job page and the page to save or print), `takeoff.css`, `takeoff.test.ts`.
- `src/scene/takeoff/TakeOff.tsx`: the car at a step. In development `window.__sweep()` tells what a piece touches on its way out, `window.__take` what moves.
- Lines in shared files: `ui/Hud.tsx`, `index.html`, `scene/CameraRig.tsx`, `ui/find/Card.tsx`, `ui/find/actions.ts` and `scene/find/Fixings.tsx` (`only`: just these marks), `scene/find/FindScene.tsx` (two exports), `scene/body/mirrors/Mirror.tsx` (a name), `ui/awake.ts` taken out of `ui/rebuild/Panel.tsx`.

## Rules
- `first` names what must be off before a part. The route is never written by hand.
- Fixings only by id. If a source counts more than are marked, `more` says so. A test fails when new marks arrive: add the ids and lower `more`.
- Work near an airbag, its sensors or a belt tensioner starts with the negative battery lead off and 3 minutes' wait. A test names the jobs that are free of it: rear bumper, rear light, battery.
- The view turns only on Start, Next, Back to another step, or a step chosen from the list.
- No steps for airbags, belt tensioners, air conditioning, fuel, brake hydraulics or springs.

## Next
1. Work without a connection (service worker): never on 5199, never old after a release, can be switched off. Until then: "Save the steps" and "Print".
2. The first patch above, after the bonnet hinge. The regulator after its shapes.
3. More parts, facts in `research/takeoff-facts.md`: radio, starter, alternator, air filter box, fan, wheel.
4. For whoever owns the front body: the bumper's intake ring touches the lower bar of the radiator frame (63 of 1266 rays), and its top edge the body below the wing (18). The reviewer accepted both for now.
5. Which rear light holds the fog light.
6. Pictures of every step on the way back; so far battery complete, headlight and rear parts in part.

## Notes for the next check
- The mode adds 877 bytes (gzipped) to the page's start: same live version from 22:25:38 with and without it.
- `scene/find/view.test.ts` lists the files that may move the view. `TakeOff.tsx` is on it.
- Take pictures on a frozen copy, not on 5199 while others copy to it: after a change there, the check scripts talk to a second copy of the state and see nothing.
- `find -newermt '-2 minutes'` fails on this machine and looks like "nothing changed". Use a full time.


## The reviewer's four points on shot-takeoff-next (1 January, 00:44)

`shot-takeoff-next-fixes.patch` goes on top of all ten patches, inside `src` with `patch -p1`. Types clean, 17 take-off tests pass. Not looked at by the reviewer, no full test run.
- In: wiper and cover steps seen from the front, the rubber seal comes off in its step, the clip sentence, and "Already off" says "front 4 coils".
- Open: in the coils' last step the lifted rear coils are still hidden behind the edge of the scuttle. They need to come up and forwards, or the view has to move (`coils`, step `rear`, in data/takeoff/parts.ts).
