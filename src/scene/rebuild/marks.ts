import { create } from 'zustand'

/** Labels over the picture. The scene decides what they say and where they point; the panel draws them (ui/rebuild/Marks.tsx). */
export interface Mark { key: string; text: string; kind: 'move' | 'face' | 'number' | 'name'; weak?: boolean; /** stands to the left of its point */ left?: boolean }
export const useMarks = create<{ list: Mark[] }>(() => ({ list: [] }))
/** Called once a frame with each mark's place on screen, in pixels; null while it is behind the eye. Set by the panel. */
export const board: { put: ((at: Map<string, [number, number] | null>, w: number, h: number) => void) | null; tap: ((key: string) => void) | null } = { put: null, tap: null }
/** What the scene has to say: whether the gearbox has been built yet, and parts it could not find. */
export const useScene = create<{ ready: boolean; missing: string[] }>(() => ({ ready: false, missing: [] }))
