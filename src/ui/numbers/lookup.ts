import { NO_NUMBER, ALSO_FITS, OTHER_MAKES, SERVICE, SHIMS, TOOL_SIZES, US_DIFFERS } from '../../data/extra'
import { FIXINGS, type Fixing } from '../../data/fixings'
import { pieceOf, type Piece } from '../../data/pieces'
import { FIXING_NUMBERS, NUMBERS } from '../../data/numbers'
import { TORQUES } from '../../data/torques'

export interface PartNumber { name: string; number: string; count: string; note: string; old: string[]; mark: string; us: boolean }
/** `figure`: the value is an answer. Otherwise it says why there is none. `cable`: read on a page for cars with a throttle cable, which this car has not. */
export interface Torque { what: string; value: string; thread: string; how: string; page: string; fixings: string[]; job: string; tool: string; guess: boolean; figure: boolean; cable: boolean }
export interface Service { group: string; what: string; value: string; note: string; cards: string[]; source: string; guess: boolean }

/** "@id,id" lines followed by rows of cells between bars. */
function read<T>(text: string, row: (c: string[]) => T) {
  const out = new Map<string, T[]>(); let ids: string[] = []
  for (const l of text.split('\n')) {
    if (!l) continue
    if (l[0] === '@') { ids = l.slice(1).split(','); continue }
    const r = row(l.split('|').map(x => x.trim())); for (const id of ids) out.set(id, [...(out.get(id) ?? []), r])
  }
  return out
}
export const numbers = read(NUMBERS, ([name, number, count = '', note = '', old = '', mark = '']): PartNumber => ({ name, number, count, note, old: old ? old.split(',') : [], mark: mark === 'eu' ? 'e' : mark, us: mark === 'eu' }))
export const torques = read(TORQUES, ([what, value, thread = '', how = '', page = '', fix = '', job = '', tool = '', e = '']): Torque => ({ tool, guess: e === 'e', what, value, thread, how, page, fixings: fix ? fix.split(',') : [], job, figure: value[0] === '{', cable: !!page && page.split(' ').every(p => /^(07|95|M3)/.test(p)) }))
export const fixingNumbers = new Map(FIXING_NUMBERS.trim().split('\n').map(l => { const [k, n, old = ''] = l.split('|').map(x => x.trim()); return [k, { number: n, old }] as const }))
const rows = (t: string) => t.split('\n').filter(Boolean).map(l => l.split('|').map(x => x.trim()))
const guess = (e?: string) => (e === 'e' ? ' (Estimated)' : '')
/** By Honda number: the same part from other makes, and the other cars that use it. */
export const makes = new Map(rows(OTHER_MAKES).map(([n, v, note, , e]) => [n, { list: v.split(';').map(x => x.trim()), note, guess: guess(e) }] as const))
export const fits = new Map(rows(ALSO_FITS).map(([n, v, , e]) => [n, v + guess(e)] as const))
const tools = new Map(rows(TOOL_SIZES).flatMap(([k, v, , e]) => k.split(',').map(i => [i, (e === 'e' ? 'usually ' : '') + v] as const)))
export const toolOf = (f: Fixing) => pick(tools, f.id) ?? torqueOf(f)?.tool ?? ''
/** The tool for a torque row: its own, or the one its bolt on the car has. */
export const toolFor = (t: Torque) => t.tool || t.fixings.map(k => tools.get(k)).find(Boolean) || ''
/** What a card without a number says. */
const none = new Map(rows(NO_NUMBER).flatMap(([k, says]) => k.split(',').map(i => [i, says] as const)))
/** Where a row of a card's numbers sits on the car. The first row is the card's own part unless the list says otherwise. */
export const placeOfRow = (card: string, p: PartNumber): Piece | undefined => pieceOf(card, p.number) ?? (numbers.get(card)?.[0] === p ? { card } : undefined)
export const noNumber = (id: string) => none.get(id) ?? 'No part number found. Ask a Honda dealer with your VIN.'
export const usDiffers = new Map(rows(US_DIFFERS).map(([id, says]) => [id, says] as const))
/** Shims to choose from by measuring, thin to thick. */
export const shims = new Map([...read(SHIMS, ([n, t, step, count]) => Array.from({ length: +count }, (_, i) => ({ number: +n.slice(0, 5) + i + n.slice(5), mm: (+t + i * +step).toFixed(2) })))].map(([id, l]) => [id, l.flat().sort((a, b) => +a.mm - +b.mm)] as const))
let group = ''
export const service = SERVICE.split('\n').filter(Boolean).flatMap((l): Service[] => {
  if (l[0] === '@') { group = l.slice(1); return [] }
  const [what, value, note = '', cards = '', source = '', e] = l.split('|').map(x => x.trim()); return [{ group, what, value, note, cards: cards ? cards.split(',') : [], source, guess: e === 'e' }]
})
/** The service data by group, the one with most of the asked words first. */
export function serviceFor(q: string) {
  const words = q.toLowerCase().split(/[^a-z]+/).map(w => w.replace(/s$/, '')).filter(w => w.length > 2)
  const hits = (g: string) => Math.max(...service.filter(x => x.group === g).map(x => words.filter(w => `${g} ${x.what} ${x.value}`.toLowerCase().includes(w)).length))
  return [...new Set(service.map(x => x.group))].map(g => [g, service.filter(x => x.group === g)] as const).sort((a, b) => hits(b[0]) - hits(a[0]))
}
const byFixing = new Map([...torques.values()].flat().flatMap(t => t.fixings.map(f => [f, t] as const)))

