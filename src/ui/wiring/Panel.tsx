import { use, useMemo, useState } from 'react'
import { built } from '../../perf/build'
import { useUI } from '../../store'
import { CARDS, type Level, warning } from './cards'
import { pickWire, showWiring, useWiring } from './state'
import './wiring.css'

const LEVELS: [Level, string][] = [['car', 'Honda drawing, right-hand drive Jazz'], ['related', 'Related car'], ['guess', 'Estimated']]
/** The same three lines as in the scene (scene/wiring/view/Lines.tsx). */
const Sample = ({ l }: { l: Level }) => <svg className={'line ' + l} viewBox="0 0 44 12" aria-hidden="true">{l === 'guess' && <path className="edge" d="M1 6H43" />}<path d="M1 6H43" /></svg>
export function Key() {
  const pulled = useUI(u => u.explode >= 0.02), card = useWiring(s => !!s.picked), [open, setOpen] = useState(false)
  return (
    <section className={'panel legend wires' + (card ? ' own' : '') + (open || pulled ? ' open' : '')} aria-label="Wiring" data-pane={window.innerWidth > 900 ? undefined : 'bottom'}>
      <div className="head"><h2>Wiring</h2>{!pulled && <button type="button" className="btn more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide key' : 'What the lines mean'}</button>}<button type="button" className="btn" onClick={() => showWiring(false)}>Close</button></div>
      {pulled ? <p>Set Pull apart to 0% to see the wiring in place.</p> : <>
        <ul>{LEVELS.map(([l, t]) => <li key={l}><Sample l={l} />{t}</li>)}</ul>
        <p className="tip">Tap a line or a dot. Not all of the car&#39;s wiring is drawn yet.</p>
      </>}
    </section>
  )
}
const COLOUR: Record<string, string> = { WHT: 'white', BLK: 'black', RED: 'red', YEL: 'yellow', GRN: 'green', BLU: 'blue', BRN: 'brown', PNK: 'pink', ORN: 'orange', LTG: 'light green', GRY: 'grey' }
const say = (w: string) => { const [a, b] = w.split('/').map(x => COLOUR[x] ?? x); return b ? `${a} with ${b} stripe` : a }
export function Card() {
  const id = useWiring(s => s.picked), lines = use(built('wiringLines')), w = useMemo(() => lines.find(l => l.id === id && l.w)?.w ?? [], [lines, id]), c = id ? CARDS[id] : undefined
  const part = useUI(u => u.selected)
  if (!c || part) return null
  const known = w.filter(x => x !== 'NEUTRAL'), rest = w.length - known.length
  return (
    <aside className="panel part wire" aria-label="Wiring" data-pane="auto">
      <div className="head"><h2 aria-live="polite">{c.name}</h2><button type="button" className="btn" onClick={() => pickWire(null)}>Close</button></div>
      <p className={'level ' + c.level}><Sample l={c.level} /><b>{LEVELS.find(l => l[0] === c.level)![1]}</b></p>
      {warning(c) && <p className="care">{warning(c)}</p>}
      <p>{c.way}</p>
      <dl>
        {c.code && <div><dt>Honda code</dt><dd>{c.code}</dd></div>}
        {(c.ways || w.length > 0) && <div><dt>Plug</dt><dd>{c.ways ?? `${w.length} ${w.length === 1 ? 'wire' : 'wires'}`}</dd></div>}
        {w.length > 0 && <div><dt>Colours</dt><dd>{c.tint && known.length ? <>{known.map(say).join(', ')}{rest > 0 && `; ${rest} not known`}. <small>From {c.tint}.</small></> : 'Not known.'}</dd></div>}
      </dl>
      {c.est && <p className="soft">Estimated: {c.est}.</p>}
      {c.how && <><h3>How we know</h3><p>{c.how}</p></>}
      {c.level === 'car' && <p className="soft">Before any work, check the manual for your own car&#39;s chassis number.</p>}
    </aside>
  )
}
