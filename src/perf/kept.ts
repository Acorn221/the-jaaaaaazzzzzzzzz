/**
 * Makes a thing once and hands out the same one from then on. For pictures, materials and shapes that a component makes for itself:
 * with useMemo they would be made again every time the body or the cabin is brought back, and the old ones would stay on the graphics card.
 * One keeper for each file, outside the component. `key` is a name, or whatever the thing is made from.
 */
export function keeper() {
  const all = new Map<unknown, unknown>()
  return <T>(key: unknown, make: () => T): T => { if (!all.has(key)) all.set(key, make()); return all.get(key) as T }
}
