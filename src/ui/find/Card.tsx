import { useEffect, useRef, useState } from 'react'
import { useArrived } from '../../perf/at'
import { FIXINGS } from '../../data/fixings'
import { HAS_WAY } from '../../data/takeoff/list'
import { openTake } from '../takeoff/Entry'
import { unmarked } from '../../data/fixings/counts'
import { useUI, type Solo } from '../../store'
import { choose, close, current, goBack, hidePart, lendMarks, showAll, showMe, takeThere, useFound } from './actions'
import { FixingInfo, Mark } from './Legend'
import { DOTS } from '../../data/jacking'
import { Locator } from './Locator'
import { Ages } from '../wrong/Entry'
import { useSheet } from '../numbers/load'
import { HowWeKnow, Numbers } from '../numbers/Numbers'
import { HEAD_NOTE, useActs, useSeatNote } from './acts'
import { GUESSED, left, warned } from './guessed'
import { SPOTS } from './spots'
import { briefly, careOf, holdsFor, neighbour, PAIRED, reachOf, whereIs } from './targets'

/** Restores what was on screen, or brings back parts that were hidden. */
export function Trail() {
  const before = useUI(u => u.before), hidden = useUI(u => u.hidden.length), t = useUI(current), drive = useUI(u => u.mode === 'drive')
  if (drive || (!before && !hidden) || (t && !hidden)) return null
  return <div className="trail">{before && !t && <button type="button" className="btn" onClick={goBack}>Back to where I was</button>}{hidden > 0 && <button type="button" className="btn" onClick={showAll}>{hidden} hidden. Show all</button>}</div>
}
/** For a card without a mark. The torques load a moment later, so nothing is said until they are in. */
function NoFixings({ id }: { id: string }) {
  const s = useSheet()
  return s && <p>{s !== 'failed' && s.torques.has(id) ? 'See “Torques” below.' : 'No fixings are recorded for this part yet.'}</p>
}
/** The worst of the warning. The whole of it is one tap away. */
function Care({ all }: { all: string }) {
  const [open, set] = useState(false), short = briefly(all)
  return <p className="care">{open ? all : short}{short !== all && <button type="button" aria-expanded={open} onClick={() => set(!open)}>{open ? 'Shorter' : 'All warnings'}</button>}</p>
}
export function Card() {
  const t = useUI(current), solo = useUI(u => u.solo), before = useUI(u => u.before), layer = useUI(u => u.fixings), drive = useUI(u => u.mode === 'drive'), away = useArrived(s => s.at === 0), failed = useArrived(s => s.failed), late = useFound(s => s.late) || away, blockers = useFound(s => s.blockers), pinned = useFound(s => s.pinned), there = useFound(s => s.there), asked = useFound(s => s.asked), pull = useRef(0)
  const [more, setMore] = useState(false), [copied, setCopied] = useState(false), [extra, setExtra] = useState(false), box = useRef<HTMLElement>(null), id = t?.id
  useEffect(() => { setCopied(false); setMore(false); box.current?.scrollTo(0, 0) }, [id])
  const acts = useActs(s => (id ? s.list[id] : undefined)), seatNote = useSeatNote(); useActs(s => s.n)
  if (!t || drive) return null
  const fix = FIXINGS.filter(f => [f.holds, ...(f.also ?? [])].some(h => holdsFor(h, t))), plain = (n: string) => n.replace(/,? \(?(left|right)\)?$/, ''), key = (f: (typeof fix)[number]) => f.kind + plain(f.name) + f.evidence.level, groups = [...new Map(fix.map(f => [key(f), f])).values()], where = whereIs(t), lacking = unmarked(h => holdsFor(h, t)), welded = !fix.length && !lacking.length && /welded body/.test(reachOf(t))
  const step = (by: 1 | -1) => { const n = neighbour(t.id, by); if (n) choose(n) }
  const way = (s: Solo) => useUI.getState().set({ solo: solo === s ? 'auto' : s })
  const copy = () => { void navigator.clipboard?.writeText(location.href).then(() => setCopied(true), () => {}) }
  const note = t.evidence && warned(t.evidence.note), care = careOf(t), now = pinned && key(pinned)
  return (
    <aside ref={box} className={'panel part' + (more ? ' more' : '') + (asked === t.id ? '' : ' tapped')} aria-label="Part" data-pane="auto">
      <div className="head" onPointerDown={e => { pull.current = e.clientY }} onPointerUp={e => { const d = e.clientY - pull.current; if (Math.abs(d) > 24) setMore(d < 0) }}><div><h2 aria-live="polite">{t.name}</h2><p className="low">{GUESSED.has(t.id) && <><span className="mark estimated">{GUESSED.get(t.id)}</span> </>}{where.replace(/\b(?:left|right) \((passenger's|driver's)\) side/, '$1 side')}</p></div><button type="button" className="btn" onClick={close}>Close</button></div>
      <p className="where">{where}{GUESSED.has(t.id) && <> <span className="mark estimated">{GUESSED.get(t.id)}</span></>}</p>
      <p>{reachOf(t)}</p>
      {care && <Care key={t.id} all={care} />}
      {late && !failed && <p role="status">{away || there === t.id ? 'Still loading this part.' : 'This part is not shown at the moment. “Take me there” brings it up.'}</p>}
      {HAS_WAY[t.id] && <div className="act"><button type="button" className="btn wide" onClick={() => openTake(HAS_WAY[t.id])}>Take it off</button></div>}
      {acts && <div className="act">{acts.map((a, i) => <button key={i} type="button" className="btn wide" onClick={a.run}>{a.label()}</button>)}</div>}
      {acts?.map((a, i) => { const n = a.note?.(); return n ? <p key={i} className="soft" role="status" style={{ marginTop: 6 }}>{n}</p> : null })}
      <div className="acts">
        {there !== t.id && <button type="button" className="btn main" onClick={() => takeThere(t.id)}>Take me there</button>}
        {before && <button type="button" className="btn" onClick={goBack}>Go back</button>}
        <button type="button" className="btn small" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Less' : 'More'}</button>
      </div>
      <div className="body">
        <p>{t.text}</p>
        {note?.open && <p>{note.open}</p>}
        {!DOTS[t.id] && /jacking points|lifting points/.test(care) && <button type="button" className="btn wide" onClick={() => showMe('jackingPoints')}>Show the jacking points</button>}
        <Ages id={t.id} />
        {t.id === 'magic' && HEAD_NOTE && <p>{HEAD_NOTE}</p>}
        {(t.id === 'magic' || t.id === 'seats') && seatNote && <p role="status">{seatNote}</p>}
        {blockers.length > 0 && <p>In front of it from here: {blockers.slice(0, 6).join(', ')}{blockers.length > 6 ? ` and ${blockers.length - 6} more` : ''}.</p>}
        {!welded && !DOTS[t.id] && <h3>What holds it on</h3>}
        {welded || DOTS[t.id] ? null : groups.length ? <>
          <ul className="fixes">{groups.map(f => { const n = fix.filter(x => key(x) === key(f)).length; return (
            <li key={f.id}><button type="button" aria-expanded={now === key(f)} onClick={() => { useFound.setState({ pinned: now === key(f) ? null : f }); lendMarks(true) }}><Mark kind={f.kind} guess={f.evidence.level === 'estimated'} /><span>{n > 1 ? `${n} × ` : ''}{plain(f.name)}{f.evidence.level === 'estimated' && <small> position estimated</small>}{left(f.evidence.note) && <small className="gap">{left(f.evidence.note)}</small>}</span></button>{now === key(f) && <FixingInfo f={pinned!} />}</li>) })}</ul>
          <button type="button" className="btn" aria-pressed={layer} onClick={() => lendMarks(!layer)}>Mark them on the car</button>
        </> : lacking.length ? <p>None of its fixings can be shown yet.</p> : <NoFixings id={t.id} />}
        {lacking.length > 0 && <p style={{ marginTop: 12 }}>Not marked: {lacking.join('; ')}.</p>}
        {!DOTS[t.id] && <Numbers id={t.id} />}
        {DOTS[t.id] && <Locator box={t.box} pair={PAIRED.has(t.id)} where={where} dots={DOTS[t.id]} />}
        <button type="button" className="btn wide" aria-pressed={solo === 'only'} onClick={() => way('only')}>Show it alone</button>
        <details className="extra" open={extra} onToggle={e => setExtra(e.currentTarget.open)}><summary>More for this part</summary>
          {!DOTS[t.id] && <Locator box={t.box} pair={PAIRED.has(t.id)} where={where} />}
          <div className="pair"><button type="button" className="btn" aria-pressed={solo === 'ghost'} onClick={() => way('ghost')}>Fade the rest</button>{!SPOTS[t.id]?.mesh.cut && <button type="button" className="btn" onClick={hidePart}>Hide it</button>}</div>
          <div className="pair"><button type="button" className="btn" onClick={() => step(-1)}>Previous nearby</button><button type="button" className="btn" onClick={() => step(1)}>Next nearby</button></div>
          <button type="button" className="btn wide" onClick={copy}>{copied ? 'Link copied' : 'Copy a link to this part'}</button>
        </details>
        <HowWeKnow key={t.id} id={t.id} note={note?.rest} />
        <p className="soft">Follow the workshop manual for the job itself.</p>
      </div>
    </aside>
  )
}
