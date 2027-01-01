import { create } from 'zustand'
import type { UI } from '../../../store'

/** The light switch's first position: sidelights, rear lights, number plate and dials, without the headlamps. Its button is on the sidelight's card (ui/find/acts.ts). */
export const useSide = create<{ on: boolean; flip: () => void }>((set, get) => ({ on: false, flip: () => set({ on: !get().on }) }))
/** Whether the sidelights and what goes with them are lit: with the headlamps too. */
export const sideOn = (u: Pick<UI, 'lights'>) => u.lights || useSide.getState().on
