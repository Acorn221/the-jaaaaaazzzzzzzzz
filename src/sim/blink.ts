/** The one flasher relay: every indicator lamp and both dash arrows read it, so they all flash together. */
export interface Signals { indicator: -1 | 0 | 1; hazard: boolean }
/** Flashes per second. EST: inside the 60 to 120 a minute that UN Regulation 48 allows. */
export const FLASH_HZ = 1.45
/** Is this side's lamp lit at time t (seconds)? -1 = left, 1 = right. The hazard switch overrides the stalk without changing it. */
export const flashing = (u: Signals, side: number, t: number) => (u.hazard || u.indicator === side) && t * FLASH_HZ % 1 < 0.5
