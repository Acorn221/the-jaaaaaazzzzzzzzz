import { lazy, useEffect, useRef, useState } from 'react'
import { choose, takeThere } from '../find/actions'
import { openFind } from '../find/Find'
import { GUESSED } from '../find/guessed'
import { TARGETS } from '../find/targets'
import { byArea, cardOf, hurry, old, placeOf, source, type Old } from './ageing'
import { goSmall, hiddenBy, light, showAllLit, useMarks } from './marks'
import { problem } from './match'
import { HURRY, seenOn, WORN } from './Small'
import { SPOTS } from './spots'
import { askAgeing, closeWrong, openSmall, openWrong, setAgeing, useAgeing, useWrong } from './state'
import type { Likely, Problem, Urgency } from './types'
import './wrong.css'

const Fault = lazy(() => import('../fault/Panel').then(m => ({ default: m.Fault })))
const back = () => { const q = useWrong.getState().q; closeWrong(); openFind(q, true) }
const Hurry = ({ u }: { u: Urgency }) => <span className={u === 'stop' ? 'stop1' : u === 'soon' ? 'soon' : undefined}>{HURRY[u]}</span>

export function Page({ id }: { id: string }) {
  const p = id === 'old' ? null : problem(id), q = useWrong(s => s.q)
  useEffect(() => { if (p?.panel) light([], p.panel) }, [p])
  if (id === 'old') return <OldList />
  if (!p) return null
  return p.panel ? <Fault id={p.id} q={q} onBack={back} onClose={closeWrong} /> : <Answer key={p.id} p={p} />
}
/** A small part has a card of its own; everything else opens the card of the part it is. */
const show = (x: Pick<Likely, 'id' | 'old'>) => { if (x.old) { openSmall(x.old); goSmall(x.old) } else if (x.id) takeThere(x.id) }, card = (x: Pick<Likely, 'id' | 'old'>) => { if (x.old) openSmall(x.old); else if (x.id) choose(x.id) }
const placed = (x: Pick<Likely, 'id' | 'old'>) => (x.old ? x.old in SPOTS : !!x.id && !!TARGETS.get(x.id)?.box)
function Row({ x, n, u }: { x: Likely; n: number; u: Urgency }) {
  const t = x.id ? TARGETS.get(x.id) : undefined, name = x.name ?? t?.name ?? '', known = x.old ? seenOn(old(x.old)) : x.known === 2 ? 'Known on this car' : x.known ? 'Reported by owners' : ''
  return (
    <li>
      <span className="num" aria-hidden="true">{n}</span>
      {t || x.old ? <button type="button" className="to" onClick={() => card(x)}><b>{name}</b></button> : <b>{name}</b>}
      {placed(x) && <button type="button" className="btn" aria-label={`Show me: ${name}`} onClick={() => show(x)}>Show me</button>}
      <p>{x.how}</p>
      <div className="tags"><Hurry u={u} />{known && <span>{known}</span>}{!placed(x) ? <span>Not shown in this model</span> : (x.old ? SPOTS[x.old].est : /^Position est/.test(GUESSED.get(x.id!) ?? '')) && <span>Position estimated</span>}</div>
    </li>
  )
}
/** The parts are lit, but a closed lid may hide them */
function Where() {
  const lit = useMarks(s => s.lit), where = hiddenBy(lit)
  return lit.length > 1 || where ? <div className="where-now"><b>{where ?? 'Numbered on the car'}</b><button type="button" className="btn" onClick={showAllLit}>Show me all</button></div> : null
}
function Answer({ p }: { p: Problem }) {
  const box = useRef<HTMLElement>(null), ageing = useAgeing(s => s.on)
  useEffect(() => { light(p.parts); box.current?.scrollTo(0, 0) }, [p])
  return (
    <aside ref={box} className="panel part wrong" aria-label="Answer" data-pane="auto">
      <div className="head"><h2 aria-live="polite">{p.title}</h2><button type="button" className="btn" onClick={closeWrong}>Close</button></div>
      {p.stop && <p className="stop">{p.stop}</p>}
      <p>{p.answer}</p>
      <Where />
      {p.parts.length > 0 && <h3>{p.sourced ? 'Most likely first' : 'Check in this order'}</h3>}
      <ol>{p.parts.map((x, i) => <Row key={i} x={x} n={i + 1} u={x.urgent ?? p.urgent ?? 'soon'} />)}</ol>
      <div className="foot2">
        <button type="button" className="btn" onClick={back}>Back to search</button>
        {ageing && <button type="button" className="btn" onClick={() => openWrong('old')}>Old rubber and plastic</button>}
      </div>
      <details className="extra"><summary>How we know</summary>
        {(p.from ?? []).map(s => <p key={s} className="soft">{s}</p>)}
        <p className="soft">What is not marked as known or reported is general for cars of this age.{p.sourced ? '' : ' The order is our judgement.'}</p>
      </details>
    </aside>
  )
}

