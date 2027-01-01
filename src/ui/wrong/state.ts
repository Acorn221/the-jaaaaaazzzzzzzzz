import { create } from 'zustand'
import { useUI } from '../../store'
import { showWiring, useWiring } from '../wiring/state'

/* Loaded with the page: no three, no data (ui/start.test.ts). */
/** `open`: id of the problem on screen, 'old' for "Old rubber and plastic", or null. `small`: the small part whose card is open. `q`: what was typed. `area`: the area unfolded in 'old'. */
export const useWrong = create<{ open: string | null; small: string | null; q: string; area: string | null }>(() => ({ open: null, small: null, q: '', area: null }))
const KEY = 'jazz-ageing', saved = (() => { try { return localStorage.getItem(KEY) === 'on' } catch { return false } })()
/** `on`: whether part cards and lists say what ages. Off unless the person switched it on, and kept for the next visit. `asked`: the one card opened from an age list or search, which says it in any case. */
export const useAgeing = create<{ on: boolean; asked: string | null }>(() => ({ on: saved, asked: null }))
export function setAgeing(on: boolean) { useAgeing.setState({ on, asked: null }); try { if (on) localStorage.setItem(KEY, 'on'); else localStorage.removeItem(KEY) } catch { /* then it lasts until the page is closed */ } }
/** The switch under More: on, and the list opens with it; off, and the list goes too. */
export function flipAgeing() { const on = !useAgeing.getState().on; setAgeing(on); if (on) openWrong('old'); else if (useWrong.getState().open === 'old') closeWrong() }
/** Call before opening the card of `id` from an age list or search. */
export const askAgeing = (id: string) => useAgeing.setState({ asked: id })
useUI.subscribe((u, was) => { const a = useAgeing.getState().asked; if (a && (u.selected !== was.selected || u.focus !== was.focus) && u.selected !== a && u.focus !== a) useAgeing.setState({ asked: null }) })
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
