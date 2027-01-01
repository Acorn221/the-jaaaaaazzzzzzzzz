import { FIXINGS, type Fixing, type FixingKind } from '../fixings'
import { HELPERS, TAKE } from './parts'
import type { TakePart, TakeStep } from './types'

export { NOT_HERE, SOURCES, TAKE, YARD } from './parts'
export type { Level, Piece, TakePart, TakeStep, V3 } from './types'
export type Way = 'off' | 'on'
/** A step with the part it belongs to. `key` is what is remembered. */
export interface Stop extends TakeStep { key: string; of: TakePart }
const BY = new Map([...HELPERS, ...TAKE].map(p => [p.id, p])), FIX = new Map(FIXINGS.map(f => [f.id, f]))
export const takePart = (id: string | null) => (id && !BY.get(id)?.helper ? BY.get(id) ?? null : null)
export const fixing = (id: string) => FIX.get(id)
/** The part and all that has to be off before it, in working order. Throws on a circle. */
export function partsFor(id: string): TakePart[] {
  const out: TakePart[] = [], open = new Set<string>()
  const walk = (k: string) => {
    const p = BY.get(k); if (!p) throw new Error(`No way off for ${k}`)
    if (out.includes(p)) return; if (open.has(k)) throw new Error(`${k} has to come off before itself`)
    open.add(k); p.first.forEach(walk); open.delete(k); out.push(p)
  }
  walk(id); return out
}
/** All steps in the order they are done. Going on is the way back. */
export function route(id: string, way: Way): Stop[] {
  const all = partsFor(id).flatMap(p => p.steps.map(s => ({ ...s, key: `${p.id}/${s.id}`, of: p })))
  return way === 'off' ? all.filter(s => !s.only) : all.reverse()
}
export const fixesOf = (stops: Pick<TakeStep, 'fix'>[]) => stops.flatMap(s => s.fix ?? []).map(id => FIX.get(id)!).filter(Boolean)
/** How many of each kind: marked ones and those only counted. */
export function tally(stops: Pick<TakeStep, 'fix' | 'more'>[]): [FixingKind, number][] {
  const n = new Map<FixingKind, number>(), add = (k: FixingKind, by: number) => n.set(k, (n.get(k) ?? 0) + by)
  fixesOf(stops).forEach(f => add(f.kind, 1)); stops.forEach(s => s.more?.forEach(m => add(m.kind, m.n))); return [...n]
}
const NO_TOOL: Partial<Record<FixingKind, string>> = { clip: 'Clip tool or small flat screwdriver', bolt: 'Socket set', nut: 'Socket set', screw: 'Screwdriver set' }
export const toolOf = (f: Pick<Fixing, 'tool' | 'kind'>) => f.tool ?? NO_TOOL[f.kind] ?? null
export function toolsFor(stops: Pick<TakeStep, 'fix' | 'tools' | 'more'>[]): string[] {
  return [...new Set([...fixesOf(stops).map(toolOf), ...stops.flatMap(s => [...(s.tools ?? []), ...(s.more ?? []).map(m => (s.tools ? null : NO_TOOL[m.kind] ?? null))])].filter((t): t is string => !!t))]
}
/** Everything to bring for a job. A tool that another line names more fully is left out. */
export function bring(id: string): string[] {
  const l = [...new Set(partsFor(id).flatMap(p => p.bring ?? toolsFor(p.steps)))]; return l.filter(t => !l.some(x => x !== t && x.startsWith(t)))
}
/** Doors and lids that are open at a step, and what is off the car before it: worked out from the way off, so both directions agree. */
export function stateAt(id: string, key: string) {
  const all = route(id, 'on').reverse(), i = all.findIndex(s => s.key === key), before = all.slice(0, i), open = all.slice(0, i + 1).flatMap(s => s.open ?? [])
  return { open: [...new Set(open)], off: before.flatMap(s => s.off ?? []), glove: [...before].reverse().find(s => s.glove !== undefined)?.glove ?? 0 }
}
