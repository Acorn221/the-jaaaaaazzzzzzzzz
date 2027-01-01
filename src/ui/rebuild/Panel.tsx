import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { CONFLICTS, CONSUMABLES, DIRECTIONS, FAULTS, LIMITS, REPLACE_PARTS, SHAFTS, STEPS, TOOLS, UNKNOWNS, type Conflict, type Limit, type PartRef, type Step } from '../../data/rebuild'
import { useScene } from '../../scene/rebuild/marks'
import { UNDRAWN } from '../../scene/rebuild/undrawn'
import { useAwake } from '../awake'
import { bolts, countOf, nameOf, RUNS, SCENES } from './book'
import { useWanted } from './Entry'
import { faces, halfOf, PHASES, inTurn, MANY, wayFrom, leftHand, place } from './logic'
import { Marks } from './Marks'
import { Print } from './Print'
import { Badge, levelName, LimitRow, Sources, Value } from './Rows'
import { Shims } from './Shims'
import { flip, saved, useRebuild, type Tab } from './state'
import './rebuild.css'

const get = useRebuild.getState
const indexOf = (id: string | null) => Math.max(0, STEPS.findIndex(s => s.id === id))
export const goTo = (i: number) => { if (i >= 0 && i < STEPS.length) get().set({ step: STEPS[i].id, sub: null, picked: null, list: false, tab: 'steps' }) }
const shut = () => useWanted.setState({ on: false })
const doneNext = () => { const s = get(), i = indexOf(s.step), id = STEPS[i].id; if (!s.done.includes(id)) s.set({ done: [...s.done, id] }); if (i + 1 < STEPS.length) goTo(i + 1) }
const times = (p: PartRef) => (countOf(p) > 1 ? ` (${countOf(p)})` : '')

