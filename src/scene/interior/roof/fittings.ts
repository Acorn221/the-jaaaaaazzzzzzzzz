import { create } from 'zustand'
/** Visors turned down, and the mirror's lever: things on the roof a click moves. */
interface Fittings { visorL: boolean; visorR: boolean; night: boolean; visor: (k: 'visorL' | 'visorR') => void; dip: () => void }
export const useFittings = create<Fittings>((set, get) => ({ visorL: false, visorR: false, night: false, visor: k => set({ [k]: !get()[k] } as Partial<Fittings>), dip: () => set({ night: !get().night }) }))
if (typeof window !== 'undefined') (window as unknown as { __fittings: unknown }).__fittings = useFittings
