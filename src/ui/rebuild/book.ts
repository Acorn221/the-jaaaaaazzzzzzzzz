import { FASTENERS, ITEM_COUNT, STEPS, type Fastener, type PartRef, type Phase } from '../../data/rebuild'
import { GEARBOX_ITEMS } from '../../scene/gearbox/items'
import { hiddenInside, scenes } from './logic'

export const ALL_PARTS = [...Object.keys(GEARBOX_ITEMS), 'clutchHousing', 'transmissionHousing'] as PartRef[]
export const SCENES = scenes(STEPS, ALL_PARTS)
export const nameOf = (p: PartRef) => (p === 'clutchHousing' ? 'Clutch housing' : p === 'transmissionHousing' ? 'Transmission housing' : GEARBOX_ITEMS[p]?.name ?? p)
export const countOf = (p: PartRef) => (ITEM_COUNT as Partial<Record<PartRef, number>>)[p] ?? 1
export const bolt = (id: string) => (FASTENERS as Record<string, Fastener | undefined>)[id]
export const bolts = (ids: string[] = []) => ids.map(bolt).filter((f): f is Fastener => !!f)
export const INSIDE = hiddenInside(SCENES)
/** The steps in runs of one phase, as they follow each other; a phase can come back later. */
export const RUNS = STEPS.reduce<{ phase: Phase; from: number; to: number }[]>((l, s, i) => { const r = l[l.length - 1]; if (r?.phase === s.phase) r.to = i; else l.push({ phase: s.phase, from: i, to: i }); return l }, [])
