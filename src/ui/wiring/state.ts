import { create } from 'zustand'
import { useUI } from '../../store'

/* Loaded with the page, so nothing here may bring in three (ui/start.test.ts). */
/** `picked`: id of the run or plug whose card is open (cards.ts). */
/** `own`: the fault finder draws with it and says everything itself, so the key and the card stay away. `path`: only these runs, all lit. */
export const useWiring = create<{ on: boolean; picked: string | null; own: boolean; path: string[] | null }>(() => ({ on: false, picked: null, own: false, path: null }))
/** Fixings and wiring share one place on the screen, so only one of them is on. */
export function showWiring(on: boolean) {
  const u = useUI.getState(); if (on) { u.set({ fixings: false, specs: false, selected: null, focus: null }) }
  useWiring.setState({ on, picked: null, own: false, path: null })
}
export const pickWire = (picked: string | null) => { if (picked) useUI.getState().set({ selected: null, focus: null, solo: 'auto' }); useWiring.setState({ picked }) }
useUI.subscribe((u, was) => {
  const w = useWiring.getState(); if (!w.on) return
  if (u.fixings && !was.fixings) useWiring.setState({ on: false, picked: null })
  else if (w.picked && ((u.selected && !was.selected) || u.specs || u.mode === 'drive')) useWiring.setState({ picked: null })
})
