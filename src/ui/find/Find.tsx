import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useUI } from '../../store'
import { numberIn, useSheet } from '../numbers/load'
import { ServiceData } from '../numbers/Numbers'
import { showMe } from './actions'
import { AREAS, type Area } from './places'
import { showWiring } from '../wiring/state'
import { aboutService, aboutWiring, advice, missing, search } from './search'
import { BY_AREA, TARGETS, whereIs, type Target } from './targets'
import { Groups, useProblems } from '../wrong/Entry'
import { askAgeing, openSmall, openWrong } from '../wrong/state'

const FOCUS = 'find-part'
const LOOK = { bay: 'under the bonnet', under: 'underneath and at the wheels', doors: 'doors, boot and seals', cabin: 'cabin' }
/** Puts the cursor in the search field, from the "/" key. */
export const focusFind = () => document.getElementById(FOCUS)?.focus()
let ask: (q: string, wrong: boolean) => void = () => {}
/** Opens the search with a question in it, or with the list of parts by area. `wrong`: with the list of things that go wrong. */
export const openFind = (q = '', wrong = false) => ask(q, wrong)
const START = ['headlightBulb', 'battery', 'fuseBoxCabin', 'oilFilter', 'bonnetRelease', 'fuelFlap', 'brakeF']

/** The search field and, below it, either the results or the parts by area. */
export function Find() {
  const [svc, setSvc] = useState(false), [q, setQ] = useState(''), [open, setOpen] = useState(false), [at, setAt] = useState(0), [area, setArea] = useState<Area | null>(null), [wrong, setWrong] = useState(false)
  const picked = useUI(u => u.selected), drive = useUI(u => u.mode === 'drive'), box = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), list = useId()
  const num = useMemo(() => numberIn(q) ?? (/\d{2}/.test(q) && !search(q).length ? q.toUpperCase().replace(/[^A-Z0-9]/g, '') : null), [q]), sheet = useSheet(!!num), wait = !!num && !sheet
  const found = useMemo(() => (num && sheet && sheet !== 'failed' ? sheet.byNumber(num) : null), [num, sheet])
  const hits = useMemo(() => (num ? [...(found?.keys() ?? [])].flatMap(id => TARGETS.get(id) ?? []).slice(0, 40) : search(q)), [q, num, found]), gone = useMemo(() => missing(q), [q]), says = useMemo(() => advice(q), [q])
  // grouped by area, areas in the order of their best result
  const groups = useMemo(() => { const g = new Map<Area, Target[]>(); for (const t of hits) g.set(t.place.area, [...(g.get(t.place.area) ?? []), t]); return [...g] }, [hits]), flat = useMemo(() => groups.flatMap(g => g[1]), [groups])
  const why = useProblems(q, open && !num), ills = why?.list ?? [], aged = why?.aged, more = ills.length + (aged ? aged.parts.length + 1 : 0)
  useEffect(() => { ask = (s, w) => { setQ(s); setWrong(w); setOpen(true); if (w) field.current?.focus() }; return () => { ask = () => {} } }, [])
  useEffect(() => { setAt(0); setSvc(/pressure|\bpsi\b/i.test(q) && /tyre|tire|psi/i.test(q)) }, [q])
  useEffect(() => { if (picked) setOpen(false) }, [picked])
  useEffect(() => { document.getElementById(`${list}-${at}`)?.scrollIntoView({ block: 'nearest' }) }, [at, list])
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => { const t = e.target as Element; if (!box.current?.contains(t) && !t.closest?.('.nocar')) setOpen(false) } // "Try again" must not move away under the press
    window.addEventListener('pointerdown', out); return () => window.removeEventListener('pointerdown', out)
  }, [open])
  if (drive) return null
  const go = (t: Target) => { setOpen(false); setQ(''); field.current?.blur(); showMe(t.id) }
  const answer = (id: string, a: string | null = null) => { setOpen(false); setWrong(false); field.current?.blur(); openWrong(id, q, a); setQ('') }
  /** A part of the age list, or behind the last one the list itself */
  const age = (i: number) => { const a = aged?.parts[i]; if (!a) return answer('old', aged?.area ?? null); if (a.card) { const t = TARGETS.get(a.card)!; askAgeing(t.id); go(t) } else { setOpen(false); setQ(''); field.current?.blur(); openSmall(a.id) } }
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { if (q) setQ(''); else { setOpen(false); field.current?.blur() } e.stopPropagation() }
    else if (e.key === 'ArrowDown' && flat.length + more) { setAt(Math.min(flat.length + more - 1, at + 1)); e.preventDefault() }
    else if (e.key === 'ArrowUp' && flat.length + more) { setAt(Math.max(0, at - 1)); e.preventDefault() }
    else if (e.key === 'Enter' && ills[at]) { answer(ills[at].id); e.preventDefault() }
    else if (e.key === 'Enter' && aged && at < more) { age(at - ills.length); e.preventDefault() }
    else if (e.key === 'Enter' && flat[at - more]) { go(flat[at - more]); e.preventDefault() }
  }
  const row = (t: Target, i?: number) => (
    <button key={t.id} type="button" id={i === undefined ? undefined : `${list}-${i}`} role={i === undefined ? undefined : 'option'} aria-selected={i === undefined ? undefined : i === at} tabIndex={i === undefined ? 0 : -1} className="hit" onClick={() => go(t)}>
      <b>{t.name}</b><span>{(i !== undefined && found?.get(t.id)) || whereIs(t)}</span>
    </button>
  )
  const asked = q.trim().length > 0
  return (
    <div className={'find' + (open ? ' open' : '')} ref={box} role="search">
      <div className="field-row">
        <input id={FOCUS} ref={field} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} placeholder={wrong && open ? 'What do you notice?' : 'Find a part'} aria-label="Find a part" role="combobox" aria-expanded={open && asked} aria-controls={list} aria-autocomplete="list"
          aria-activedescendant={open && asked && flat.length + more ? `${list}-${at}` : undefined} value={q} onFocus={() => setOpen(true)} onChange={e => { setQ(e.target.value.replace(/^\//, '')); setOpen(true) }} onKeyDown={key} />
        {open ? <button type="button" className="btn" onClick={() => { setOpen(false); setQ(''); setArea(null); setWrong(false) }}>Close</button> : <button type="button" className="btn browse" onClick={() => setOpen(true)}>Browse</button>}
      </div>
      {open && (
        <div className="panel results">
          {asked ? <>
            <p className="sr" role="status">{flat.length + more} results</p>
            {ills.length > 0 && <div role="listbox" aria-label="Answers"><h3>What it could be</h3>{ills.map((p, i) => <button key={p.id} type="button" id={`${list}-${i}`} role="option" aria-selected={i === at} tabIndex={-1} className="hit" onClick={() => answer(p.id)}>{p.stop && <span className="halt">{p.stop}</span>}<b>{p.title}</b><span>{p.parts.length ? `Look at: ${p.parts.slice(0, 3).map(x => x.name ?? TARGETS.get(x.id ?? '')?.name).join(', ')}` : p.answer}</span></button>)}</div>}
            {aged && <div role="listbox" aria-label="What ages"><h3>What ages</h3>{[...aged.parts, { id: '', name: 'Old rubber and plastic', where: 'The whole list, to check over an old car or one you want to buy' }].map((a, i) => <button key={a.id} type="button" id={`${list}-${ills.length + i}`} role="option" aria-selected={ills.length + i === at} tabIndex={-1} className="hit" onClick={() => age(i)}><b>{a.name}</b><span>{a.where}</span></button>)}</div>}
            {why?.lost !== undefined && <div className="gone"><p>We have no answer for that yet.{!why.lost && ' Say where it is, such as “front wheel” or “boot”.'}</p><button type="button" className="btn wide" onClick={() => answer('old', why.lost)}>{why.lost ? `Look over what ages: ${LOOK[why.lost]}` : 'Look over what ages on this car'}</button></div>}
            {!ills.length && says.map(s => <p key={s} className="says">{s}</p>)}
            {aboutWiring(q) && <button type="button" className="btn wide" onClick={() => { setOpen(false); setQ(''); field.current?.blur(); showWiring(true) }}>Show wiring</button>}
            {aboutService(q) && <><button type="button" className="btn wide" aria-expanded={svc} onClick={() => setSvc(!svc)}>Service data</button>{svc && <ServiceData q={q} />}</>}
            {gone.map(m => <div key={m.name} className="gone"><p><b>{m.name}</b> is not in this model.</p>{m.instead && row(TARGETS.get(m.instead)!)}</div>)}
            <div id={list} role="listbox" aria-label="Parts">
              {groups.map(([a, l]) => <div key={a} role="group" aria-label={AREAS[a]}><h3>{AREAS[a]}</h3>{l.map(t => row(t, flat.indexOf(t) + more))}</div>)}
            </div>
            {!flat.length && !gone.length && !says.length && !more && why?.lost === undefined && !aboutWiring(q) && <p>{!num ? `Nothing found for “${q.trim()}”. Try another word, or clear the field to browse by area.` : wait ? 'Looking up the number.' : sheet === 'failed' ? 'The part numbers did not load. Check the connection and type it again.' : `No part here has the number ${q.trim()}. Not every part has its number yet.`}</p>}
          </> : wrong ? <Groups pick={answer} /> : <>
            <button type="button" className="btn wide" onClick={() => setWrong(true)}>Something's wrong</button>
            <h3>Often looked for</h3>{START.map(k => row(TARGETS.get(k)!))}
            <h3>By area</h3>
            {BY_AREA.map(g => <div key={g.area}><button type="button" className="area" aria-expanded={area === g.area} onClick={() => setArea(area === g.area ? null : g.area)}><b>{g.title}</b><span>{g.list.length}</span></button>{area === g.area && <div className="inner">{g.list.map(t => row(t))}</div>}</div>)}
          </>}
        </div>
      )}
    </div>
  )
}
