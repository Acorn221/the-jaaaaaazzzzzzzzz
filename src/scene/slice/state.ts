import { create } from 'zustand'

/* Apart from the rest, so that the panel does not bring three into the first load. */
/** False while the shaders that can cut are being built: the car stays whole and smooth until they are all there. */
export const useCut = create<{ ready: boolean }>(() => ({ ready: false }))
