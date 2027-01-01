import { beforeEach, expect, it, vi } from 'vitest'
import { useArrived } from '../../perf/at'
import { shut, useUI } from '../../store'
import { choose, close, goBack, hidePart, showMe, takeThere, useFound } from '../../ui/find/actions'
import { pickWire, showWiring } from '../../ui/wiring/state'
import { between, turned } from './flight'
import { poseFor } from './frame'
import { TARGETS } from '../../ui/find/targets'
import { rig } from './rig'

// The view belongs to the person: it moves only when they ask for it.
const cam = [1, 2, 3, 0.1, 0.2, 0.3, 34], fly = vi.fn()
beforeEach(() => { fly.mockClear(); rig.fly = fly; rig.snapshot = () => [...cam]; rig.offset = () => [17, -40]; rig.touched = false; rig.want = null; useArrived.setState({ at: 1 }); useUI.getState().set({ mode: 'workshop', selected: null, focus: null, before: null, hidden: [], open: shut }) })
const asks = () => [useUI.getState().shot, useUI.getState().viewTick, fly.mock.calls.length, rig.want]

it('leaves the view alone when a part is picked, passed on from, hidden or closed, and with the wiring', () => {
  const was = asks()
  choose('headlightBulb'); choose('windowRegulator'); hidePart(); choose('battery'); close(); showWiring(true); pickWire('x'); pickWire(null); showWiring(false)
  expect(asks()).toEqual(was); expect(useUI.getState().open).toEqual(shut); expect(useUI.getState().before).toBe(null)
})
it('looks first when something is chosen by name, and goes there only if told to', () => {
  const was = useUI.getState().shot
  showMe('windowRegulator'); expect(useUI.getState().shot).toBe(was); expect(useUI.getState().open.FR).toBe(false); expect(rig.want?.id).toBe('windowRegulator')
  rig.want!.go(); expect(useUI.getState().shot).toBe(was + 1); expect(useUI.getState().open.FR).toBe(true); expect(rig.want).toBe(null)
  showMe('battery', true); expect(useUI.getState().shot).toBe(was + 2)
  showMe('horn'); close(); expect(rig.want).toBe(null)
})
it('goes back to exactly the view one had, with the picture where it was', () => {
  takeThere('windowRegulator'); rig.snapshot = () => [9, 9, 9, 9, 9, 9, 50]; takeThere('battery'); goBack() // not looked round in between
  expect(fly).toHaveBeenLastCalledWith({ at: [1, 2, 3], look: [0.1, 0.2, 0.3], fov: 34, off: [17, -40] }, true); expect(useUI.getState().open).toEqual(shut); expect(useFound.getState().there).toBe(null)
  takeThere('battery'); rig.touched = true; rig.snapshot = () => [5, 5, 5, 0, 0, 0, 40]; takeThere('horn'); goBack(); expect(fly.mock.lastCall![0].at).toEqual([5, 5, 5])
})
it('keeps the direction of view if the part shows from there, and turns only as far as it must', () => {
  const angle = (a: number[], b: number[]) => (Math.acos(Math.min(1, a.reduce((s, x, i) => s + x * b[i], 0) / Math.hypot(...a) / Math.hypot(...b))) * 180) / Math.PI
  expect(angle(turned([1, 0.2, 1], [1, 0, 1], 35), [1, 0.2, 1])).toBeLessThan(1e-4)
  for (const now of [[-1, 0.3, 0.2], [0, 1, 0.1], [0.4, 0.1, -1]] as const) { const d = turned(now, [1, 0.3, 0.8], 35); expect(angle(d, [1, 0.3, 0.8])).toBeCloseTo(35, 1); expect(angle(d, now as unknown as number[])).toBeCloseTo(angle([1, 0.3, 0.8], now as unknown as number[]) - 35, 1) }
  const t = TARGETS.get('battery')!, b = t.box!, c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], best = poseFor(b, t.place), eye = best.at.map((x, i) => c[i] + (x - c[i]) * 3) as [number, number, number], p = poseFor(b, t.place, eye)
  expect(angle(p.at.map((x, i) => x - p.look[i]), eye.map((x, i) => x - c[i]))).toBeLessThan(0.01)
})
it('flies round what is looked at, never through it, and ends exactly', () => {
  const a = [3, 1, 0] as const, b = [-3, 1, 0.5] as const, o = [0, 0.5, 0] as const
  expect(between(a, o, b, o, 0).at).toEqual(a); expect(between(a, o, b, o, 1).at).toEqual(b)
  for (let k = 0; k <= 1; k += 0.1) { const { at } = between(a, o, b, o, k); expect(Math.hypot(at[0], at[1] - 0.5, at[2])).toBeGreaterThan(2.9) }
  // the short way round, across the line where the angle starts again
  expect(between([0.1, 0, -3], [0, 0, 0], [-0.1, 0, -3], [0, 0, 0], 0.5).at[2]).toBeCloseTo(-3, 1)
})
it('is moved from a known list of places only', () => {
  const files = import.meta.glob<string>('../../**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true })
  expect(Object.keys(files).length).toBeGreaterThan(200)
  const found = Object.keys(files).filter(f => !/\.test\./.test(f) && /rig\.fly\(|shot: \w+\.shot \+ 1/.test(files[f])).map(f => f.split('/').pop())
  expect(found.sort()).toEqual(['FindScene.tsx', 'Rebuild.tsx', 'Scene.tsx', 'TakeOff.tsx', 'actions.ts', 'marks.ts']) // Scene.tsx: "Show me" of the fault finder; TakeOff.tsx: going to a step
})
