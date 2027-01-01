import { create } from 'zustand'
/**
 * How far the glovebox is taken apart, in the order of Honda's workshop manual for the European Jazz ("Dust and Pollen Filter
 * Replacement", "Inner Glove Box Removal"): 0 shut, 1 lid open, 2 inner box pulled out, 3 filter tray slid out, 4 filter lifted off it.
 * `go` can jump: the pieces still move one after the other, in both directions.
 */
export type GloveStep = 0 | 1 | 2 | 3 | 4
export const useGlove = create<{ step: GloveStep; go: (step: GloveStep) => void }>(set => ({ step: 0, go: step => set({ step }) }))
/** Where it is now, on its way to `step`. */
export const glove = { t: 0 }
/** Called once a frame by Glovebox.tsx. */
export function stepGlove(dt: number) { const to = useGlove.getState().step, d = Math.min(dt, 0.05) * 1.25; glove.t += Math.min(d, Math.max(-d, to - glove.t)) }
/** 0 to 1 through the move that ends at a step, easing in and out. */
export const part = (step: number) => { const k = Math.min(1, Math.max(0, glove.t - step + 1)); return k * k * (3 - 2 * k) }
/** Way of the filter tray: straight out towards the seats, clear of the blower and short of the open lid's edge. EST for how far it is drawn */
export const TRAY_OUT = 0.31, FILTER_UP = 0.045
if (typeof window !== 'undefined') Object.assign(window as any, { __glove: useGlove, __gloveAt: glove })
