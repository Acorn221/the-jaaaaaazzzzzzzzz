import { create } from 'zustand'
import type { PartRef, ShaftList } from '../../data/rebuild'

export type Tab = 'steps' | 'line' | 'measure' | 'more'
/** What this device remembers. Steps are kept by name, so that a change to the list does not move the marks. */
export interface Kept { step: string | null; done: string[]; ticks: string[]; readings: Record<string, string>; tab: Tab; line: LineId }
export type LineId = ShaftList['id']
interface State extends Kept {
  open: boolean; list: boolean; solid: boolean; /** part tapped in the picture or in a list */ picked: PartRef | null; /** what the picture shows on the Measure page */ limit: string | null
  /** in a step with many parts: which one is having its turn */ sub: number | null
  /** counts requests to show the move again */ again: number
  /** 'low' or 'full' height of the sheet on a phone */ tall: boolean
  set: (p: Partial<State>) => void
}
const KEY = 'jazz-gearbox-rebuild-1', NONE: Kept = { step: null, done: [], ticks: [], readings: {}, tab: 'steps', line: 'mainshaft' }
const strings = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : [])
/** Reads what was saved; anything damaged is dropped, not trusted. */
export function recall(raw: string | null): Kept {
  try {
    const o = JSON.parse(raw ?? '') as Partial<Kept>; if (!o || typeof o !== 'object') return NONE
    return {
      step: typeof o.step === 'string' ? o.step : null, done: strings(o.done), ticks: strings(o.ticks),
      readings: Object.fromEntries(Object.entries(o.readings ?? {}).filter((e): e is [string, string] => typeof e[1] === 'string')),
      tab: (['steps', 'line', 'measure', 'more'] as const).find(t => t === o.tab) ?? 'steps', line: (['mainshaft', 'countershaft', 'differential', 'selector'] as const).find(t => t === o.line) ?? 'mainshaft',
    }
  } catch { return NONE }
}
const read = () => { try { return localStorage.getItem(KEY) } catch { return null } }
export const keep = (s: Kept) => JSON.stringify({ step: s.step, done: s.done, ticks: s.ticks, readings: s.readings, tab: s.tab, line: s.line })
export const useRebuild = create<State>(set => ({ ...recall(read()), open: false, list: false, solid: false, picked: null, limit: null, sub: null, again: 0, tall: false, set: p => set(p) }))
let last = ''
export const saved = { ok: true }
useRebuild.subscribe(s => { const t = keep(s); if (t === last) return; last = t; try { localStorage.setItem(KEY, t); saved.ok = true } catch { saved.ok = false } })
export const flip = (l: string[], id: string) => (l.includes(id) ? l.filter(x => x !== id) : [...l, id])
