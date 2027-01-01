# Performance: state of 1 January 2027, 00:16 (newer than everything below the line)

Finished for the night. No job, browser or queue of mine is running. The only server left is 5200 (the user's, number 2507622); 5376 and all trial servers are stopped.

**Next, in this order:** (1) the loading step (`live4b`, cures the lost-signal fault), (2) `shot-perf-early-copies.patch` on top of it (reviewer: OK, pre-review.md section 6), (3) the cut line on both together, full tests, all views beside live, a real phone.

**Port 5200** was refreshed on 31 December at 23:04 from the frozen live of 22:56:20: `dist/v-20261231230201`. Phone: first view 3,355 KB (limit 3,500), everything 12,631 KB, 253 thousand triangles. Full: 5,808 and 19,344 KB. The seats and the black wheel arch liners are missing for a moment between the loading picture and the finished car (older than this release). The refresh before it, for the record:

**Port 5200** was refreshed at 17:28:59: `dist/v-20261231172447`, built from live as of 17:24. Phone: first view 3,365 KB (limit 3,500), everything 11,941 KB, 259 thousand triangles. Full: 5,818 and 18,472 KB. Only 135 KB are left on the phone's first view; a release over the limit is refused and the old version stays up.
Refresh it with `bash /tmp/claude-1000/s/755234418129/scratchpad/shot-perf/release5200.sh`. That script sets PLAYWRIGHT; without it `npm run release` builds without the still pictures and only prints one line about it.

## Quiet timings, 1 January, 00:04 to 00:15

All on this computer: Ryzen 9 5900XT, RTX 3080, headless Chromium, page and server on the same machine. **No real phone was used.** "Phone level" is the phone version at phone size on this computer. The user's own programs kept running; load 3 to 6. 5200 is `dist/v-20261231230201`; "with the patch" is the same source plus `shot-perf-early-copies.patch` (copy `coF`).

**Start** (middle of 3 runs, seconds from opening the address):

| | car on screen | all parts | simpler copies in |
|---|---|---|---|
| High, 5200 | 1.6 | 3.9 | 10.2 |
| High, with the patch | 1.6 | 4.0 | 10.3 |
| Phone level, 5200 | 1.2 | 2.6 | 6.6 |
| Phone level, with the patch | 1.1 | 2.5 | 5.2 |
| Phone level, page slowed 4 times, 20 Mbit/s, 5200 | 3.5 | 8.7 | 14.4 |
| the same, with the patch | 3.4 | 8.3 | 9.7 |

**Frame time on 5200**, 1440 x 900, ms, middle value (one frame in 20 is slower than the value in brackets). Turning is 1.5 degrees per frame. 16.7 ms is 60 pictures a second.

| | outside, still | outside, turning | cabin, still | cabin, turning | engine, still | engine, turning |
|---|---|---|---|---|---|---|
| High | 8.2 (12.9) | 8.9 (13.1) | 8.7 (13.3) | 4.2 (8.4) | 5.4 (11.2) | 4.1 (6.0) |
| Medium | 4.3 (5.5) | 4.7 (7.2) | 4.5 (7.3) | 3.2 (4.8) | 5.6 (12.6) | 3.6 (5.3) |
| Low | 3.9 (5.7) | 4.0 (5.1) | 3.7 (4.6) | 2.6 (4.4) | 4.9 (9.9) | 2.7 (4.3) |

**High before and after the dark studio** (ms; round 1 / round 2): outside 8.3 / 7.8 before, 8.2 / 8.0 after; cabin 10.8 / 11.2 before, 9.6 / 9.9 after; engine 6.8 / 5.7 before, 5.9 / 6.9 after. The same build measured twice differs by up to 1.4 ms, so this shows no slowdown, but a difference under about 1 ms cannot be seen. "After" is without the later mirror fix. 5200, which has it, showed no slowdown either: outside 8.0 to 9.7 and 7.5 to 8.3 in its two tabs, 8.4 to 8.9 before the dark studio.

**Settling after a jump** ("Look round"; until the eye stands still and nothing is waiting): 1.0 to 1.1 s on High, Medium and Low, for engine, cabin, underside and back outside. One run each. The first jump to the engine has one long frame: 261 ms on High, 155 on Medium, 292 on Low; the other jumps 20 to 44 ms.

**Phone start**, phone level, page slowed 4 times, 20 Mbit/s, two runs each:

| | 5200 | with the patch |
|---|---|---|
| peak, thousand triangles per frame, all passes | 1,643 / 1,643 | 1,039 / 1,059 |
| longest frame after the car shows, ms | 320 / 333 | 307 / 253 |
| time above 1 million, s | 2.5 / 2.8 | 0.3 / 0.2 |
| time above 600 thousand, s | 7.0 / 7.4 | 2.8 / 2.7 |
| last copy ready after the car shows, s | 8.9 / 9.3 | 6.6 / 6.3 |
| geometry on the graphics card, settled / most, MB | 53 / 53 | 51 / 71 |

Scripts: `timeA.mjs`, `timeB.mjs`, `ab3.mjs`, `memRun.mjs`; raw lines in `timeA-*.log`, `timeB-*.log`, `ab-*.log`, `phoneStart.log`.

## FAULT ON LIVE: a short loss of signal while loading takes the car away (found 21:58)

- What a user sees: the car is there, the signal drops for some seconds while the rest is still loading, and the whole body disappears. Wheels and suspension stay. The page says nothing. The car does not come back with the signal; only a reload helps.
- Proof: live of 21:04 as a finished build, phone size, line of 1.5 Mbit/s, cut for 15 s just after the car showed and again 2 s later. Both times 613 or 620 pieces before, 267 after, and still 267 a further 100 s after the line was back. Pictures: scratchpad `shot-perf/v/cut-plain2104-15/sheet.png`; `bash cutLive.sh <build folder> <port> 15` repeats it.
- Cause: a shape or piece of code that cannot be fetched fails once and for good. `Guard` then drops the whole section it belongs to, here the body, because of the underside of the bonnet or the weather strips.
- Cure: `stepG.py`, see the next section. No fix of a few lines was found: `Guard` cannot keep what is on screen.

## The step for live next time: smaller first view, and one wait for the whole page (state 21:59, NOT live)

Decided by the coordinator at 21:52: not tonight, because it touches how every part loads.

- Order of the scripts: `stepO stepF stepF2 stepF3 stepF4 stepG`. `mklG.sh <new folder>` puts them on today's live and checks types; `buildG.sh <new folder> <that folder>` builds; `cutLive.sh` and `cutLong.sh` cut the line; `ways.mjs` tries every way to the subframe; `picsL.sh` does all cards and the pictures.
- `stepG` is the new part: while the connection is gone the whole page sends one small request, after 2, 4, 8, 16, 32, 60, 60 and 60 s, then none until the browser is online again, somebody comes back to the page or "Try now" is pressed. It covers every shape and the code of cabin, engine, frame and gearbox (`src/perf/lost.ts`).
- The version before it (without `stepG`) FAILED the cut: body and chassis disappeared, and it sent about 7 requests per second. Do not put it live.
- Proved: the same triangles in all 67 shape files; sizes (phone first view 3,111 KB against 3,358 for live of 21:04); full tests of the version WITHOUT `stepG` (943 of 944 passed and 1 skipped, counting one test rerun with live's `index.html`); every way to the subframe and the slow line, also without `stepG`.
- Proved with `stepG` in the browser (build `live4b`, phone size): cut of 15 s, twice, and of 331 s. Nothing on screen disappeared. The page sent 6 requests in 15 s and 11 in 331 s, the last one after 242 s, then none. After the short cuts everything was there about 20 s after the line came back; after the long one 4 s after "Try now" was pressed. No reload.
- Still to do with `stepG`: full tests, all cards, pictures with and without the subframe, views beside live, reviewer.
- Not covered: the late code of the wiring, rebuild and fault finder panels, and Firefox and Safari, which may remember a failed piece of code until the page is reloaded (not tested).

## Loading pictures in both looks (LIVE since 22:40:13)

- Step `stepL.py` in scratchpad `shot-perf/`; old files in `backup-stills-224012`. 5200 shows them only after its next release. Each release takes three shapes in the bright look (phone level) and the dark one (all others); `index.html` picks one by the rule of `quality.ts`, and `start.test.ts` compares the two rules.
- For later: on a tablet held upright the car is about 4 % smaller in the room than in the picture (1.5 % in a window of 500 x 850), so it jumps a little. The sums that place the picture are older than this step. Cause not found. Pictures: `v/tab.png`.
- For later: the dark pictures show High's mirrored floor; on Medium and Low it goes when the car appears.

## Size of live as of 22:27:53, pictures counted

Phone first view 3,351 KB (limit 3,500), 252.8 thousand triangles; full first view 5,804 KB (limit 7,500). Build `sideAfter`.

## Later: the start is the hardest moment for a phone

From the rendering agent (a627520a9f600cd8e), release build at phone level, start view. I have not measured it myself yet.

| Moment | Triangles drawn | Draws | Meshes waiting for the batches |
|---|---|---|---|
| Car appears | 2,017,000 | 486 | 1,235 |
| 5 s later | 527,000 | not given | 143 |
| From 15 s on | 431,000 | 367 | 0 |

- Counted with the dark look on phones, which did not go live; one whole frame, shadows included. The real phone level is still to be measured.
- These are triangles drawn, so they do not compare with the 259 thousand of the size limit, which counts each shape in the first files once.
- To find out first: how much of the 2 million is shadows and depth, and how much is full detail that waits for its coarse copies. My guess is mostly the second: the coarse copies are made on the device after the car shows.
- Ideas, none tried: ship the coarse copies with the shape files instead of making them on the phone; fill the batches before the car shows (it would show later); show it in stages; leave shadows out until the batches are full.
- To measure in the quiet time: `node startload.mjs http://127.0.0.1:5200 4 3` (processor slowed 4 times, three runs), and again with `1`.

### Tried on a small scale: simpler copies made beforehand. Answer: NO, not in this form (31 December, 22:51)

Trial build `coA` (live of 22:27:53 plus `stepC.py`), nothing live. Phone level, processor slowed 4 times, 2.5 MB/s line, two runs each, computer at load 12 to 18. The triangles and the numbers of copies are solid; the times are rough.

| | today | 4 heaviest late groups | all late groups |
|---|---|---|---|
| extra download | 0 | 338 KB | 1,161 KB |
| extra in the phone's first view | 0 | 0 | 0 |
| peak, thousand triangles per frame (run 1 / run 2) | 1,646 / 1,646 | 1,541 / 1,541 (6 % less) | 1,349 / 1,333 (about 19 % less) |
| copies the phone still makes itself | 865 | 834 | 397 |
| last copy waiting, seconds after the car shows | 15.9 / 21.9 | 20.0 / 16.6 | 23.6 / 11.8 (no clear gain) |

- The four groups are castings (165 KB), gearbox (58), bolton (46) and exhaust (69). They are heavy in triangles but hold only 31 of the 865 shapes that need copies.
- Copies for the first-view groups would add 216 KB to the first view. They were left out, so the phone still makes those itself. Loading them just after the first view was not tried.
- Shapes: start view the same as today (at most 26 pixels differ, by 1 step of 255), and the same number of triangles at all levels. Only the start view was compared, no close-ups.
- Doing it properly is a medium job (M): copies in the build, their loading and retry, the size check, tests, pictures of all views.
- Cheaper idea (hidden parts wait for their copies): tried, see the next section.
- To repeat: `coarse.mjs`, `coarse2.sh`, `coarseRun.mjs`; pictures in `v/coarse`. The run prints "coarse files 0 KB" because it cannot see downloads made by a worker; the sizes above are file sizes.

### Tried after that: hidden parts are not drawn until their copies are ready. Answer: NO for now (31 December, 23:13)

Trial build `coH` (live of 22:27:53 plus `stepH.py`), nothing live, no extra download. Same measurement as above, two runs each against today in the same session. The hidden parts come from a survey: 240 outside eyes (3 to 6 m away, 0.88 to 4 m high), glass left out, 1100 x 1100 pixels per view.

| | today | at most 20 px in any view | at most 5 px | never seen |
|---|---|---|---|---|
| parts in the list | 0 | 79 | 66 | 46 |
| waiting triangles in the list, of 1,182 thousand | 0 | 324 | 239 | 66 |
| peak, thousand triangles per frame (same in both runs) | 1,646 | 1,409 (14 % less) | 1,547 (6 % less) | 1,600 (3 % less) |
| visible pixels missing while waiting (8 views, change of more than 8 of 255) | - | 9 to 19 in 4 views | 7 in 2 views | not checked |

- Settled triangles and pictures are the same as today (at most 80 pixels differ, by 1 of 255). The time until the last copy is ready shows no gain (quietest pair: 10.2 and 10.3 s today, 11.7 and 12.5 s with the 5 px list).
- What limits it: most of the weight is in parts you can see. Even with a list by single mesh only 215 thousand waiting triangles are never seen.
- The check list, with the 20 px list: bonnet, door, boot, picked part, body off, pulled apart and "Look round" to the engine draw everything in the next frame. To the cabin and to the underside everything is drawn while the eye is still outside (after 13 and 11 slow frames). Windows, wheel arches and grille: the pixels in the table; which parts they belong to was not traced. Phone level only; it is off below 0.88 m and nearer than 3 m.
- If somebody takes it up again: a small job in `batcher.ts`, but the list has to be surveyed again whenever parts change.
- Next idea (heaviest drawn parts first): tried, see the next section.
- To repeat: `seen3.mjs` (survey), `holdRun.mjs`/`holdRun5.mjs` (start), `holdLook.mjs` (missing pixels and reactions).

### Simpler copies sooner on phones. Answer: YES, a clear win, NOT live (31 December, 23:42)

Patch: `research/handover/shot-perf-early-copies.patch`, `src/perf/batcher.ts` and the new test `src/perf/copies.test.ts`. Made against the live of 22:56:20; apply with `patch -p1` in the project folder. Reviewed (pre-review.md, section 5); its three changes are made and approved (section 6). Measured on a copy of the live of 22:27:53 (`coY`); `batcher.ts` was the same in both.

What it does, on pages that start at phone level only: the copies start as soon as the outside of the car is up, not when everything has loaded, and the batches that save the most triangles for the work come first. Heaviest first alone, without the earlier start, did not help. The earlier start alone gave most of the win.

Phone level, page thread slowed 4 times, browser held to 4 processor cores, 2.5 MB/s line. Range over all runs:

| | today (8 runs) | patch (6 runs) |
|---|---|---|
| peak, thousand triangles per frame | 1,646 in all | 997 to 1,096 (about 35 % less) |
| time above 1 million | 2.9 to 3.7 s | 0 to 1.8 s |
| time above 600 thousand | 7.6 to 11.5 s | 2.9 to 6.0 s |
| last copy ready, after the car shows | 9.7 to 14.3 s | 6.6 to 11.5 s |
| longest single frame | 214 to 369 ms | 181 to 370 ms |
| all parts there, after the start | 8.9 to 10.6 s | 8.9 to 13.5 s (13.5 in one run where the car itself came late; the others up to 10.1) |

- Settled triangles are the same, and so is the settled picture. The picture has two or three states that differ in edge smoothing (up to 11,724 pixels); today's version switches between them too. Cause not looked for.
- Held to 2 cores (one run each, a trial build with the same order and start): peak 973 against 1,646, last copy after 9.1 against 15.5 s.
- High is left alone on purpose: there the same change cut the peak from 14.7 to 10.8 million but added a frame of 175 ms (today 51 ms), one run each.
- Memory (review, change 1): the room left while parts arrive is now given back once everything is in, a few batches at a time. Geometry on the graphics card, counted as the page asks for it: today 53 MB; the first patch 72 MB for good; now up to 71 or 72 MB for about 10 s, then 51 MB (3 runs). After the last copy the longest frame was 41 and 65 ms (today 64 ms). Without any spare room while loading, the longest frame was often longer (median about 345 against 265 ms).
- High (change 2): the spare room is now asked for with `thinned && this.gentle`, so High takes the same way as today.
- Lost signal (change 3): if the file of the copy thread cannot be fetched, the page asks again after 2, 4, 8, 16, 32, 60, 60 and 60 s, then waits until the browser is online again. What was asked for is kept. Tried in the browser with that file blocked for 8 s: today one request and full detail for good; now asked after 0, 2, 6 and 14 s and all copies made. A fault in the thread's own code still ends it, as today. The retry applies to all levels, High too: it is an error path, the pictures do not change.
- Tests: types clean; `perf.test.ts`, `build.test.ts` and the new `copies.test.ts` pass (26). The 11 new tests cover the order, the earlier start on phones only, late arrivals, a batch used only once it is complete, a part that disappears, gets another shape or has its corners rewritten while its copy is being made, the spare room given back, and the lost file (asked again, rests until online, not after a fault in the code).
- NOT done: full tests, all views beside live, a real phone, memory on a real phone, Medium and Low (unchanged by the patch), review. The slowdown of the page does not slow the worker threads, so a real phone gains less or more than this shows.
- Something done 1.5 s after the car shows, while parts still arrive (bonnet opened, battery picked, "Look round" to the cabin and to the underside; one run each): no errors, and the settled pictures match today's (at most 4 pixels differ by more than 8 of 255). `actEarly.mjs`, pictures `v/act/sheet.png`.
- **Together with the loading step (`stepG`, build `live4b`): the loading step goes first, then this patch.** They do not touch the same lines: the loading step leaves `batcher.ts`, `stage.tsx` and `Perf.tsx` alone, and the patch goes on top with `patch -p1` unchanged. Built as `coL`: 41 tests pass, those for the lost signal among them. Two runs each against `live4b`: peak 1,127 and 1,158 against 1,630 thousand, last copy after 21.1 and 9.5 against 18.7 and 14.5 s. In the first pair the computer was busy (load 14): longest frame 516 against 261 ms; in the second 285 against 296 ms.
- Open for the two together: the cut line has not been tried. With change 3 the patch looks after its own file with its own pauses; it does not use `lost.ts`, so that it fits today's live too. During an outage that is one more small request beside the page's own. If it is wanted, `lost.ts` can take over once both are live.
- The timing table above is from the patch before the three changes; three runs after them: peak 1,048 to 1,073 thousand, longest frame 244 to 269 ms.
- To repeat: `stepY.py` then `stepY2.py` (copy `coR`), `memRun.mjs`, `lostCopy.mjs`, `mkY.sh`, `orderRun3.mjs`, `pair.sh`; lines in `pairs.log`, pictures in `v/order`.

## The first version of that step (state 21:07, replaced by the section above)

Scripts, in this order: `stepO.py stepF.py stepF2.py stepF3.py stepF4.py` in scratchpad `shot-perf/`. Built copy `wO4`, the same version without the step `wO5` (both are live of 20:12 plus the ABS step).

- What it does: the front subframe is its own set and loads right after the first picture; phone files keep the same rounding, with triangles in an order that packs better; a failed shape download is tried again 8 times over about 4 minutes, then when the connection or the page comes back.
- Sizes, phone: first view 3,098 KB instead of 3,346, everything 11,510 instead of 12,382, 244 thousand triangles instead of 259. Full: first view 5,704 instead of 5,838, everything the same (19,056).
- The subframe is fetched at once when somebody goes underneath, opens a link to it, hides or takes something off, opens the bonnet, or uses the drive or another view (rule `underneath` in `src/perf/needs.ts`).
- Still to prove: full tests on the merged version, the same triangles in body and castings, pictures, slow line, cut connection.
- When a part does not load, the page says so and offers "Try now" or "Reload" (`src/perf/lost.ts`, `src/ui/Missing.tsx`, `src/scene/Guard.tsx`).
- ABS is live since 21:04 and the step goes onto it without conflicts. Way to live: `mkl.sh <new folder>` (today's live plus the step, types), `buildL.sh <new folder> <that folder>` (build, every way in, slow and cut line), full tests with `inner.sh` BEFORE the copy, all cards, pictures, the reviewer's go-ahead, then `goL.sh <tested folder>` to look and `goL.sh <tested folder> copy` to copy. It refuses if one of the step's files changed on live since the merge.
- The suspension agent also edits `Corners.tsx`: whoever is cleared first copies first, the other merges.
- Limit: code chunks of cabin, engine, frame and gearbox that fail to download still need a page reload.
- Left out: coarser light directions (another 190 KB), because a dark smudge on the roof strip has no known cause; steel inside the doors (about 85 KB), which has to wait for the door trim.

## Speed on phones, clean runs only
Phone size, processor slowed 4 times, line of 20 Mbit/s with 40 ms delay. One browser, nothing of other agents running, machine load 4 to 9. Times from opening the address. Each column lists the runs of a set in order.

| Version (31 Dec) | Car visible, s | Longest freeze before, ms | Blocked in the 10 s after, ms |
|---|---|---|---|
| Before the less-work switch (dist/v-20261231124941), 14:21-14:24 | 4.6 / 4.8 / 4.9 | 1442 / 1465 / 1472 | 688 / 740 / 688 |
| Less work, live from 13:48 (dist/v-20261231135305), 14:20-14:23 | 3.8 / 3.7 / 3.7 | 788 / 747 / 726 | 464 / 389 / 379 |
| The same, second set, 14:24-14:27 | 3.8 / 3.7 / 3.7 | 782 / 772 / 759 | 435 / 380 / 316 |
| Smaller files (copy wL1), 14:24-14:27 | 3.5 / 3.6 / 3.8 | 735 / 792 / 838 | 348 / 438 / 529 |
| Missing steel on phones (copy wP1), 14:27-14:30 | 3.7 / 3.7 / 3.8 | 736 / 753 / 767 | 478 / 457 / 391 |
| Its own base (copy wF2), 14:28-14:31 | 3.6 / 3.7 / 3.9 | 729 / 749 / 798 | 377 / 354 / 427 |
| Area steps (copy wX1), 14:31-14:39, five runs | 3.7 / 3.6 / 3.6 / 3.5 / 3.6 | 797 / 757 / 771 / 789 / 722 | 494 / 453 / 495 / 368 / 349 |
| Their own base (copy wL1), five runs | 3.5 / 3.5 / 3.5 / 3.5 / 3.4 | 769 / 754 / 764 / 759 / 739 | 418 / 433 / 356 / 362 / 383 |

- Nothing that went live from 14:45 on is timed (dash, door strip, drain plug, front end, lamps, handbrake, engine, both interface steps).
- High on this computer: see the quiet timings of 1 January.
- Raw output: `/tmp/claude-1000/s/755234418129/scratchpad/shot-perf/speed-release-2.txt`, `speed-smaller-2.txt`, `speed-steel-2.txt`, `speed-areas-1.txt`, `speed-areas-2.txt` in the same folder. A restart of the computer may clear that folder.

## Targets
| Target | State |
|---|---|
| Phone: car visible within 4 s | MET on this computer with the page slowed 4 times: 3.5 to 3.8 s on the release of 23:04. Not tried on a real phone |
| Phone: page and graphics under 700 MB | 658 MB at most over 13 of 17 stops of a tour at full speed; the tour was cut off, so OPEN. No browser maker publishes a limit; 700 is a working figure |
| No freeze over 100 ms once visible | MISSED: about three on phones, the longest 320 to 333 ms |
| First view on phones under 3,500 KB | MET: 3,355 KB (release of 23:04) |
| High: visible within 3 s, page peak under 1 GB | Visible: MET, 1.6 to 2.0 s. Page peak: NOT MEASURED |

## When I am called again
1. Merge onto the live version of that moment: `bash buildF.sh` in /tmp/claude-1000/s/755234418129/scratchpad/shot-perf builds plain live (`wF9`) and live with the smaller files (`wL7`) for the speed pairs. `bash buildF.sh rest` then makes the steel (`wZ7`) and everything (`wW7`) and runs the full tests of all three.
   **First take `stepJ2.py` out of the line STEEL in buildF.sh**: it was my cure for the blue strips that stay with "Show it alone", and the lamps agent's crash bar step already has one. Its test `src/scene/body/either.test.ts` (no part may set its own material in every picture) is worth keeping if that step has none like it.
2. In the quiet quarter of an hour: serve both builds, then `END=hh:mm:ss node pairs3.mjs new-url plain-url new-file phone 3`. It stops by itself at END and counts only pairs with a load of 25 or below.
3. Exact time per picture for the lamps agent's change in scene/fx/ScenePass.ts (four depth reads instead of one) and for the new rendering: `node ab3.mjs high car,cabin,engine old=port new=port`, the same with medium, each also with the order turned round and once with the same version twice.
4. Refresh 5200.

## Waiting in copies (none live), as scripts `step*.py` in that folder
All 15 were applied together to the interface agent's version of 16:29 with clean types; tests ran only on parts of them since.
1. **Smaller files** (stepS, stepS2, stepS6, stepRim2; copy `wL5`, built on the 16:00 version): phone first view 3,000 KB instead of 3,322, everything 10,184 instead of 11,814. Positions are rounded as finely as on live, because the coarser steps saved little and pushed faces through each other. Phones draw shiny parts within 2 m in full.
   Pictures: High, 10 views under glancing light, identical. Phone: gears view as on live; wheels clearly better. OPEN: a small dark smudge at the front end of the roof strip that live does not show (`v/S4/smudge/zoom-1.png` against `zoom-0.png`). The fine positions did not cure it, so its cause is not known; next suspect is the coarser light directions. Not yet looked at closely: a chain-like coil in the engine view that wL5 shows and live hardly does, and a changed light on the gauge rims. Not done: the High set of all views, pictures while loading, live / new / High side by side for wheel and mirror (`close.mjs`), speed pairs, cost of the 2 m rule.
2. **Missing steel on phones and the blue sill** (stepP3, stepP4): pictures with doors open and shut (`onedoor.mjs`, `doors.mjs`) to come.
3. **Loading by area, first steps** (stepT, T2, T4, U, U2, U3, V3, V4): message and "Try again" without a connection, picks fetch their own area. U3 is new: if a browser refuses to ask for code twice, "Try again" reloads by way of the interface agent's tryAgain. To come: `offline2.mjs`, `bonnet.mjs`, and the cause of about 0.1 s more to visible.

Fault on live, with the gearbox agent: in the cutaway, grey shows through the red cut surface beside the shift cover, because two faces lie in one plane. Repeat the gears view when its fix is live.

## After that, in this order
Memory tour of two rounds (`tour2.mjs`), gearbox set split in two with agent ad341162635db6a15, rough shapes with detail on demand (underneath, cabin), engine bay on demand (the engine agent is still changing castingShapes.ts), guessing ahead, letting go of areas left behind, "Load everything", release folder without copied old files (`stepR2.py`).

## For the user's list, safe to delete
dist/v-20261231111834, dist/v-20261231124941, dist/v-20261231135305. Also dist/v-20261231155900 (5376 is stopped) and dist/v-20261231172447. Keep dist/v-20261231230201: 5200 shows it. The scratchpad folder shot-perf is 29 GB. The whole folder shot-perf in the scratchpad when all steps are live or given up.

---

# Performance agent (aecda6308b9a0d914): handover, 31 December 2026, about 03:10

Paused at the coordinator's request. No jobs, browsers or servers of mine are running. No live file is half-edited: tsc clean, 12 of 12 tests in src/perf pass.

## Done and live since the last report
- src/perf/batcher.ts, Perf.tsx: a car at rest now counts as still. Before, damped values creeping to rest and the injector needles (src/scene/engine/bolton/fuel.tsx:27, sent again every frame) kept the shadow map redrawing. After opening and shutting a door: 20 redraws in 60 frames before, 1 in 60 now. Two new tests.
- src/perf/batcher.ts, phone only: car parts no longer receive the sun's shadow, only the ground does. Car view 306 -> 295 draws. Phone picture looked at: clean.
- src/perf/hidden.ts: `oilCap` added to the parts hidden under a shut bonnet.

## Targets of round 2
The copy tested was frozen at 01:45. It does not contain a627520a9f600cd8e's later cabin light, or anything else made after that.

| Target | Result |
|---|---|
| Cabin frame rate | Cause: no single one. More detailed model plus the extra pictures (mirrors, floor, contact shadow). 01:23 copy against the start of round 2: cabin 45.4 vs 47.6 ms, car 38.2 vs 38.7 ms (load 27-29, one order only). Not recovered to the first build (30 ms in the cabin at load 24-25). MISSED |
| Car visible within 3 s | MISSED. 5.4-10.5 s at load 18-40; 12.8-33 s at load 51-75 (not worth quoting) |
| No freeze over 100 ms after that | MISSED. Best earlier copy: 2 per load, load 20-24. Last copy: 16 at load 51, longest 428 ms (not worth quoting) |
| Memory on high under 350 MB | MET for JS heap + array data after a forced collection: 296 MB (52 + 244) on the 01:23 copy. This is NOT the whole page; see below |
| Phone: 1M triangles, 300 draws in the car view | MET as an estimate (emulated phone): 563k triangles, 295 draws. The cabin has 1.55M triangles, 159 draws |
| Fewer shader programs | 113-120 -> 94-97 on high, 76-80 on phone. Remaining variants are mostly used by one material each |

All frame times and load times taken at load above about 30 should be ignored, including every one from 01:25 onward.

## Checked on the 01:45 copy
- Batched against unbatched on high: 8 views, at most 0.09% of pixels changed.
- Clicks: 18 of 18 the same with and without batching (01:57 copy, fixed camera).
- Redraw count at rest: 1 in 60 frames.
- Live page at 02:10: loads fully, no console errors (45 s at load 55 on the dev server).

## The memory question (2.6 GB per page): NOT ANSWERED
The breakdown run got a browser after 22 minutes and was stopped before the page had loaded, so there are no figures for the live page at low, medium or high.
What is known:
- Snapshot of running browsers at about 02:38, other agents' pages at unknown stages: page processes 456-1088 MB each, graphics processes 263 and 564 MB. One browser had five page processes of 456-591 MB, so several pages in one browser add up to about 2.6 GB. That may be the figure seen, but it is not confirmed.
- Those browsers use the real graphics card where the launch flags allow it (6.4 GB of its 10 GB was in use, by everything on the machine).
- On high, the page keeps 201 MB of source geometry (needed for clicking and for making coarse copies) and about 78 MB of texture images. The page copies of finished batches are already freed (0 MB).
- Worker threads are never stopped: up to 3 in src/perf/build.ts and 1 in src/perf/batcher.ts. In Node, one thread that ran 18 builders in turn kept 37 MB of live objects, but its process grew from 101 to about 220 MB, with a peak of 349. Not measured in Chrome. My own oversight, and probably the cheapest saving.

## Ready to run, needs one browser at a time
    cd /tmp/claude-1000/s/755234418129/scratchpad/shot-perf
    node hold.mjs http://127.0.0.1:5199 high medium low phone
Prints memory by process, JS heap, worker heaps, and buffers, textures and render targets on the card. Written but never completed a run, so check its first output. It starts one browser per tier and queues for each.

## Open, in this order
1. Run hold.mjs before changing anything.
2. Stop idle worker threads (build.ts, batcher.ts), starting them again on demand. Then run it again.
3. Depending on the figures: 16-bit normals and positions for source geometry; dropping canvas images after upload; smaller render targets.
4. pictures.mjs on all tiers. It last passed 33 of 33 on the 00:06 copy and has not been run since the shadow and phone changes.
5. Cabin and load timings on a quiet machine, including the new cabin light. The comparison servers 5301, 5307 and 5308 are stopped; the copy from the start of round 2 is in `f`, the last one in `h`.
6. Page-side builds still over 100 ms: a dash form.ts caller (453 ms, before aa7d1c13147ef739d moved the dash to workers; check again), Bonnet underside (264-478), intakeCover canvas (130-148), Stack (~147), ScreenPillar (144), controls (117).
7. Automatic stepping between quality tiers over time is untested.

## Other people's work
- src/ui/find/find.test.ts failed at 02:19: gbPipeClip and gbShaftBar have no known place. Not mine; not checked since.
- Budgets I gave: a06eb74d3c6d3455f missingBay 40k and missingCabin 60k triangles; a324347d2f2cc1cf1 floor steel 40k; a9905a51143cdc547 interior mirror 1.5 ms, 60 draws, 150k triangles, none on low or phone.

## From the shader agent, 2026-12-31 18:40: dotted shut lines on phones (seen by the coordinator)
- On the phone's first view the lines round the doors are dotted. Live before the lamp switch and the new shading show the same dots at the same places, so the shading does not cause it. Pictures: scratchpad shot-fx/nicer/lines.png (left live before the lamps, right new).
- LIKELY cause, read from the code and not tested: the picture is drawn at 1.25 pixels per point at most (`DPR.phone` in scene/fx/quality.ts), and at the first view's distance a real gap of 3.5 mm is narrower than one pixel. It is hit in some pixels and missed in others.
- The seam from the front arch to the headlamp was solid and is dotted since the lamps' second switch, which made it 1.8 mm (`SEAM_GAP` in geo/body.ts, from photos). See shot-fx/nicer/arch.png: before, my shading without the lamps, my shading with them.
- To try, measuring picture time and frame time: a higher `DPR.phone` while the car stands still, or a line drawn at least one pixel wide and fainter in proportion.
