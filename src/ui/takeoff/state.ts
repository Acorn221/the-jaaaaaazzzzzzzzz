import { create } from 'zustand'
import { route, takePart, type Way } from '../../data/takeoff'

export type Page = 'pick' | 'job' | 'step'
/** Where someone is in one job, one way. Steps are kept by name, so a change to the data does not move the ticks. */
export interface Place { at: string | null; done: string[] }
interface Kept { places: Record<string, Place>; last: string | null }
interface State extends Kept { page: Page; id: string | null; way: Way; list: boolean; /** counts requests to show the move again */ again: number; /** a tapped part this mode has no way for */ hit: string | null; set: (p: Partial<State>) => void }
const KEY = 'jazz-take-off-1', NONE: Kept = { places: {}, last: null }
export const placeKey = (id: string, way: Way) => `${id}|${way}`
/** Reads `id|way`; null if that job is gone. */
export function jobOf(key: string | null): { id: string; way: Way } | null {
  const [id, way] = (key ?? '').split('|'); return takePart(id) && (way === 'off' || way === 'on') ? { id, way } : null
}
/** Reads what was saved; anything damaged is dropped, not trusted. */
export function recall(raw: string | null): Kept {
  try {
    const o = JSON.parse(raw ?? '') as Partial<Kept>; if (!o || typeof o !== 'object') return NONE
    const places: Kept['places'] = {}
    for (const [k, v] of Object.entries(o.places ?? {})) { const j = jobOf(k); if (!j || !v || !Array.isArray(v.done)) continue
      const keys = route(j.id, j.way).map(s => s.key); places[k] = { at: keys.includes(v.at as string) ? v.at : null, done: v.done.filter(d => keys.includes(d)) } }
    return { places, last: typeof o.last === 'string' && places[o.last] ? o.last : null }
  } catch { return NONE }
}
const read = () => { try { return localStorage.getItem(KEY) } catch { return null } }
export const keep = (s: Kept) => JSON.stringify({ places: s.places, last: s.last })
export const useTake = create<State>(set => ({ ...recall(read()), page: 'pick', id: null, way: 'off', list: false, again: 0, hit: null, set: p => set(p) }))
export const saved = { ok: true }
let last = ''
useTake.subscribe(s => { const t = keep(s); if (t === last) return; last = t; try { localStorage.setItem(KEY, t); saved.ok = true } catch { saved.ok = false } })
const get = useTake.getState
/** One and the same object each time: a new one per call would make React draw without end. */
const NOWHERE: Place = { at: null, done: [] }
export const placeOf = (s: Pick<State, 'places' | 'id' | 'way'>): Place => (s.id && s.places[placeKey(s.id, s.way)]) || NOWHERE
export const stops = (s: Pick<State, 'id' | 'way'>) => (s.id ? route(s.id, s.way) : [])
export const stopIndex = (s: State) => Math.max(0, stops(s).findIndex(x => x.key === placeOf(s).at))
export const openJob = (id: string, way: Way = 'off') => { if (takePart(id)) get().set({ page: 'job', id, way, list: false, hit: null }) }
export function goTo(i: number) {
  const s = get(), l = stops(s); if (!s.id || i < 0 || i >= l.length) return
  const k = placeKey(s.id, s.way); s.set({ page: 'step', list: false, last: k, places: { ...s.places, [k]: { ...placeOf(s), at: l[i].key } } })
}
export function doneNext() {
  const s = get(), l = stops(s), i = stopIndex(s), p = placeOf(s); if (!s.id) return
  const k = placeKey(s.id, s.way), done = p.done.includes(l[i].key) ? p.done : [...p.done, l[i].key]
  s.set({ places: { ...s.places, [k]: { ...p, done } } })
  if (i + 1 < l.length) goTo(i + 1); else get().set({ page: 'job', last: null })
}
export function startOver() { const s = get(); if (!s.id) return; const k = placeKey(s.id, s.way), { [k]: _, ...places } = s.places; s.set({ places, last: s.last === k ? null : s.last }) }
