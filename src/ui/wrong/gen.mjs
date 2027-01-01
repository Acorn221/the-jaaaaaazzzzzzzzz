/* Makes ageing.json here from research/ageing.json, with only what the pages show. Run from the project folder after the research file changes:
     node src/ui/wrong/gen.mjs */
import { readFileSync, writeFileSync } from 'node:fs'
const d = JSON.parse(readFileSync('research/ageing.json', 'utf8')), used = new Set()
/** Reported for this shape of car by more than owners alone, such as Haynes, a garage or a recall */
const firm = l => l.some(k => !/^(cj|ukp|mot)/.test(k) && !/^any car/i.test(d.sources[k].scope ?? ''))
const src = l => (l ?? []).map(k => { if (!d.sources[k]) throw new Error('no source ' + k); used.add(k); return k })
const drop = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)))
/** Remarks about our own work do not help the owner; what a colour or a sound means does. */
const OURS = /No source for this car|club threads|rest of the order is judged|not ageing rubber|not covered here|the rest is general|The rest is general|well-known causes too/
const note = s => (s ?? '').split(/(?<=[.!?]) /).filter(x => !OURS.test(x)).join(' ')
const parts = d.parts.map(p => drop({ id: p.id, card: p.card, near: p.near, place: p.place, name: p.name, mark: p.mark === 'card' ? undefined : 1, numbers: p.numbers, ages: p.ages, notice: p.notice, look: p.look, ignored: p.ignored, urgency: p.urgency, home: p.home, safety: p.safety, known: p.evidence === 'known' ? p.known : null, firm: p.evidence === 'known' && firm(p.sources) || undefined, guess: p.level?.place === 'general' || undefined, sources: src(p.sources) }))
const symptoms = d.symptoms.map(s => drop({ id: s.id, says: s.says, first: s.first, stop: s.stop, note: note(s.note), judged: s.order === 'judged' || undefined, causes: s.causes.map(c => drop({ parts: c.parts, tell: c.tell, known: c.evidence === 'known' ? (firm(c.sources) ? 2 : 1) : undefined, sources: src(c.sources) })), sources: src(s.sources) }))
const sources = Object.fromEntries([...used].sort().map(k => [k, drop({ title: d.sources[k].title.replace(/ ?\(research\/[^)]*\)/, ''), url: d.sources[k].url, scope: d.sources[k].scope })]))
writeFileSync('src/ui/wrong/ageing.json', JSON.stringify({ parts, symptoms, sources }))
console.log(parts.length, 'parts,', symptoms.length, 'symptoms')
