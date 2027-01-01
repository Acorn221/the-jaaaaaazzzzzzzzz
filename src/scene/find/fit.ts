/** Where the camera stands for the first view, and how much further back it goes in a narrow window or beside a wide panel. */
export const CAR: { at: [number, number, number]; look: [number, number, number]; fov: number } = { at: [4.6, 1.75, 3.7], look: [0.08, 0.68, 0], fov: 32 }
export const back = (w: number, h: number, side: number) => Math.min(2.5, Math.max(1, (1.45 * h) / w, (1.16 * h) / (w - side)))
/** Which edge a panel lies at: a wide one along the bottom, a narrow one at the side it is nearer to. */
export const edgeOf = (left: number, width: number, window: number) => (width > window * 0.7 ? 'bottom' : left + width / 2 < window / 2 ? 'left' : 'right')
