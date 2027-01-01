import type { UI } from '../../store'
import { SPOTS } from '../../ui/find/spots'

/** Cards of the steel at the front, shared with the frame view (frame/items.ts). */
export const FRONT = ['frBeam', 'frSupport', 'frPanel', 'frLampPanel', 'frUpperRail'] as const
type Seen = Pick<UI, 'body' | 'explode' | 'selected' | 'hidden' | 'solo'>
/** The painted shell no longer covers this steel: see-through, gone, pulled apart, hidden by hand, or faded for a piece that was picked. */
export const bared = (u: Seen) => u.body !== 'solid' || u.explode > 0 || u.solo !== 'auto' || u.hidden.some(h => h === 'body' || SPOTS[h]?.part === 'body') || (FRONT as readonly (string | null)[]).includes(u.selected)
/** When phones fetch it. */
export const wanted = (u: Seen & Pick<UI, 'open'>) => u.open.bonnet || bared(u)
