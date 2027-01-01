import { useUI, type Slice } from '../store'
import { rig } from '../scene/find/rig'
import { useCut } from '../scene/slice/state'

/** How far each cut can be moved, in car axes, and where it starts: along the middle, through the engine, and at the height of the seats. */
const REACH = { z: [-0.84, 0.84, 0.02], x: [-1.9, 1.9, 1.37], y: [0.16, 1.5, 0.62] } as const
const NAMES: [Slice['axis'], string][] = [['z', 'Lengthways'], ['x', 'Across'], ['y', 'Level']]
/** The half nearer to the eye goes, so that the cut faces whoever is looking and the view can stay where it is. */
function facing(axis: Slice['axis'], at: number): Slice { const eye = rig.snapshot()[{ x: 0, y: 1, z: 2 }[axis]] ?? 1; return { axis, at, side: eye > at ? -1 : 1 } }
export const startSlice = (axis: Slice['axis'] = 'z') => useUI.getState().set({ slice: facing(axis, REACH[axis][2]) })

export function SlicePanel() {
  const s = useUI(u => (u.mode === 'workshop' ? u.slice : null)), set = useUI(u => u.set), ready = useCut(c => c.ready); if (!s) return null
  const [lo, hi] = REACH[s.axis]
  return (
    <section className="panel slice" aria-label="Slice" data-pane="bottom">
      <div className="head"><h2>{ready ? 'Slice' : 'Cutting…'}</h2><button type="button" className="btn" onClick={() => set({ slice: { ...s, side: s.side > 0 ? -1 : 1 } })}>Other side</button><button type="button" className="btn" onClick={() => set({ slice: null })}>Close</button></div>
      <div className="seg" role="group" aria-label="Direction of the cut">{NAMES.map(([a, t]) => <button key={a} type="button" aria-pressed={a === s.axis} onClick={() => a !== s.axis && startSlice(a)}>{t}</button>)}</div>
      <input type="range" aria-label="Place of the cut" min={lo} max={hi} step={0.005} value={s.at} onChange={e => set({ slice: { ...s, at: +e.target.value } })} />
    </section>
  )
}
