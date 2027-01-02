/** The small picture with every number that stands in the two fuse boxes: ratings and slot numbers, one cell each. Drawn in FuseBoxes.tsx; no three here. */
export const WORDS = [...new Set(['7.5', '10', '15', '20', '30', '40', '50', '80', ...Array.from({ length: 29 }, (_, i) => String(i + 1))])]
export const ACROSS = 8, DOWN = 8
/** Left, lower, right and upper edge of a word's cell, 0 to 1, a little inside it. */
export function cellOf(text: string): [number, number, number, number] {
  const i = WORDS.indexOf(text); if (i < 0) throw new Error(`no cell for ${text}`)
  const x = i % ACROSS, y = Math.floor(i / ACROSS), e = 0.004; return [x / ACROSS + e, 1 - (y + 1) / DOWN + e, (x + 1) / ACROSS - e, 1 - y / DOWN - e]
}
