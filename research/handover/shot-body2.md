# Tailgate step (body shape agent a2b00510aa9b4b1bc). LIVE since 31 Dec 12:44:35. Backup of the 8 files before it: scratchpad shot-body2/backup-live. Do NOT run apply.sh on live again.
Install: copy live to a new folder, `bash apply.sh THAT_COPY` (stops if a text no longer fits), then tsc, vitest, clash, then the same on live with backups of:
src/geo/body.ts, src/scene/Body.tsx, src/scene/body/{gate.ts,Boot.tsx}, src/scene/interior/boot/{geo.ts,Boot.tsx,boot.test.ts}, src/data/parts.ts.
apply.sh is for a copy WITHOUT the step; never run it twice on the same folder.
Clash: serve the copy on port 5881 (vite.my.config.ts in m/, own cacheDir), then in fit/: node dump.mjs open; node clash.mjs open. fit0/ holds live of 11:0x.
Pictures: pic/shc.mjs (close-ups), pic/shoot.mjs + pair.py (photo pairs), pic/roofless.mjs (before the interior loads), pic/phone.mjs (Lightest, from the build in new/out).
Open: opened strut runs less steeply than in photos; slivers at hinge slot and wiring tube end; step and blue gaps at the lid trim (same on live); front bumper x Part and Lower x Skin 1.3 and 2.5 mm deeper than live, not traced; seal a little heavy at the bottom against A10.
Could be deleted by the user (nothing deleted): m, live, fresh, old, new, vc-m, vc-live, fit*/snap, fit*/out in this folder.
