/** Where the camera stands for the first view, and how much further back it goes in a narrow window or beside a wide panel.
    The still picture in index.html is laid over the car by the same sums, and start.test.ts checks that both agree: change it there too. */
export const CAR: { at: [number, number, number]; look: [number, number, number]; fov: number } = { at: [4.6, 1.75, 3.7], look: [0.08, 0.68, 0], fov: 32 }
export const back = (w: number, h: number, side: number) => Math.min(2.5, Math.max(1, (1.45 * h) / w, (1.16 * h) / (w - side)))
/** The still pictures, for wide windows, for phones held sideways and for upright phones: how far back the camera stood, how much taller than the window's view they are, and their shape (width over height). */
export const STILLS = { wide: { back: 1, tall: 1.5, shape: 2 }, side: { back: 1, tall: 1.5, shape: 2 }, tall: { back: 2.5, tall: 1.5, shape: 0.5 } }
/** From this distance on the picture for upright phones is used. */
export const TURN = 1.5
/** Which edge a panel lies at: a wide one along the bottom, a narrow one at the side it is nearer to. */
export const edgeOf = (left: number, width: number, window: number) => (width > window * 0.7 ? 'bottom' : left + width / 2 < window / 2 ? 'left' : 'right')
