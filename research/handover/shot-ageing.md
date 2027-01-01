# "Something's wrong": problem search, answer pages, old rubber and plastic

Status: live, see the end. Copy S/shot-ageing/w (port 5347), base S/shot-ageing/base, pictures S/shot-ageing/pics, click run `node flow.mjs phone|wide boot,knock,cool,mist,squeal`.

## How it works
- `src/ui/wrong/Entry.tsx` + `state.ts`: the only part loaded with the page. `openWrong(id)`, `closeWrong()`; id `old` is "Old rubber and plastic".
- `match.ts`: turns what was typed into answers. SAME = words with one meaning, COMPLAINT = words that say something is wrong. No such word, no answer page. Unknown trouble gives `lost` = nearest area.
- `problems.ts`: our answers. TO ADD ONE: a line in LIST, then a search in `wrong.test.ts`.
- `ageing.json`: made from research/ageing.json by `node src/ui/wrong/gen.mjs` (project folder). `ageing.ts` turns its symptoms into answer pages. INSTEAD in match.ts names which of ours a researched one replaces.
- `Panel.tsx`: answer page and check-over list (ticks are kept in the browser). `Small.tsx`: the card of a small part without a shape of its own, such as the tailgate seal. `Rows.tsx`: the two groups under the search field, "Ages here" on cards.
- `spots.ts`: where each small part sits: rings [x, y, z, radius] and lines, `est` = "Position estimated", `from` = where "Show me" looks from, `clear` = bodywork shown through. Every part in ageing.json with `mark` needs a line here (tested).
- `lines.json`: lines along seals, worked out from the body. After the body changes: `MAKE=1 npx vitest run src/ui/wrong/lines.test.ts`.
- `marks.ts`: what is lit, "Show me", "Show me all". `src/scene/wrong/Glow.tsx`: lights parts with second meshes, draws rings, lines and dots (more than 12); `spread.ts` keeps the numbers apart. The car's materials are not touched.
- In match.ts, BEFORE and ALSO put causes that are no old rubber (pads, plugs, coolant level) among the researched ones; `warn` adds warnings the research left out.
- Electrical: `src/ui/fault`, `src/scene/fault` belong to the fault finder (S/shot-fault). A problem with `panel: 'fault'` shows its page instead of ours.
- Hooks: Find.tsx (answers above parts, `openFind(q, true)`), Card.tsx (Ages), Hud.tsx (button, More, WrongPage), CameraRig.tsx (WrongScene), index.html (same button), style.css (last line).

## Rules
- Tapping a part in a list opens its card and moves nothing; "Show me" and "Show me all" move the view.
- Closing the card brings the page back.
- "Known on this car" = a garage, Haynes or a recall names it for this Jazz; "Reported by owners" = forum or MOT posts; no tag = general.
- "Most likely first" only where a source gives an order; else "Check in this order".

- Electrical faults: `also.ts` names the worn parts shown at the end of a fault finder page ("Can also be worn", `Worn.tsx`). THEIRS in match.ts = our symptoms answered by their page; their page takes over our "do not drive".
- `host` in spots.ts lights the card a mark belongs to, where something else stands in front.

## Live
- 31 Dec 21:32:53 worn parts and "Old rubber and plastic" (backup S/shot-ageing/backup-213253, list ship.list).
- 31 Dec 21:46:28 one answer for the ABS light, search words, four marks (backup S/shot-ageing/backup-214628).
- 31 Dec 21:56:53 "Show me all" at the belt end from above, bodywork see-through where a mark is behind it, stray answers, same safety line on both pages of a complaint: STOPS in `also.ts` (backup S/shot-ageing/backup-215653).
- Next copy: `sync2.sh` merges live into w by line and stops at a conflict, then types and tests, then `ship.sh`. `sync.sh` and `merge.py` are out of date.

## Later
- The idler pulley's card (auxBelt has it) should also warn that the fans can start by themselves.
- Still two answers side by side, both of use: washers, air conditioning, power steering / heavy steering, door lock / door stuck, boot lamp / boot stuck, brake lamp / brake lights stay on, water in a lamp / fog lamps.
- "no sound from radio" finds nothing; "no sound" does.
- Burning smell, "Show me all": number 4 (belt) lies on the headlamp, because the list spans the whole car.
- Central locking: the first question (which fuse cover) does not show "Do not drive with a door that does not stay shut"; the search row and the next page do.
