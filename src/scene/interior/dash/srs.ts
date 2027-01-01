import { useUI } from '../../../store'
import { srs } from '../controls/shared'
export { srs }
/** Real time for a front bag to fill, seconds. EST: 25 to 35 ms is typical of front airbags; Honda's manual gives no figure. */
export const FILL = 0.03
export const SRS = { fired: false, /** seconds of car time since firing */ clock: 0, /** 0 to 1, how far a full bag has sunk back */ sag: 0 }
export const deploy = () => { if (!SRS.fired) { SRS.fired = true; SRS.clock = 0; SRS.sag = 0 } }
export const reset = () => { SRS.fired = false; SRS.clock = 0; SRS.sag = 0; srs.t = 0 }
/** Slowed down with everything else in the workshop. At full speed it is over in two frames, as in the car. */
export function stepSrs(dt: number) {
  if (!SRS.fired) return
  const ui = useUI.getState(); SRS.clock += dt * (ui.mode === 'workshop' ? Math.min(1, Math.max(0.004, ui.slow)) : 1)
  srs.t = Math.min(1, SRS.clock / FILL); const s = Math.min(1, Math.max(0, SRS.clock - FILL * 4) / 0.6); SRS.sag = s * s * (3 - 2 * s)
}
if (typeof window !== 'undefined') (window as unknown as { __srs: unknown }).__srs = { deploy, reset, state: SRS, srs }
