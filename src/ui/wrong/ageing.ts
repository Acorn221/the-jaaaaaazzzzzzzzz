import { TARGETS, whereIs } from '../find/targets'
import data from './ageing.json'
import type { Likely, Problem, Urgency } from './types'

/** Old rubber, plastic, foam and sealant, from research/ageing.json (see gen.mjs). */
export interface Old { id: string; card?: string; /** a small piece of `card`, or of nothing here: it gets a mark (spots.ts) and a card of its own */ mark?: 1; numbers?: { no: string; what: string }[]; firm?: boolean; near?: string; place?: string; name: string; ages: string; notice: string; look: string; ignored?: string; urgency: 'stop' | 'soon' | 'later'; home?: string; safety?: string; /** what was reported on this generation */ known?: string; guess?: boolean; sources?: string[] }
interface Symptom { id: string; says: string[]; first: string; stop?: string; note?: string; judged?: boolean; causes: { parts: string[]; tell: string; known?: 1 | 2; sources?: string[] }[]; sources?: string[] }
export const OLD = data.parts as Old[]
export const SYMPTOMS = data.symptoms as Symptom[]
const SOURCES = data.sources as Record<string, { title: string; url?: string; scope?: string }>, BY = new Map(OLD.map(o => [o.id, o]))
export const source = (k: string) => { const s = SOURCES[k]; return s ? `${s.title}${s.scope ? `. ${s.scope.replace(/\.$/, '')}.` : ''}` : k }
export const hurry = (o: Old): Urgency => (o.urgency === 'later' ? 'watch' : o.urgency)
/** The card to open and light up: its own, or the neighbour's. */
export const cardOf = (o: Old) => { const id = o.card ?? o.near; return id && TARGETS.has(id) ? id : null }
export const old = (id: string) => BY.get(id)
const sentence = (s: string) => /^.*?[.!?](?= |$)/.exec(s)?.[0] ?? s
export const placeOf = (o: Old) => { const t = o.card && TARGETS.get(o.card), n = o.near && TARGETS.get(o.near); return o.place ?? (t ? whereIs(t) : n ? `Near: ${n.name}` : '') }

export const AREAS = { bay: 'Under the bonnet', under: 'Underneath and at the wheels', doors: 'Doors, boot and seals', cabin: 'Cabin' } as const
export type OldArea = keyof typeof AREAS
/** The model's ten areas in four. */
export const AREA: Record<string, OldArea> = { bay: 'bay', engine: 'bay', gearbox: 'under', under: 'under', corner: 'under', steel: 'doors', doors: 'doors', boot: 'doors', outside: 'doors', cabin: 'cabin' }
export const areaOf = (o: Old): OldArea => AREA[TARGETS.get(cardOf(o) ?? '')?.place.area ?? 'bay']
const first = (o: Old) => ({ stop: 0, soon: 1, later: 2 })[o.urgency]
export const byArea = (Object.keys(AREAS) as OldArea[]).map(a => ({ area: a, title: AREAS[a], list: OLD.filter(o => areaOf(o) === a).sort((x, y) => first(x) - first(y)) })).filter(g => g.list.length)
/** What ages on the part of this card. */
export const agesOf = (card: string) => OLD.filter(o => o.card === card).sort((x, y) => first(x) - first(y))

/** A symptom of the research as an answer page. */
export const asProblem = (s: Symptom): Problem => {
  const parts = s.causes.flatMap(c => c.parts.map((id, i): Likely | null => { const o = BY.get(id); return o ? { id: cardOf(o), name: o.name, how: i ? `Or this. ${sentence(o.look)}` : c.tell, where: placeOf(o), old: o.mark ? o.id : undefined, urgent: hurry(o), known: c.known, guess: o.guess } : null })).filter(x => x !== null)
  const src = [...new Set([...(s.sources ?? []), ...s.causes.flatMap(c => c.sources ?? [])])]
  return { id: s.id, title: s.says[0][0].toUpperCase() + s.says[0].slice(1), ask: s.says, group: 'worn', answer: s.first, stop: s.stop, urgent: parts.some(q => q.urgent === 'stop') ? 'stop' : parts.some(q => q.urgent === 'soon') ? 'soon' : 'watch', parts, sourced: !s.judged, from: [...(s.note ? [s.note] : []), ...src.map(source)] }
}
