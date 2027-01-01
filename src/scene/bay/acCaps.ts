import { create } from 'zustand'
/** Whether the caps are off the two service ports. A click on a cap flips it; the button on its card does the same. */
export const useAcCaps = create<{ low: boolean; high: boolean; flip: (k: 'low' | 'high') => void }>(set => ({ low: false, high: false, flip: k => set(s => ({ [k]: !s[k] }) as { low: boolean }) }))
if (typeof window !== 'undefined') (window as any).__acCaps = useAcCaps