const asked = (o: Old) => ({ id: cardOf(o), old: o.mark ? o.id : undefined })
const KEY = 'jazz-old-ticks', read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] } }
/** The check-over list: everything on the car that perishes, by area. */
function OldList() {
  const on = useAgeing(s => s.on), area = useWrong(s => s.area), [ticks, setTicks] = useState(read), shown = byArea.find(g => g.area === area)
  useEffect(() => { light(shown ? shown.list.map(asked) : []) }, [shown])
  const tick = (id: string) => { const n = ticks.includes(id) ? ticks.filter(x => x !== id) : [...ticks, id]; setTicks(n); try { localStorage.setItem(KEY, JSON.stringify(n)) } catch { /* private window */ } }
  const row = (o: Old, i: number) => {
    const x = asked(o), known = seenOn(o), ask = () => { if (!x.old && x.id) askAgeing(x.id) }, done = ticks.includes(o.id)
    return (
      <li key={o.id} className={done ? 'done' : undefined}>
        <input type="checkbox" checked={done} aria-label={`Checked: ${o.name}`} onChange={() => tick(o.id)} />
        <button type="button" className="to" onClick={() => { ask(); card(x) }}><b>{i + 1}. {o.name}</b></button>
        {placed(x) && <button type="button" className="btn" aria-label={`Show me: ${o.name}`} onClick={() => { ask(); show(x) }}>Show me</button>}
        <p>{o.look}</p>
        {o.safety && o.urgency === 'stop' && <p className="care">{o.safety}</p>}
        <div className="tags">{hurry(o) === 'stop' ? <span className="stop1">{WORN}</span> : <Hurry u={hurry(o)} />}{known && <span>{known}</span>}<span>{placeOf(o)}</span>{o.mark && SPOTS[o.id]?.est && <span>Position estimated</span>}</div>
      </li>
    )
  }
  const total = byArea.reduce((n, g) => n + g.list.length, 0)
  return (
    <aside className="panel part wrong" aria-label="Old rubber and plastic" data-pane="auto">
      <div className="head"><h2>Old rubber and plastic</h2><button type="button" className="btn" onClick={closeWrong}>Close</button></div>
      <p>Parts that perish on an old car. Go round once a year, or before you buy one. Checked: {ticks.length} of {total}.</p>
      <label className="ages-on"><input type="checkbox" checked={on} onChange={e => setAgeing(e.target.checked)} />Show what ages on part cards too</label>
      {byArea.map(g => (
        <div key={g.area}>
          <button type="button" className="area" aria-expanded={area === g.area} onClick={e => { const b = e.currentTarget; useWrong.setState({ area: area === g.area ? null : g.area }); requestAnimationFrame(() => { const p = b.closest('.panel'); if (p) p.scrollTop += b.getBoundingClientRect().top - p.getBoundingClientRect().top - 64 }) }}><b>{g.title}</b><span>{g.list.filter(o => ticks.includes(o.id)).length} / {g.list.length}</span></button>
          {area === g.area && <ul>{g.list.map(row)}</ul>}
        </div>
      ))}
      <div className="foot2">{shown && <button type="button" className="btn" onClick={showAllLit}>Show these on the car</button>}<button type="button" className="btn" onClick={back}>Back to search</button>{ticks.length > 0 && <button type="button" className="btn" onClick={() => { setTicks([]); try { localStorage.removeItem(KEY) } catch { /* private window */ } }}>Clear ticks</button>}</div>
      <details className="extra"><summary>How we know</summary>
        <p className="soft">“Known on this car”: a garage, Haynes or a recall names it for this shape of Jazz. “Reported by owners”: posts in the owners’ club. Everything else is general for old cars.</p>
        <ul className="kinds2">{[...new Set(byArea.flatMap(g => g.list.flatMap(o => o.sources ?? [])))].map(k => <li key={k} className="soft" style={{ display: 'block' }}>{source(k)}</li>)}</ul>
      </details>
    </aside>
  )
}
