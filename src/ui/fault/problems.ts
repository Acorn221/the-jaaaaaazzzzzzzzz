import { edits } from '../find/search'
import type { Problem } from '../wrong/types'
import list from './list.json'
import { says, things } from './words'

/** Kept apart from the ids of the other pages */
const OURS = 'el-'
export const circuitOf = (id: string) => (id.startsWith(OURS) ? id.slice(OURS.length) : id)
const p = (id: string, title: string, ask: string[]): Problem => ({ id, title, ask, group: 'electrical', answer: '', parts: [], panel: 'fault' })
const FUSES = p('el-fuses', 'Find a fuse or relay', ['fuse', 'fuses', 'fuse box', 'blown fuse', 'popped fuse', 'which fuse', 'relay', 'relays']), CABLE = p('el-cable', 'Damaged cable, chewed by animals', ['chewed wire', 'chewed cable', 'rats', 'mice', 'rodent damage', 'cut wire', 'broken wire', 'damaged wiring'])
/** More ways to say it than the research has */
const MORE: Record<string, string[]> = { starter: ['just clicks when I turn the key', 'engine does not turn over', 'starter does not crank'] }
const FAULTS = list.map(c => p(OURS + c.id, c.name, [...c.words, ...(MORE[c.id] ?? [])]))
/** The electrical faults of "Something's wrong". The answers themselves are in data/circuits.json and come with Panel.tsx. */
export const problems: Problem[] = [FUSES, CABLE, ...FAULTS]

const SAME: Record<string, string> = { headlight: 'headlamp', light: 'lamp', bulb: 'lamp', interior: 'room', courtesy: 'room', ceiling: 'room', back: 'rear', dip: 'dipped', low: 'dipped', full: 'main', high: 'main', stereo: 'radio', heated: 'heater', lighter: 'socket', taillight: 'tail', ac: 'aircon', lock: 'locking', driver: 'right', offside: 'right', nearside: 'left', blinker: 'indicator', washer: 'washer' }
const IDLE = new Set('the a an my is are it its in on of for to and or i car honda jazz not no dont doesnt wont isnt arent cant work works working dead out gone broken stopped stop stuck failed blown popped will does do go goes going up down fuse fuses relay relays where which one any side s t'.split(' '))
const BAD = /\b(not|no|dead|out|gone|broken|stopped|stuck|failed|blown|popped|fuses?|relays?|faulty|flickers?|flickering|intermittent|dim|dead|flash\w*|always on|light on|just clicks?|nothing happens)\b|\b\w+n['’]?t\b/
/** Not a matter of wires: the pages about worn parts answer these */
const WORN = /\b(cold|warm|hot|leak\w*|smell\w*|smear\w*|streak\w*|noise|noisy|squeal\w*|squeak\w*|rattl\w*|wet|water|mist\w*|condensation|loose)\b/
const mean = (w: string) => { const one = w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w; return SAME[one] ?? one }
const tokens = (s: string) => [...new Set(s.toLowerCase().replace(/\bhead ?(light|lamp)/g, 'headlamp').replace(/\b(air ?con(ditioning)?|a\/c)\b/g, 'aircon').replace(/\bdash ?board\b/g, 'dash').replace(/['’]s?\b/g, m => (m.length > 1 ? '' : m)).replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(w => w && !IDLE.has(w)).map(mean))]
const INDEX = FAULTS.map(f => ({ f, name: tokens(f.title), lines: [f.title, ...f.ask].map(tokens) })), KNOWN = [...new Set(INDEX.flatMap(x => x.lines.flat()))]
const spell = (w: string) => (w.length < 4 || KNOWN.includes(w) ? w : KNOWN.find(k => k.length > 3 && k[0] === w[0] && edits(w, k, 1) <= 1) ?? w)

/** Electrical answers to a question, best first; none if it does not say that something stopped, or asks for a fuse. */
export const askAll = (q: string): Problem[] => { const l = find(q); return l.length || /\bseats?\b/i.test(q) ? l : find(q.replace(STILL, ' not working')) }
/** "does not turn", "won't move": tried as "not working", only if the words as typed gave nothing. Not "won't turn off", which is stuck on, and not a seat, which is no wiring fault */
const STILL = /\b(does|do|did|will|is|are)? ?(not|\w+n['’]?t) (turn(ing)?|mov(e|ing)|spin(ning)?)( on)?\b(?! o(ver|ff))/i
function find(q: string): Problem[] {
  const t = q.toLowerCase()
  if (/\b(rats?|mice|mouse|rodents?|squirrels?|foxe?s?|martens?|chew\w*|gnaw\w*|nibbl\w*|bitten)\b/.test(t) || /\b(cut|broken|damaged|burnt|burned|melted|severed|frayed)\b.*\b(wires?|wiring|cables?|looms?|harness)\b/.test(t)) return [CABLE]
  if (/\bfuses?\s*(no\.?|number|nr)?\s*\d{1,2}\b/.test(t) || /\brelays?\b/.test(t) || /^\s*(a |the |my |blown |popped |which |where is the |find a )*(fuses?|fuse ?box(es)?)\s*(blown|popped|box|gone)?\s*\??$/.test(t)) return [FUSES]
  // two things that stopped together: the fuse they share
  const l = things(q); if (l.length > 1 && l.every(x => list.some(c => says(x, c)))) return [FUSES]
  if (!BAD.test(t) || WORN.test(t)) return []
  const w = tokens(q).map(spell); if (!w.length) return []
  const all = INDEX.map(x => ({ f: x.f, s: Math.max(...x.lines.map(o => { const n = w.filter(y => o.includes(y)).length; return n < w.length && !w.every(y => o.includes(y) || x.name.includes(y)) ? 0 : n / Math.sqrt(w.length * o.length) })) })).filter(x => x.s > 0.4).sort((a, b) => b.s - a.s)
  return all.filter(x => x.s > all[0].s - 0.35).slice(0, 4).map(x => x.f)
}
export const ask = (q: string): Problem | undefined => askAll(q)[0]