function Facts({ step }: { step: Step }) {
  const s = SCENES[indexOf(step.id)], moved = s.moves.flat(), seen = faces(step, DIRECTIONS), named = (step.sources.length ? step.sources : [])
  const fresh = new Set([...(step.replace ?? [])]), picked = useRebuild(x => x.picked)
  const nuts = bolts(step.fasteners)
  const order = inTurn(s), many = order.length >= MANY
  return (
    <>
      {many && <Turns step={step} order={order} sense={s.sense} moves={s.moves} />}
      {!!step.warnings?.length && <ul className="warn">{step.warnings.map(w => <li key={w}>{w}</li>)}</ul>}
      {(CONFLICTS as (Conflict & { steps?: string[] })[]).filter(c => c.steps?.includes(step.id)).map(c => <div key={c.id} className="split"><b>Sources disagree: {c.about}</b><ul>{c.versions.map(v => <li key={v.says}>{v.says}</li>)}</ul><p>{c.advice}</p></div>)}
      {fresh.size > 0 && <div className="new"><b>Always fit new</b>{[...fresh].map(p => nameOf(p) + times(p)).join(', ')}</div>}
      {!!step.advice?.length && <div className="tip"><b>Tip</b><ul>{step.advice.map(a => <li key={a}>{a}</li>)}</ul></div>}
      {nuts.length > 0 && <><h4>{s.sense > 0 ? 'Fasteners, and torque for refitting' : 'Torque'}</h4><dl>{nuts.map(f => (
        <Value key={f.name} label={<>{f.name}{f.count && f.count > 1 ? ` (${f.count})` : ''}{f.leftHand && <strong className="left"> {leftHand(step.phase)}.</strong>}</>} figure={f.torque}
          extra={<small className="how">{[f.thread && `Thread ${f.thread}.`, f.order, f.treatment, f.replace && 'Always fit a new one.', f.note].filter(Boolean).join(' ')}</small>} />
      ))}</dl></>}
      {!!step.figures?.length && <><h4>Figures</h4><dl>{step.figures.map(f => <Value key={f.label} label={f.label} figure={f.figure} />)}</dl></>}
      {seen.map(d => {
        const drawn = (d.points === 'clutch' || d.points === 'outer') && !UNDRAWN.has(d.part)
        return <div key={d.id} className={'way face' + (d.points === 'unknown' ? ' none' : d.fromDrawing ? ' weak' : '')}><p><i aria-hidden="true" /><strong>{nameOf(d.part)}{d.points === 'unknown' ? ': direction not known' : ''}</strong></p><p>{d.text}</p>{d.weak && <p><strong>Direction estimated: copy the old {nameOf(d.part).toLowerCase()}, and mark it before it comes off.</strong></p>}
          <small>{d.points === 'unknown' ? 'No arrow is drawn for it.' : drawn ? `${d.face}: marked ${d.fromDrawing ? 'with a pale outline' : 'blue'} in the picture. ${levelName(d.level)}.` : `${levelName(d.level)}. Not marked in the picture.`}</small></div>
      })}
      {s.sense !== 0 && <div className="way"><p><i aria-hidden="true" />{s.sense > 0 ? 'The orange arrow shows the way off.' : 'The orange arrow shows the way on.'}</p><small>{{ honda: 'Honda shows this direction.', part: 'Direction partly estimated: check it on the gearbox.', model: 'Direction estimated: check it on the gearbox.' }[wayFrom(step, s.moves)]}</small></div>}
      {!many && (moved.length > 0 || step.items.length > 0) && <><h4>{s.sense > 0 ? 'Parts, in the order they come off' : s.sense < 0 ? 'Parts, in the order they go on' : 'Parts concerned'}</h4>
        <ul className="bits">{(s.sense ? order : step.items).map(p => { const u = s.moves.find(m => m[0] === p), n = (u?.length ?? 1) - 1; return <li key={p} className={picked === p ? 'on' : ''}>{nameOf(p)}{times(p)}{n > 0 && <small>with {n} more {n === 1 ? 'part' : 'parts'} on it</small>}</li> })}</ul></>}
      {step.phase !== 'clutch' && !!step.others?.length && <p className="note">Not in the picture: {step.others.join(', ')}.</p>}
      {!!step.tools?.length && <><h4>Tools</h4><ul className="bits">{step.tools.map(t => { const x = TOOLS[t] as { name: string; number: string | null; note?: string }; return <li key={t}>{x.name}{x.number && <span className="soft"> {x.number}</span>}{x.note && <small>{x.note}</small>}</li> })}</ul></>}
      {!!step.uses?.length && <><h4>Oil, grease and sealant</h4><ul className="bits">{step.uses.map(t => { const x = CONSUMABLES[t] as { name: string; partNumber: string | null; use: string; note?: string }; return <li key={t}>{x.name}{x.partNumber && <span className="soft"> {x.partNumber}</span>}<small>{x.use} {x.note}</small></li> })}</ul></>}
      {!!step.checks?.length && <><h4>Check before you go on</h4><ul className="bits">{step.checks.map(c => <li key={c}>{c}</li>)}</ul></>}
      {!!step.limits?.length && <><h4>Measure</h4>{step.limits.map(id => LIMITS.find(l => l.id === id)).filter((l): l is Limit => !!l).map(l => <LimitRow key={l.id} limit={l} />)}</>}
      <details><summary>Where this comes from</summary>
        <p><Badge level={step.level} /></p>
        <p className="note">{step.order === 'honda' ? 'The place in the order is Honda’s.' : `Place in the order estimated. ${step.orderNote ?? ''}`}</p><Sources ids={named} />
      </details>
    </>
  )
}