/** As Honda writes it: 15400-RBA-F01, 95701-06025-08. */
export const dashed = (n: string) => {
  const s = n.replace('*', ''), hard = s.length === 10 && /^\d+$/.test(s) || s.length === 12 && /^9[2-8]/.test(s)
  if (s.length === 14) return [s.slice(0, 5), s.slice(5, 8), s.slice(8, 12), s.slice(12)].join('-')
  return (hard ? [s.slice(0, 5), s.slice(5, 10), s.slice(10)] : [s.slice(0, 5), s.slice(5, 8), s.slice(8)]).filter(Boolean).join('-')
}
const lbf = (nm: number) => { const x = nm * 0.737562; return x > 10 ? String(Math.round(x)) : x.toFixed(1).replace(/\.0$/, '') }
/** {29} becomes "29 N·m (21 lbf·ft)". */
export const spoken = (s: string) => s.replace(/\{([\d.]+)(?:-([\d.]+))?\}/g, (_, a: string, b?: string) => (b ? `${a} to ${b} N·m (${lbf(+a)} to ${lbf(+b)} lbf·ft)` : `${a} N·m (${lbf(+a)} lbf·ft)`))

/** A fixing's names in these lists, the closest first: its own id, without its side, without its number. */
export const keysOf = (id: string) => { const side = id.replace(/-[LR]$/, ''); return [id, side, side.replace(/-?\d+$/, '')] }
const pick = <T,>(m: Map<string, T>, id: string) => { for (const k of keysOf(id)) { const v = m.get(k); if (v) return v } }
export const torqueOf = (f: Fixing) => pick(byFixing, f.id)
export const numberOf = (f: Fixing) => pick(fixingNumbers, f.id)
/** The torque of one bolt in words, with its figure from fixings.ts when this list has no row for it. */
export function torqueText(f: Fixing) {
  const t = torqueOf(f)
  if (t) return [t.figure ? spoken(t.value) + (t.thread ? `, thread ${t.thread}` : '') : spoken(t.value).replace(/\.$/, ''), spoken(t.how).replace(/\.$/, ''), t.guess && 'Estimated', t.figure && t.cable && 'Check your manual'].filter(Boolean).join('. ') + '.'
  return f.torque && spoken(f.torque.replace(/([\d.]+) N·m/g, '{$1}'))
}

const plain = (x: string) => x.toUpperCase().replace(/[^A-Z0-9]/g, '')
export const OLD_PART = 'Estimated: compare with your old part', BY_VIN = 'Check by VIN before ordering.', COLOUR = /Z[A-Y]$/, COLOURS = 'The last letters are the colour or cloth: compare with yours.'
/** The numbers of these cards as text to copy or print: part, number, count. Each number stands once. */
export function listOf(ids: string[]) {
  const seen = new Set<string>()
  const l = ids.flatMap(id => numbers.get(id) ?? []).filter(r => !seen.has(r.number) && seen.add(r.number))
  if (!l.length) return ''
  return [...l.map(r => [r.name, dashed(r.number), r.count && `x ${r.count}`].filter(Boolean).join(', ') + [r.mark === 'e' && OLD_PART, r.note].filter(Boolean).map(x => `. ${x}`).join('')), l.some(r => COLOUR.test(r.number)) && COLOURS, BY_VIN].filter(Boolean).join('\n')
}

/** Cards that hold a part with this number, or one that it replaces, with the name and number to show. `n` comes from numberIn(). */
export function byNumber(n: string) {
  const out = new Map<string, string>(), hit = (x: string) => { const s = x.replace('*', ''); return s.startsWith(n) || (n.length > s.length && s.length > 9 && n.startsWith(s)) }
  for (const [id, rows] of numbers) for (const r of rows) {
    if (out.has(id)) break
    const old = r.old.find(hit), n = dashed(r.number) + guess(r.mark)
    if (hit(r.number)) out.set(id, `${r.name}: ${n}`); else if (old) out.set(id, `${r.name}: ${n} replaces ${dashed(old)}`)
  }
  for (const [id, l] of shims) { const x = l.find(y => hit(y.number)); if (x && !out.has(id)) out.set(id, `Shim, ${x.mm} mm: ${dashed(x.number)}`) }
  for (const [honda, m] of makes) { const same = m.list.find(x => plain(x).includes(n)); if (same) for (const [id, rows] of numbers) { const r = rows.find(x => x.number === honda); if (r && !out.has(id)) out.set(id, `${r.name}: ${dashed(honda)}${guess(r.mark)}, same as ${same}${m.guess}`) } }
  for (const f of FIXINGS) { const x = numberOf(f); if (x && !out.has(f.holds) && (hit(x.number) || (x.old && hit(x.old)))) out.set(f.holds, `${f.name.replace(/, (left|right)$/, '')}: ${dashed(x.number)}`) }
  return out
}
