import { create } from 'zustand'

/** How far the car has loaded, for the panels: the same number as `at` in stage.tsx, 0 until the whole outside is on screen.
    The panels are up before the 3D code is, so they must not import stage.tsx, which brings three with it. join.ts passes the number on. */
export const useArrived = create<{ at: number; /** The car's code did not arrive, so nothing is loading any more. */ failed: boolean }>(() => ({ at: 0, failed: false }))
