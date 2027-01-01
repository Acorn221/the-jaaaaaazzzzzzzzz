import { create } from 'zustand'
/** Whether the oil filler cap is off. A click on the cap flips it; the search panel's button does the same. */
export const useOilCap = create<{ off: boolean; flip: () => void }>(set => ({ off: false, flip: () => set(s => ({ off: !s.off })) }))
if (typeof window !== 'undefined') (window as any).__oilCap = useOilCap