/** The parts of a step that has many of them: numbered as in the picture, to tick off, to light up, and to see move one by one. */
function Turns({ step, order, sense, moves }: { step: Step; order: PartRef[]; sense: number; moves: PartRef[][] }) {
  const sub = useRebuild(s => s.sub), ticks = useRebuild(s => s.ticks), picked = useRebuild(s => s.picked), key = (p: PartRef) => step.id + ':' + p, word = sense > 0 ? 'off' : 'on'
  const turn = (n: number | null) => get().set({ sub: n, picked: null }), left = order.filter(p => !ticks.includes(key(p))).length
  return (
    <section className="turns" aria-label={`Parts in the order they ${sense > 0 ? 'come off' : 'go on'}`}>
      <h4>{sense > 0 ? 'Order they come off' : 'Order they go on'} <span className="soft">{left ? `${order.length - left} of ${order.length} ticked` : 'all ticked'}</span></h4>
      {sub === null ? <button type="button" className="big wide" onClick={() => turn(0)}>Show one part at a time</button> : <div className="by-one">
        <button type="button" className="big" disabled={sub === 0} onClick={() => turn(sub - 1)} aria-label="Part before">◀</button>
        <p role="status"><b>{sub + 1} of {order.length} {word}</b>{nameOf(order[sub])}</p>
        <button type="button" className="big" onClick={() => turn(sub + 1 < order.length ? sub + 1 : null)}>{sub + 1 < order.length ? 'Next ▶' : 'All'}</button>
      </div>}
      {order.map((p, i) => { const on = ticks.includes(key(p)), n = (moves.find(m => m[0] === p)?.length ?? 1) - 1; return (
        <div key={p} className={'line-row' + (picked === p || (sub === i && !picked) ? ' on' : '')}>
          <button type="button" role="checkbox" aria-checked={on} className={'tick' + (on ? ' done' : '')} onClick={() => get().set({ ticks: flip(ticks, key(p)) })}><i aria-hidden="true">{on ? '✓' : ''}</i><b>{i + 1}</b><span>{nameOf(p)}{countOf(p) > 1 && <small>{countOf(p)} pieces</small>}{n > 0 && <small>with {n} more {n === 1 ? 'part' : 'parts'} on it</small>}</span></button>
          <button type="button" className="look" aria-pressed={picked === p} aria-label={`Light up ${nameOf(p)}`} onClick={() => get().set({ picked: picked === p ? null : p })}>Show</button>
        </div>) })}
    </section>
  )
}
function StepPage() {
  const i = useRebuild(s => indexOf(s.step)), solid = useRebuild(s => s.solid), step = STEPS[i], moves = SCENES[i].sense !== 0, done = useRebuild(s => s.done.includes(step.id))
  return (
    <>
      {i === 0 && <div className="first"><b>Honda’s manual for your car’s VIN has the last word.</b> The figures are from Honda’s 2002 to 2005 manual. <b>Never measure from the picture.</b></div>}
      <p className="phase"><span>{PHASES[step.phase]}</span><span>Step {i + 1} of {STEPS.length}</span></p>
      <h3>{step.title}</h3>
      {step.phase === 'clutch' && !!step.others?.length && <p className="absent">{step.others.length > 1 ? <><b>The clutch is not in the picture.</b> Missing: {step.others.join(', ').toLowerCase()}.</> : <b>The {step.others[0].toLowerCase()} is not in the picture.</b>}</p>}
      <p className="say">{step.text}</p>
      {done && <p className="was"><span>Marked done</span><button type="button" onClick={() => get().set({ done: get().done.filter(x => x !== step.id) })}>Undo</button></p>}
      <Facts step={step} />
      <div className="two">
        {moves && <button type="button" className="big" onClick={() => get().set({ again: get().again + 1 })}>Show the move again</button>}
        <button type="button" className="big" aria-pressed={solid} onClick={() => get().set({ solid: !solid })}>Show the rest solid</button>
      </div>
    </>
  )
}
function StepList() {
  const now = useRebuild(s => indexOf(s.step)), done = useRebuild(s => s.done), here = useRef<HTMLButtonElement>(null)
  useEffect(() => { void here.current?.scrollIntoView({ block: 'center' }) }, []) // braces: browsers now return a promise here, which React would take for a clean-up
  return (
    <>
      <div className="count">{done.filter(d => STEPS.some(s => s.id === d)).length} of {STEPS.length} steps done</div>
      {RUNS.map(({ phase: p, from, to }, k) => (
        <section key={from}>
          {(k === 0 || halfOf(RUNS[k - 1].phase) !== halfOf(p)) && <h3 className="half">{halfOf(p) === 'down' ? 'Taking it apart' : 'Putting it together'}</h3>}
          <h4>{PHASES[p]}</h4>
          {STEPS.map((s, i) => i >= from && i <= to && <button key={s.id} type="button" ref={i === now ? here : undefined} className={'tick' + (done.includes(s.id) ? ' done' : '') + (i === now ? ' now' : '')} aria-current={i === now ? 'step' : undefined} onClick={() => goTo(i)}><i aria-hidden="true">{done.includes(s.id) ? '✓' : ''}</i><b>{i + 1}</b><span>{s.title}{done.includes(s.id) && <span className="sr"> (done)</span>}</span></button>)}
        </section>
      ))}
    </>
  )
}
function LinePage() {
  const line = useRebuild(s => s.line), ticks = useRebuild(s => s.ticks), picked = useRebuild(s => s.picked), l = SHAFTS.find(s => s.id === line)!, key = (p: PartRef) => line + ':' + p, parts = l.items as PartRef[]
  const left = parts.filter(p => !ticks.includes(key(p))), rows = useRef(new Map<string, HTMLElement>())
  useEffect(() => { if (picked) void rows.current.get(picked)?.scrollIntoView({ block: 'nearest' }) }, [picked])
  const [sure, setSure] = useState(false); useEffect(() => setSure(false), [line])
  return (
    <>
      <select aria-label="Which shaft" value={line} onChange={e => get().set({ line: e.target.value as typeof line, picked: null })}>{SHAFTS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      <div className="count" role="status">{left.length ? `${left.length} of ${parts.length} still on the bench` : 'All ticked: nothing left on the bench'}</div>
      <p className="note">Number 1 is {at(l.from)}, the last {at(l.to)}. Tick each part as you fit it. {l.note}</p>
      {parts.map((p, i) => { const on = ticks.includes(key(p)); return (
        <div key={p} ref={e => { if (e) rows.current.set(p, e); else rows.current.delete(p) }} className={'line-row' + (picked === p ? ' on' : '')}>
          <button type="button" role="checkbox" aria-checked={on} className={'tick' + (on ? ' done' : '')} onClick={() => get().set({ ticks: flip(get().ticks, key(p)) })}><i aria-hidden="true">{on ? '✓' : ''}</i><b>{i + 1}</b><span>{nameOf(p)}{countOf(p) > 1 && <small>{countOf(p)} pieces</small>}</span></button>
          <button type="button" className="look" aria-label={`Show ${nameOf(p)}`} onClick={() => get().set({ picked: picked === p ? null : p })}>Show</button>
        </div>) })}
      <div className="two"><button type="button" className="big" onClick={() => { if (!sure) { setSure(true); return } get().set({ ticks: get().ticks.filter(t => !t.startsWith(line + ':')) }); setSure(false) }}>{sure ? 'Press again to clear' : 'Clear these ticks'}</button></div>
      <details><summary>Source</summary><Sources ids={l.sources} /></details>
    </>
  )
}
function MeasurePage() {
  const limit = useRebuild(s => s.limit), where = (l: Limit) => SHAFTS.find(s => (s.items as PartRef[]).includes(l.parts[0]))?.name ?? (l.parts.length ? 'Forks and reverse gear' : 'Clutch')
  const by = useMemo(() => [...new Set(LIMITS.map(where))], []), [group, setGroup] = useState(by[0])
  return (
    <>
      <select aria-label="What to measure" value={group} onChange={e => setGroup(e.target.value)}>{[...by, 'Shim calculators'].map(g => <option key={g}>{g}</option>)}</select>
      {group === 'Shim calculators' ? <Shims /> : <>
        <p className="note">Clean the part and measure it cold. The result only compares your reading with Honda’s figure.</p>
        {LIMITS.filter(l => where(l) === group).map(l => <LimitRow key={l.id} limit={l} on={limit === l.id} onShow={l.parts.length ? () => get().set({ limit: l.id }) : undefined} />)}
      </>}
    </>
  )
}
const at = (end: string) => (place(end) === end ? end : 'at ' + place(end))
/** What the picture and the figures are good for. */
export function Trust() {
  return <>
    <h4>What you can rely on</h4>
    <ul className="bits">
      <li>Order, directions, number of parts, torques and limits<small>The figures are from Honda’s 2002 to 2005 manual.</small></li>
      <li>Where the hubs and gears sit along the shafts<small>Right to about 2 mm. Good enough to see what goes where, not to set anything.</small></li>
    </ul>
    <h4>Never measure from the picture</h4>
    <ul className="bits"><li>Distance between the shafts</li><li>Width of the 3rd/4th hub and the 5th hub</li><li>Length of the case</li><li>Any small size, such as a washer, a groove or a gap</li></ul>
  </>
}
function MorePage({ awake, onPrint }: { awake: string; onPrint: () => void }) {
  const [sure, setSure] = useState(false)
  return (
    <>
      <div className="two"><button type="button" className="big go" onClick={onPrint}>Print the checklist</button></div>
      <p className="note">{awake === 'on' ? 'The screen stays on while this is open.' : 'This browser may let the screen switch off. Change the screen timeout in the device’s settings.'} {saved.ok ? 'Your place, ticks and readings are kept on this device only.' : 'This browser does not let the page keep your place. Print the checklist instead.'}</p>
      <Trust />
      <h4>How to read the values</h4>
      <ul className="bits">
        <li><Badge level="honda-2008" /> <small>Honda’s parts catalogue for the 2008 UK 1.4 SE manual.</small></li>
        <li><Badge level="honda-earlier" /> <small>Honda’s workshop manual, 2002 to 2005.</small></li>
        <li><Badge level="seller" /> <small>A parts seller or maker, not Honda.</small></li>
        <li>Tips and safety advice<small>General workshop practice.</small></li>
        <li><Badge level="unknown" /> <small>No source found. The note says where to look.</small></li>
      </ul>
      <h4>Not known</h4>
      {[...UNKNOWNS].sort((a, b) => a.rank - b.rank).map(u => <details key={u.id}><summary>{u.what}</summary><p>{u.risk}</p><p className="note">{u.settle}</p></details>)}
      <h4>Where sources disagree</h4>
      {CONFLICTS.map(c => <details key={c.id}><summary>{c.about}</summary><ul className="bits">{c.versions.map(v => <li key={v.says}>{v.says}</li>)}</ul><p>{c.advice}</p></details>)}
      <h4>Parts to renew</h4>
      <ul className="bits">{REPLACE_PARTS.map(r => <li key={r.name}>{r.name}{r.count && r.count > 1 ? ` (${r.count})` : ''}<small>{r.why === 'honda' ? 'Honda says to replace it.' : 'Only if it fails its check.'} {r.number2008 ? `2008 UK part number ${r.number2008}.` : 'Part number for 2008 not known: ask a Honda parts counter with your VIN.'} {r.note}</small></li>)}</ul>
      <h4>Known faults</h4>
      {FAULTS.map(f => <details key={f.id}><summary>{f.name}</summary><p>{f.symptom}</p><p>{f.remedy}</p><p><Badge level={f.level} /> {f.confidence !== 'good' && <small>{f.confidence === 'weak' ? 'Weak evidence.' : 'Only one source.'}</small>}</p><Sources ids={f.sources} /></details>)}
      <div className="two"><button type="button" className="big" onClick={() => { if (!sure) { setSure(true); return } get().set({ done: [], ticks: [], readings: {}, step: null, limit: null }); setSure(false) }}>{sure ? 'Press again to clear everything' : 'Start a new rebuild'}</button></div>
    </>
  )
}

const TABS: [Tab, string][] = [['steps', 'Steps'], ['line', 'Parts'], ['measure', 'Measure'], ['more', 'More']]
export function Panel() {
  const tab = useRebuild(s => s.tab), list = useRebuild(s => s.list), step = useRebuild(s => s.step), picked = useRebuild(s => s.picked), tall = useRebuild(s => s.tall), ticks = useRebuild(s => s.ticks), line = useRebuild(s => s.line)
  const i = indexOf(step), ready = useScene(s => s.ready), missing = useScene(s => s.missing), awake = useAwake(), box = useRef<HTMLDivElement>(null), [paper, setPaper] = useState(false)
  useEffect(() => { document.body.classList.add('rebuilding'); return () => document.body.classList.remove('rebuilding') }, [])
  useEffect(() => { box.current?.scrollTo(0, 0) }, [step, tab, line])
  useEffect(() => {
    const on = () => flushSync(() => setPaper(true)), off = () => setPaper(false)
    window.addEventListener('beforeprint', on); window.addEventListener('afterprint', off); return () => { window.removeEventListener('beforeprint', on); window.removeEventListener('afterprint', off) }
  }, [])
  useEffect(() => {
    // before the driving keys see them
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement, typing = /^(INPUT|SELECT|TEXTAREA)$/.test(t?.tagName ?? ''); if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Escape') { e.stopPropagation(); if (typing) t.blur(); else if (get().list) get().set({ list: false }); else shut(); return }
      if (typing) { e.stopPropagation(); return }
      if (e.key === 'Tab' || ((e.key === ' ' || e.key === 'Enter') && t?.closest('button,summary,a'))) { e.stopPropagation(); return }
      e.stopPropagation(); if (get().tab !== 'steps' || e.repeat) return
      const n = indexOf(get().step)
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goTo(n + 1) }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(n - 1) }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); doneNext() }
      else if (e.key === 'r' || e.key === 'R') get().set({ again: get().again + 1 })
      else if (e.key === 'l' || e.key === 'L') get().set({ list: !get().list })
    }
    window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true)
  }, [])
  const own = (tab === 'steps' ? STEPS[i].id : line) + ':', done = useMemo(() => new Set(ticks.filter(t => t.startsWith(own)).map(t => t.slice(own.length))), [ticks, own])
  const figures = tab === 'measure' || (tab === 'steps' && !list && !!(STEPS[i].fasteners?.length || STEPS[i].figures?.length || STEPS[i].limits?.length))
  const page: ReactNode = tab === 'steps' ? (list ? <StepList /> : <StepPage />) : tab === 'line' ? <LinePage /> : tab === 'measure' ? <MeasurePage /> : <MorePage awake={awake} onPrint={() => window.print()} />
  return (
    <>
      <Marks done={done} picked={picked} onPick={k => get().set({ picked: get().picked === k ? null : (k as PartRef) })} />
      <aside className={'rebuild' + (tall ? ' tall' : '')} aria-label="Gearbox rebuild" data-pane="auto">
        <div className="top-row"><h2>Gearbox rebuild</h2><button type="button" className="big" onClick={shut}>Close</button></div>
        <div className="bar">
          <div className="tabs" role="tablist">{TABS.map(([t, n]) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => get().set({ tab: t, list: false, picked: null })}>{n}</button>)}</div>
          <button type="button" className="sq" aria-label={tall ? 'Make the panel lower' : 'Make the panel taller'} onClick={() => get().set({ tall: !tall })}>{tall ? '▼' : '▲'}</button>
          <button type="button" className="sq" aria-label="Close the rebuild" onClick={shut}>✕</button>
        </div>
        <div className="scroll" ref={box} key={tab + list}>{!ready ? <p className="note" role="status">The picture is still loading. The text is ready to use.</p> : missing.length > 0 && <p className="note">Missing from the picture: {missing.join(', ')}.</p>}{page}</div>
        {picked && <div className="picked" role="status"><span>{nameOf(picked)}</span><button type="button" className="big" onClick={() => get().set({ picked: null })}>Clear</button></div>}
        {figures && (tab !== 'steps' || i > 0) && <p className="last">Honda’s manual for your car’s VIN has the last word.</p>}
        {tab === 'steps' && <div className="foot-row">
          <button type="button" className="big" disabled={i === 0} onClick={() => goTo(i - 1)}>Back</button>
          <button type="button" className="big" aria-pressed={list} onClick={() => get().set({ list: !list })}>{list ? 'Hide list' : 'All steps'}</button>
          <button type="button" className="big go" onClick={doneNext}>{i + 1 < STEPS.length ? 'Done, next' : 'Done'}</button>
        </div>}
      </aside>
      {paper && createPortal(<Print />, document.body)}
    </>
  )
}
