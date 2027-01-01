const IDLE = new Set('the and not my is are both dead out working work works broken stopped gone does doesnt dont wont light lights lamp lamps left right'.split(' '))
const list = (s: string) => s.toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(w => w.length > 2)
/** "radio and room lamp dead" to its two things */
export const things = (q: string) => q.split(/\band\b|[,+&]/i).map(s => s.trim()).filter(Boolean)
/** Whether a circuit is meant: every telling word stands in its name or in what people call it. */
export function says(part: string, c: { name: string; words: string[] }) {
  const w = list(part).filter(x => !IDLE.has(x)), own = [c.name, ...c.words].map(list)
  return w.length > 0 && own.some(o => w.every(x => o.some(y => y === x || y === x + 's' || y + 's' === x)))
}
