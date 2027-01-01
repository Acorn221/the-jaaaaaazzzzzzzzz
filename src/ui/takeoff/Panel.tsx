import { useEffect, useMemo, useRef, useState } from 'react'
import { NOT_HERE, stateAt, TAKE, takePart, toolOf, YARD, type Stop, type TakePart } from '../../data/takeoff'
import { HAS_WAY } from '../../data/takeoff/list'
import { useArrived } from '../../perf/at'
import { useAwake } from '../awake'
import { useFound } from '../find/actions'
import { Mark } from '../find/Legend'
import { search } from '../find/search'
import { TARGETS } from '../find/targets'
import { torqueText } from '../numbers/lookup'
import { closeTake, useTakeWanted } from './Entry'
import { doneNext, goTo, jobOf, openJob, placeKey, placeOf, saved, startOver, stopIndex, stops, useTake } from './state'
import { asPage, count, groups, howOf, label, list, low, numbersOf, source, summary, tips, VIN, warnings } from './words'
import '../rebuild/rebuild.css'
import './takeoff.css'

const get = useTake.getState
const name = (p: TakePart, way: 'off' | 'on') => (way === 'on' && p.nameOn) || p.name
const Bits = ({ of }: { of: string[] }) => <ul className="bits">{of.map(t => <li key={t}>{t}</li>)}</ul>
const refused = (card: string) => NOT_HERE.find(n => n.cards.includes(card) || n.cards.includes(TARGETS.get(card)?.part ?? ''))
/** Every line of the short list: both sides of a pair on one. */
const LINES = TAKE.reduce<{ name: string; parts: TakePart[] }[]>((l, p) => { const name = p.pair ?? p.name, had = l.find(x => x.name === name); if (had) had.parts.push(p); else l.push({ name, parts: [p] }); return l }, [])
const sideName = (p: TakePart) => (p.side === 'left' ? 'Left (passenger\'s)' : 'Right (driver\'s)')

