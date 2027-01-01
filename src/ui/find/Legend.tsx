import { FIXINGS, type Fixing, type FixingKind } from '../../data/fixings'
import { useUI } from '../../store'
import { FixingLines } from '../numbers/Numbers'
import { useFound } from './actions'
import { currentId, holdsFor, TARGETS } from './targets'

export const KIND: Record<FixingKind, string> = { clip: 'Clip', screw: 'Screw', bolt: 'Bolt', nut: 'Nut', stud: 'Stud', plug: 'Plug' }
/** The same shapes as the marks in the scene (scene/find/Fixings.tsx). */
export function Mark({ kind, guess = false }: { kind: FixingKind; guess?: boolean }) {
  const hex = 'M8 1.8L13.4 4.9V11.1L8 14.2L2.6 11.1V4.9Z'
  return (
    <svg className={'fix' + (guess ? ' guess' : '')} viewBox="0 0 16 16" aria-hidden="true">
      {kind === 'clip' && <path d="M8 2L14 13H2Z" />}{kind === 'screw' && <><circle cx="8" cy="8" r="6" /><path className="in" d="M8 5V11M5 8H11" /></>}
      {kind === 'bolt' && <path d={hex} />}{kind === 'nut' && <><path d={hex} /><circle className="hole" cx="8" cy="8" r="2.4" /></>}
      {kind === 'stud' && <path d="M8 1.5L14.5 8L8 14.5L1.5 8Z" />}{kind === 'plug' && <path d="M2.5 2.5H13.5V13.5H2.5Z" />}
    </svg>
  )
}
export function FixingInfo({ f }: { f: Fixing }) {
  const holds = TARGETS.get(f.holds)?.name
  return (
    <div className="fixinfo">
      <h3><Mark kind={f.kind} guess={f.evidence.level === 'estimated'} />{f.name}</h3>
      <dl>
        <div><dt>Type</dt><dd>{KIND[f.kind]}</dd></div>
        {holds && <div><dt>Holds</dt><dd>{holds}</dd></div>}{f.tool && <div><dt>Tool</dt><dd>{f.tool}</dd></div>}<FixingLines f={f} />{f.how && <div><dt>Release</dt><dd>{f.how}</dd></div>}
      </dl>
      <p className="evidence">{f.evidence.level === 'estimated' && <span className="mark estimated">Position estimated</span>}<span>{f.evidence.note}</span></p>
    </div>
  )
}
export function Legend() {
  const on = useUI(u => u.fixings && u.mode === 'workshop'), part = useUI(currentId), hidden = useUI(u => u.hidden), pulled = useUI(u => u.explode >= 0.02), hover = useFound(s => s.hover), pinned = useFound(s => s.pinned), marks = useFound(s => s.marks), f = hover ?? pinned
  // a card lists its own fixings, so here only the one that is pointed at
  if (!on || (part && (!f || (!hover && window.innerWidth > 900)))) return null
  const list = marks, kinds = (Object.keys(KIND) as FixingKind[]).map(k => [k, list.filter(x => x.kind === k).length] as const).filter(k => k[1]), guess = list.filter(x => x.evidence.level === 'estimated').length
  return (
    <section className={'panel legend' + (part ? ' own' : '') + (f ? ' one' : '')} aria-label="Fixings" data-pane="bottom">
      <div className="head"><h2>Fixings{!pulled && `: ${list.length}`}</h2><button type="button" className="btn" onClick={() => useUI.getState().set({ fixings: false })}>Close</button></div>
      {f ? <div aria-live="polite"><FixingInfo f={f} />{pinned && !hover && f.holds !== part && TARGETS.has(f.holds) && <button type="button" className="btn" onClick={() => { const t = TARGETS.get(f.holds)!; useUI.getState().set({ selected: t.part, focus: t.id === t.part ? null : t.id }) }}>Show {TARGETS.get(f.holds)!.name}</button>}</div> : pulled ? <p>Set Pull apart to 0% to see the fixings in place.</p>
        : !list.length ? <p>{part ? 'No fixings are recorded for this part yet.' : 'No fixings are recorded yet.'}</p> : <>
          <ul className="kinds">{kinds.map(([k, n]) => <li key={k}><Mark kind={k} />{KIND[k]} <b>{n}</b></li>)}</ul>
          <p>{guess > 0 && <><Mark kind="bolt" guess /> Hollow marks ({guess}): position estimated. </>}{part ? 'Point at or tap a mark.' : 'Marks behind something are not shown. Pick a part to see all of its own.'}</p>
        </>}
    </section>
  )
}
