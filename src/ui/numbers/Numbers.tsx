import { useEffect, useState } from 'react'
import type { Fixing } from '../../data/fixings'
import { useSheet, type Sheet } from './load'

const FEW = 4
function Copy({ text, name, label = 'Copy' }: { text: string; name: string; label?: string }) {
  const [done, setDone] = useState(false)
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 2000); return () => clearTimeout(t) }, [done])
  return <button type="button" className="btn" aria-label={label === 'Copy' ? `Copy the number of ${name}` : undefined} onClick={() => { void navigator.clipboard?.writeText(text).then(() => setDone(true), () => {}) }}>{done ? 'Copied' : label}</button>
}
/** Part numbers and torques on a part's card. `id` is the card's. */
export function Numbers({ id }: { id: string }) {
  const s = useSheet(), [all, setAll] = useState(false)
  useEffect(() => setAll(false), [id])
  if (!s) return null
  if (s === 'failed') return <p className="soft">Part numbers and torques did not load. Open the part again to retry.</p>
  const parts = s.numbers.get(id) ?? [], torques = s.torques.get(id) ?? [], some = all ? parts : parts.slice(0, parts.length > FEW + 1 ? FEW : parts.length)
  const care = s.service.filter(x => x.cards.includes(id))
  if (!parts.length && !torques.length && !care.length && !s.shims.has(id)) return <p className="soft">No torque found. {s.noNumber(id)}</p>
  return <>
    {care.length > 0 && <><h3>Service data</h3><ServiceRows list={care} /></>}
    <h3>Torques</h3>
    {torques.some(t => t.page && !t.page.startsWith('US08')) && <p className="soft">From Honda's 2002 to 2005 workshop manual.</p>}
    {torques.length ? <ul className="nums">{torques.map(t => <li key={t.what}><div><span>{t.what}</span>{t.figure ? <><b>{s.spoken(t.value)}</b>{t.guess && <small>Estimated: check your manual</small>}</> : <span className="none">{s.spoken(t.value)}</span>}{(t.thread || t.how || t.cable || s.toolFor(t)) && <small>{[t.thread && `Thread ${t.thread}`, s.toolFor(t) && `Tool ${s.toolFor(t)}`, s.spoken(t.how).replace(/\.$/, ''), t.cable && "Check your manual"].filter(Boolean).join('. ')}.</small>}</div></li>)}</ul> : <p className="soft">No torque found.</p>}
    <h3>Part numbers</h3>
    {s.shims.has(id) && <Shims s={s} id={id} />}
    {parts.length ? <>
      <ul className="nums">{some.map(p => { const n = s.dashed(p.number); return (
        <li key={p.name + p.number}><div><span>{p.count && p.count !== '1' ? `${p.count} × ` : ''}{p.name}</span><b>{n}</b>{p.mark === 'e' && <small>Estimated: compare with your old part</small>}{(p.note || p.old.length > 0) && <small>{[p.old.length && `Replaces ${p.old.map(s.dashed).join(' and ')}`, p.note].filter(Boolean).join('. ')}</small>}{s.makes.has(p.number) && <small>Other makes: {s.makes.get(p.number)!.list.join(', ')}{s.makes.get(p.number)!.guess}{s.makes.get(p.number)!.note && `. ${s.makes.get(p.number)!.note}`}</small>}{s.fits.has(p.number) && <small>{s.fits.get(p.number)}</small>}</div><Copy text={n} name={p.name} /></li>) })}</ul>
      {some.length < parts.length && <button type="button" className="btn wide" onClick={() => setAll(true)}>Show all {parts.length} numbers</button>}
      {parts.length > 1 && <Copy text={s.listOf([id])} name="all" label="Copy all numbers" />}
      <p className="soft">Check by VIN before ordering.{parts.some(p => /Z[A-Y]$/.test(p.number)) && ' The last letters are the colour or cloth: compare with yours.'}</p>
    </> : !s.shims.has(id) && <p className="soft">{s.noNumber(id)}</p>}
  </>
}
const ServiceRows = ({ list }: { list: Sheet['service'] }) => <ul className="nums">{list.map(x => <li key={x.what}><div><span>{x.what}</span><b>{x.value}</b>{x.guess && <small>Estimated</small>}{x.note && <small>{x.note}</small>}</div></li>)}</ul>
const Shims = ({ s, id }: { s: Sheet; id: string }) => <details><summary>{s.shims.get(id)!.length} shims, by thickness</summary><ul className="nums">{s.shims.get(id)!.map(x => <li key={x.number}><div><span>{x.mm} mm</span><b>{s.dashed(x.number)}</b></div><Copy text={s.dashed(x.number)} name={`the ${x.mm} mm shim`} /></li>)}</ul><p className="soft">From Honda's 2002 to 2005 workshop manual.{id === 'gbShimDiff' && ' Shops also write A00. Numbers ending in PL3-B00 are 80 mm and do not fit.'} Check by VIN before ordering.</p></details>
/** "How we know" on a part's card: its note, where the estimated figures and numbers were read, and what the US manual gives for another part. */
export function HowWeKnow({ id, note }: { id: string; note?: string }) {
  const got = useSheet(), s = got === 'failed' ? null : got
  const says = s ? [s.torques.get(id)?.some(t => t.guess) && 'Estimated torques: Honda 2008 US manual, 1.5 engine.', s.numbers.get(id)?.some(p => p.us) && 'Estimated part numbers: Honda 2008 US list, 1.5 engine.', s.usDiffers.get(id), s.service.some(x => x.cards.includes(id) && x.what.startsWith('Gearbox oil')) && "Gearbox oil: Honda's manual for 2002 to 2005 cars."].filter(Boolean).join(' ') : ''
  return note || says ? <details className="extra"><summary>How we know</summary>{note && <p>{note}</p>}{says && <p>{says}</p>}</details> : null
}
/** Oil, coolant, tyres, bulbs and plugs in one list, from the search. The group that was asked for comes first. */
export function ServiceData({ q }: { q: string }) {
  const s = useSheet()
  if (!s) return <p role="status">Loading.</p>
  if (s === 'failed') return <p>The service data did not load. Check the connection and try again.</p>
  return <>{s.serviceFor(q).map(([g, list]) => <div key={g}><h3>{g}</h3><ServiceRows list={list} /></div>)}</>
}
/** The torque and number lines of one bolt, screw or clip. */
export function FixingLines({ f }: { f: Fixing }) {
  const got = useSheet(), s: Sheet | null = got === 'failed' ? null : got, torque = s ? s.torqueText(f) : f.torque, n = s?.numberOf(f), tool = s?.toolOf(f)
  return <>{torque && <div><dt>Torque</dt><dd>{torque}</dd></div>}{tool && <div><dt>Tool</dt><dd>{tool}</dd></div>}{n && <div><dt>Part no.</dt><dd>{s!.dashed(n.number)}</dd></div>}</>
}