function Why({ card }: { card: string }) {
  const no = refused(card), name = TARGETS.get(card)?.name ?? 'This part'
  return <div className={no ? 'refuse' : 'tip'} role="status"><b>{no ? `${name}: no steps here` : `${name}: no steps yet`}</b>{no ? <><p>{no.why}</p><p>{no.means}</p></> : <p>Nobody has worked out this job for the Jazz here yet.</p>}</div>
}
function Pick() {
  const [q, setQ] = useState(''), hit = useTake(s => s.hit), last = useTake(s => s.last), job = jobOf(last), places = useTake(s => s.places)
  const found = useMemo(() => (q.trim() ? search(q).slice(0, 12) : []), [q]), known = LINES.filter(l => found.some(t => l.parts[0].card === t.id)), rest = found.filter(t => !HAS_WAY[t.id])
  const line = (l: (typeof LINES)[number]) => l.parts.length > 1
    ? <div key={l.name} className="line two-sides"><span>{l.name}</span>{[...l.parts].sort(a => (a.side === 'left' ? -1 : 1)).map(p => <button key={p.id} type="button" className="big" aria-label={p.name} onClick={() => openJob(p.id)}>{sideName(p)}</button>)}</div>
    : <button key={l.name} type="button" className="line big" onClick={() => openJob(l.parts[0].id)}>{l.name}</button>
  const on = job && takePart(job.id)!
  return (
    <>
      <input type="text" inputMode="search" enterKeyHint="search" autoComplete="off" className="seek" placeholder="Which part?" aria-label="Which part?" value={q} onChange={e => { setQ(e.target.value); get().set({ hit: null }) }} />
      {on && !q && <button type="button" className="big go wide" onClick={() => { get().set({ id: job.id, way: job.way }); goTo(stopIndex(get())) }}>Go on: {job.way === 'off' ? 'take off' : 'fit'} {on.name.toLowerCase()} ({places[last!].done.length} done)</button>}
      {hit && !q && <Why card={hit} />}
      {q.trim() ? <>{known.map(line)}{rest.filter(t => !known.length || refused(t.id)).slice(0, known.length ? 1 : 4).map(t => <Why key={t.id} card={t.id} />)}{!found.length && <p className="note">Nothing found for “{q.trim()}”.</p>}</>
        : <>{LINES.map(line)}<p className="note">Or tap a part on the car.</p>
          <details><summary>What this does not cover, and why</summary>{NOT_HERE.map(n => <div key={n.id} className="no"><b>{n.name}</b><p>{n.why} {n.means}</p></div>)}</details></>}
    </>
  )
}
function Copy({ id, way }: { id: string; way: 'off' | 'on' }) {
  const save = () => { const u = URL.createObjectURL(new Blob([asPage(id, way)], { type: 'text/html' })), a = document.createElement('a'); a.href = u; a.download = `jazz-${way === 'off' ? 'take-off' : 'fit'}-${id}.html`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 20000) }
  const print = () => { const f = document.createElement('iframe'); f.className = 'paper'; f.srcdoc = asPage(id, way); f.onload = () => { f.contentWindow?.addEventListener('afterprint', () => f.remove()); f.contentWindow?.print() }; document.body.append(f) }
  return <><h4>No signal at the yard?</h4><p className="note">Save the steps before you go. The saved page opens without a connection. It has all the words, but not the 3D picture.</p><div className="two"><button type="button" className="big" onClick={save}>Save the steps</button><button type="button" className="big" onClick={print}>Print</button></div></>
}
function Job() {
  const { id, way } = useTake(), place = useTake(placeOf), s = summary(id!, way), p = s.p, twin = TAKE.filter(x => x.pair && x.pair === p.pair), n = place.done.length, all = n === s.all.length
  return (
    <>
      <h3>{p.name}</h3>
      {twin.length > 1 && <div className="pick-one" role="group" aria-label="Side">{[...twin].sort(a => (a.side === 'left' ? -1 : 1)).map(x => <button key={x.id} type="button" className="big" aria-pressed={x.id === id} onClick={() => openJob(x.id, way)}>{sideName(x)}</button>)}</div>}
      <div className="pick-one" role="group" aria-label="What to do"><button type="button" className="big" aria-pressed={way === 'off'} onClick={() => openJob(p.id, 'off')}>Take it off</button><button type="button" className="big" aria-pressed={way === 'on'} onClick={() => openJob(p.id, 'on')}>Fit it</button></div>
      {all && <p className="was"><span>All {n} steps done</span><button type="button" onClick={startOver}>Start again</button></p>}
      <ul className="facts">
        <li><b>{s.all.length} steps.</b> {s.fixings.length ? `${list(s.fixings)}.` : 'No screws or bolts.'}</li>
        <li><b>Bring:</b> {list([...s.tools, 'gloves', 'safety glasses'].map((t, i) => (i ? t[0].toLowerCase() + t.slice(1) : t)))}.</li>
        {s.before.length > 0 && <li><b>{way === 'off' ? 'Off first:' : 'Goes back on after it:'}</b> {list(s.before.map(low))}.</li>}
        <li><b>{s.hands ? 'Two people.' : 'One person.'}</b> {s.hands && 'Honda asks for a helper with the bumper.'}</li>
        <li><b>{s.under ? 'You have to go under the car.' : s.reach ? 'You reach under the edge, with your arm only.' : 'You do not go under the car.'}</b></li>
        <li><b>Nothing to drain.</b></li>
      </ul>
      <h4>In a scrapyard</h4><Bits of={[...YARD, ...s.flat.map(f => `Flat battery: ${f[0].toLowerCase() + f.slice(1)}`)]} />
      {way === 'off' ? <><h4>Before you pay</h4><Bits of={[...p.buy, ...numbersOf(p), VIN]} /></> : <><h4>Check at the end</h4><Bits of={s.check} /></>}
      {s.keep.length > 0 && <><h4>Keep</h4><Bits of={s.keep} /></>}
      <h4>Not known</h4><Bits of={s.unknown} />
      <Copy id={p.id} way={way} />
    </>
  )
}
function Fixes({ stop, way }: { stop: Stop; way: 'off' | 'on' }) {
  const pinned = useFound(s => s.pinned)
  return <>
    {groups(stop).map(g => { const f = g[0], tool = toolOf(f); return <div key={f.id} className={'fixrow' + (pinned && g.includes(pinned) ? ' on' : '')}><Mark kind={f.kind} guess={f.evidence.level === 'estimated'} /><div><b>{label(g, stop)}</b>{f.evidence.level === 'estimated' && <small>Position estimated</small>}{tool && <small>{f.tool || f.kind === 'clip' || f.kind === 'screw' ? tool : `${tool}. Size not known.`}</small>}{way === 'off' ? howOf(g, stop) && <small className="how">{howOf(g, stop)}</small> : f.kind !== 'clip' && <small className="how">{torqueText(f) ? `Torque: ${torqueText(f)}` : 'No torque found.'}</small>}</div></div> })}
    {stop.more?.map(m => <div key={m.what} className="fixrow"><Mark kind={m.kind} guess /><div><b>{count(m.n, m.kind)}{groups(stop).length ? ' more' : ''}</b> {m.what.replace(/^\w+ /, '')}<small>Not marked: the exact place is not known.{!m.pull && way === 'off' && ` Look for ${m.n > 1 ? 'them' : 'it'} first.`}</small></div></div>)}
  </>
}
function Step() {
  const u = useTake(), l = stops(u), i = stopIndex(u), s = l[i], warn = warnings(s, u.way), done = placeOf(u).done.includes(s.key), now = stateAt(u.id!, s.key)
  return (
    <>
      <p className="phase"><span>{name(s.of, u.way)}</span><span>{s.level === 'estimated' && <b className="est">Estimated</b>} Step {i + 1} of {l.length}</span></p>
      <p className="say" aria-live="polite">{u.way === 'off' ? s.text : s.fit}</p>
      {warn.length ? <ul className="warn">{warn.map(w => <li key={w}>{w}</li>)}</ul> : null}
      {tips(s, u.way).map(t => <p key={t}>{t}</p>)}
      <Fixes stop={s} way={u.way} />
      {s.plugs && <div className="fixrow"><i className="plug" aria-hidden="true" /><div><b>{u.way === 'off' ? 'Unplug' : 'Plug in'}</b>{s.plugs.map(p => <small key={p}>{p}</small>)}</div></div>}
      {s.out && <button type="button" className="big wide" onClick={() => u.set({ again: u.again + 1 })}>Show the move again</button>}
      {done && <p className="was"><span>Done</span><button type="button" onClick={() => { const k = placeKey(u.id!, u.way), p = placeOf(get()); u.set({ places: { ...u.places, [k]: { ...p, done: p.done.filter(d => d !== s.key) } } }) }}>Undo</button></p>}
      {u.way === 'off' && !!l[i - 1]?.off && <p className="note">Already off: {list([...new Set(now.off.map(o => o.label ?? (o.names ? 'the thin strip under the light' : o.of === 'batteryTray' ? 'the clamp' : o.of === 'intake' ? 'the engine cover' : TARGETS.get(o.of)!.name.toLowerCase().replace('lamp', 'light'))))])}.</p>}
      <details><summary>How we know</summary><ul className="from">{s.sources.map(k => <li key={k}>{source(k)}</li>)}</ul></details>
    </>
  )
}
function All() {
  const u = useTake(), l = stops(u), i = stopIndex(u), done = placeOf(u).done
  return <>{l.map((s, k) => <div key={s.key}>{(k === 0 || l[k - 1].of !== s.of) && <h4>{name(s.of, u.way)}</h4>}<button type="button" className={'tick' + (done.includes(s.key) ? ' done' : '') + (k === i ? ' now' : '')} aria-current={k === i ? 'step' : undefined} onClick={() => goTo(k)}><i aria-hidden="true">{done.includes(s.key) ? '✓' : ''}</i><b>{k + 1}</b><span>{u.way === 'off' ? s.text : s.fit}</span></button></div>)}</>
}
export function Panel() {
  const u = useTake(), wanted = useTakeWanted(s => s.id), box = useRef<HTMLDivElement>(null), up = useArrived(s => s.at > 0), awake = useAwake(), l = stops(u), i = stopIndex(u), [tall, setTall] = useState(false)
  useEffect(() => { document.body.classList.add('rebuilding'); if (wanted && takePart(wanted)) openJob(wanted); else get().set({ page: 'pick', id: null, hit: null }); return () => document.body.classList.remove('rebuilding') }, [wanted])
  useEffect(() => { box.current?.scrollTo(0, 0) }, [u.page, u.id, u.way, placeOf(u).at, u.list])
  useEffect(() => { const p = new URLSearchParams(location.search); p.set('take', u.page === 'pick' ? '' : u.id ?? ''); history.replaceState(history.state, '', `${location.pathname}?${p}${location.hash}`) }, [u.page, u.id])
  useEffect(() => () => { const p = new URLSearchParams(location.search); p.delete('take'); history.replaceState(history.state, '', location.pathname + (p.size ? `?${p}` : '') + location.hash) }, [])
  const goBack = () => { const s = get(); if (s.list) s.set({ list: false }); else if (s.page === 'step') { const n = stopIndex(s); if (n > 0) goTo(n - 1); else s.set({ page: 'job' }) } else if (s.page === 'job') s.set({ page: 'pick', id: null }); else closeTake() }
  useEffect(() => {
    // before the driving keys see them
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target as HTMLElement; e.stopPropagation()
      if (e.key === 'Escape') goBack(); if (t?.tagName === 'INPUT' || get().page !== 'step') return
      if (e.key === 'ArrowRight') goTo(stopIndex(get()) + 1); else if (e.key === 'ArrowLeft') goTo(stopIndex(get()) - 1)
    }
    window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true)
  }, [])
  const began = placeOf(u).at !== null && placeOf(u).done.length < l.length
  return (
    <aside className={'rebuild take ' + u.page + (tall || u.list ? ' tall' : '')} aria-label="Take a part off" data-pane="auto">
      <div className="take-top"><h2>{u.page === 'pick' ? 'Take a part off' : u.page === 'job' ? 'The whole job' : u.way === 'off' ? 'Take it off' : 'Fit it'}</h2>
        <button type="button" className="sq" aria-label={tall ? 'Make the panel lower' : 'Make the panel taller'} onClick={() => setTall(!tall)}>{tall ? '▼' : '▲'}</button><button type="button" className="big" onClick={closeTake}>Close</button></div>
      <div className="scroll" ref={box}>
        {!up && <p className="note" role="status">The picture is still loading. The text is ready to use.</p>}
        {u.page === 'pick' ? <Pick /> : u.page === 'job' ? <Job /> : u.list ? <All /> : <Step />}
        {u.page === 'job' && <p className="note">{saved.ok ? 'Your place and ticks are kept on this device only.' : 'This browser does not keep your place.'} {awake === 'on' ? 'The screen stays on.' : ''}</p>}
      </div>
      {u.page !== 'pick' && <div className="foot-row">
        <button type="button" className="big" onClick={goBack}>Back</button>
        {u.page === 'step' && <button type="button" className="big" aria-pressed={u.list} onClick={() => u.set({ list: !u.list })}>{u.list ? 'Hide list' : 'All steps'}</button>}
        {u.page === 'job' ? <button type="button" className="big go" onClick={() => { if (!began) startOver(); goTo(began ? i : 0) }}>{began ? `Go on at step ${i + 1}` : 'Start'}</button> : <button type="button" className="big go" onClick={doneNext}>{i + 1 < l.length ? 'Done, next' : 'Finish'}</button>}
      </div>}
    </aside>
  )
}
