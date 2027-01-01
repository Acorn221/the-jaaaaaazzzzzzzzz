import { create } from 'zustand'
/** Whether the air's way is drawn. Off until someone asks for it. */
export const useAir = create<{ on: boolean; flip: () => void }>((set, get) => ({ on: false, flip: () => set({ on: !get().on }) }))
