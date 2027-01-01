import { create } from 'zustand'
/** Whether the boot floor is lifted off the spare wheel. missing/BootFloor.tsx moves it. */
export const useBootFloor = create<{ up: boolean; flip: () => void }>(set => ({ up: false, flip: () => set(s => ({ up: !s.up })) }))
if (typeof window !== 'undefined') (window as any).__bootFloor = useBootFloor
