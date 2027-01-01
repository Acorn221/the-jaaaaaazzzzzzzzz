import { SAID } from './said'
import { ASKED, MISSING } from './spots'
import { TARGETS, whereIs, type Target } from './targets'
import { AREAS } from './places'

/** Words that mean the same. Both the question and the parts are rewritten to the first of each line. */
const SAME = ['bonnet hood', 'boot trunk hatch', 'damper shock shocks absorber', 'windscreen windshield', 'petrol gas gasoline fuel', 'tyre tire', 'silencer muffler', 'gearbox transmission tranny', 'wing fender',
  'earth ground', 'spanner wrench', 'caliper calliper calipers callipers', 'headlamp headlight headlamps headlights', 'indicator blinker', 'fuse fuses fusebox', 'aerial antenna', 'disc disk rotor', 'driveshaft halfshaft', 'mirror mirrors', 'brake brakes', 'light lamp lights lamps']
const MAP = new Map(SAME.flatMap(l => { const w = l.split(' '); return w.map(x => [x, w[0]] as const) }))
const DROP = new Set(['the', 'a', 'my', 'where', 'is', 'of', 'for', 'to', 'in', 'on', 'and', 'car', 'find'])
export const words = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(Boolean).map(w => MAP.get(w) ?? w)

/** What people want to do. It never rules a part out, since few parts have these words. */
const DOING = new Set('change changing check checking replace replacing remove removing removal fix fixing repair repairing fit fitting refit swap new broken faulty problem location noise noisy whine whining'.split(' '))

/** Edits between two words, counting a swap of neighbours as one. Stops caring above `most`. */
export function edits(a: string, b: string, most: number) {
  if (Math.abs(a.length - b.length) > most) return most + 1
  let p2: number[] = [], p = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let low = i
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1)
      low = Math.min(low, c[j])
    }
    if (low > most) return most + 1
    p2 = p; p = c
  }
  return p[b.length]
}
/** 0 for no match, 1 for the same word. */
function match(q: string, list: string[]) {
  let best = 0
  for (const w of list) {
    if (w === q) return 1
    if (w.startsWith(q)) best = Math.max(best, 0.6 + 0.3 * q.length / w.length)
    else if (q.length >= 4 && w.length >= 4) { const most = q.length >= 8 ? 2 : 1, e = Math.min(edits(q, w, most), w.length > q.length ? edits(q, w.slice(0, q.length), most) + 0.3 : 9); if (e <= most) best = Math.max(best, 0.6 - 0.12 * e) }
  }
  return best
}
interface Entry { t: Target; also2: string; name: string[]; also: string[]; where: string[]; text: string[] }
const said = (t: Target) => [t.place.also, SAID[t.id]].filter(Boolean).join(' | ')
const INDEX: Entry[] = [...TARGETS.values()].map(t => ({ t, also2: ' ' + words(t.name + ' | ' + said(t)).join(' ') + ' ', name: words(t.name), also: words(said(t)), where: words(whereIs(t) + ' ' + AREAS[t.place.area]), text: words(t.text) }))
const ask = (q: string) => { const all = words(q), some = all.filter(w => !DROP.has(w)); return some.length ? some : all }

/** Answers to questions that are not a part's name. */
const asked = (q: string) => { const s = words(q).filter(w => !['the', 'my', 'a', 'is', 'in'].includes(w)).join(' '); return s ? ASKED.filter(a => a.when.test(s)).slice(0, 1) : [] }
export const advice = (q: string) => asked(q).flatMap(a => (a.say ? [a.say] : []))
/** Whether the question is about the wires themselves. "Earth" alone means the battery's lead. */
export const aboutWiring = (q: string) => /\b(wiring|wires?|looms?|harness(es)?|(earth|ground)(ing)? points?)\b/i.test(q)
export function search(q: string): Target[] {
  const first = [...new Set(asked(q).flatMap(a => a.ids))].flatMap(id => TARGETS.get(id) ?? [])
  if (advice(q).length) return first // loose matches below an answer would only confuse
  return [...first, ...byWord(q).filter(t => !first.includes(t))]
}
function byWord(q: string): Target[] {
  const w = ask(q), phrase = ' ' + w.join(' ') + ' '; if (!w.length) return []
  const out: [number, Target][] = []
  for (const e of INDEX) {
    let sum = 0, own = 0
    for (const x of w) {
      const n = match(x, e.name), a = match(x, e.also) * 0.95, p = match(x, e.where) * 0.35, d = x.length > 3 && e.text.includes(x) ? 0.2 : 0, s = Math.max(n, a, p, d)
      if (!s) { if (w.length > 1 && DOING.has(x)) continue; sum = -1; break }
      own = Math.max(own, n, a); sum += s
    }
    if (sum <= 0 || !own && w.length > 1 && sum < 0.5) continue
    // a short name that is all match beats a long one that happens to hold the word; loose gearbox pieces come after whole parts
    const hit = e.name.filter(n => w.some(x => match(x, [n]) > 0.55)).length / e.name.length
    out.push([sum / w.length + hit * 0.35 + (own ? 0 : -0.5) + (w.length > 1 && e.also2.includes(phrase) ? 0.5 : 0) - (/^(gb|fr)/.test(e.t.id) ? 0.3 : 0), e.t])
  }
  out.sort((a, b) => b[0] - a[0])
  const top = out[0]?.[0] ?? 0
  return out.filter(o => o[0] > top - 0.75).slice(0, 40).map(o => o[1])
}
/** Things asked for that the model does not have. */
export function missing(q: string) {
  const w = ask(q); if (!w.length || w.join('').length < 3) return []
  return MISSING.filter(m => { const list = words(m.name + ' ' + m.also); return w.every(x => match(x, list) > 0.55) && (w.length > 1 || words(m.name).every(n => match(w[0], [n]) > 0.55) || ['pollen', 'undertray', 'pcv', 'maf', 'tpms', 'inertia', 'immobilizer', 'obd', 'obd2', 'jack', 'tow', 'towing'].includes(w[0])) })
}
/** Whether the question is about what goes in at a service. */
export const aboutService = (q: string) => /\b(service|servicing|oil|coolant|antifreeze|fluids?|capacit(y|ies)|tyres?|tires?|pressures?|psi|bulbs?|spark plugs?|plug gap|intervals?)\b/i.test(q)
