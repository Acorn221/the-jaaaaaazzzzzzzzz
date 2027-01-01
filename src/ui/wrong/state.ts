import { create } from 'zustand'
import { useUI } from '../../store'
import { showWiring, useWiring } from '../wiring/state'

/* Loaded with the page: no three, no data (ui/start.test.ts). */
/** `open`: id of the problem on screen, 'old' for "Old rubber and plastic", or null. `small`: the small part whose card is open. `q`: what was typed. `area`: the area unfolded in 'old'. */
export const useWrong = create<{ open: string | null; small: string | null; q: string; area: string | null }>(() => ({ open: null, small: null, q: '', area: null }))
/** `own`: the fault finder draws its wires itself and wants them again after "Back" */
const clear = () => { const w = useWiring.getState(); if (w.on && !w.own) showWiring(false); const u = useUI.getState(); u.set({ selected: null, focus: null, solo: 'auto', specs: false, ...(u.fixings && { fixings: false }) }) }
export function openWrong(open: string, q = '', area: string | null = null) { clear(); useWrong.setState({ open, small: null, q, area }) }
export function openSmall(small: string) { clear(); useWrong.setState({ small }) }
export const closeSmall = () => useWrong.setState({ small: null })
export const closeWrong = () => useWrong.setState({ open: null, small: null })
// the wiring, driving and the specs need its place. A chosen view keeps the page. `own`: the fault finder's page draws its wires itself
useWiring.subscribe((w, was) => { if (w.on && !was.on && !w.own) closeWrong() })
useUI.subscribe((u, was) => {
  const w = useWrong.getState(); if (!w.open && !w.small) return
  if ((u.specs && !was.specs) || (u.mode === 'drive' && was.mode !== 'drive')) closeWrong(); else if (w.small && u.selected && !was.selected) closeSmall()
})
