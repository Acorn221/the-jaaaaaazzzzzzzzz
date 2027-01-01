import { create } from 'zustand'
import { MODES, type Mode } from './linkage'
import { limitNote, still } from './motion'
/** Magic Seat settings. L is the wider 60 % section on the car's left, R the 40 % one. `long` lays the front passenger seat flat. `heads`: rear head restraint fitted. `front`: where each front seat stands, metres ahead of normal. */
export interface SeatState {
  L: Mode; R: Mode; long: boolean; heads: { L: boolean; R: boolean }; front: { L: number; R: number }
  set: (p: Partial<Pick<SeatState, 'L' | 'R' | 'long' | 'heads' | 'front'>>) => void; next: (k: 'L' | 'R') => void; head: (k: 'L' | 'R') => void
}
export const useSeats = create<SeatState>(set => ({
  L: 'normal', R: 'normal', long: false, heads: { L: true, R: true }, front: { L: 0, R: 0 },
  // the reclined front seat lies over the folded left section, so the two go together
  set: p => set(s => { const n = { ...s, ...p }; if (p.long) n.L = 'flat'; else if (p.L && p.L !== 'flat') n.long = false; return n }),
  next: k => set(s => { const m = MODES[(MODES.indexOf(s[k]) + 1) % MODES.length]; return k === 'L' ? { L: m, long: m === 'flat' && s.long } : { R: m } }),
  head: k => set(s => ({ heads: { ...s.heads, [k]: !s.heads[k] } })),
}))
/** Live positions, see motion.ts */
export const live = { L: still(), R: still(), long: 0 }
/** Line for the card, empty when everything is where it was asked to be. */
export const useSeatNote = () => useSeats(s => limitNote(s.front, s))
if (typeof window !== 'undefined') (window as unknown as Record<string, unknown>).__seats = { get state() { return useSeats.getState() }, set: (p: Partial<SeatState>) => useSeats.getState().set(p), live }
