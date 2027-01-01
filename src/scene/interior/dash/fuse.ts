import { create } from 'zustand'
/** Whether the driver's fuse cover is off. Shared with the fuse box in wiring/BodyElectrics.tsx. */
export const useFuse = create<{ off: boolean; /** The lid of the box under the bonnet is off: only for the fault finder */ hood: boolean; flip: () => void }>(set => ({ off: false, hood: false, flip: () => set(s => ({ off: !s.off })) }))
if (typeof window !== 'undefined') (window as any).__fuse = useFuse
