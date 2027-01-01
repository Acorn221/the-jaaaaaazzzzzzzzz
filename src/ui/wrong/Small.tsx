import './wrong.css'
import { closeSmall, openWrong, useWrong } from './state'
import { TARGETS, whereIs } from '../find/targets'
import { choose } from '../find/actions'
import { hurry, old, placeOf, source, type Old } from './ageing'
import { goSmall } from './marks'
import { SPOTS } from './spots'
import { useEffect, useRef } from 'react'

const HOME: Record<string, string> = { yes: 'You can do this at home.', careful: 'A home job only if you have done this kind of work before.', garage: 'Leave it to a garage.' }
/** On a list of what to look at, the part may well be healthy. */
export const WORN = 'If worn: do not drive'
export const HURRY = { stop: 'Do not drive', soon: 'Fix soon', watch: 'No hurry' }
/** "Reported by owners" is not a known fault: that needs a garage, Haynes or a recall. */
export const seenOn = (o?: Pick<Old, 'known' | 'firm'>) => (o?.known ? (o.firm ? 'Known on this car' : 'Reported by owners') : '')
/** The card of a small part that has no shape of its own here, such as the boot seal. */
export function Small({ id }: { id: string }) {
  const o = old(id), box = useRef<HTMLElement>(null), host = o?.card ? TARGETS.get(o.card) : undefined, page = useWrong(s => s.open)
  useEffect(() => { box.current?.scrollTo(0, 0) }, [id])
  if (!o) return null
  const u = hurry(o), s = SPOTS[id]
  return (
    <aside ref={box} className="panel part wrong small-part" aria-label="Part" data-pane="auto">
      <div className="head"><h2 aria-live="polite">{o.name}</h2><button type="button" className="btn" onClick={closeSmall}>{page ? 'Back' : 'Close'}</button></div>
      <p className="where">{placeOf(o) || (host && whereIs(host))}</p>
      {o.safety && <p className="stop">{o.safety}</p>}
      <div className="foot2">{s && <button type="button" className="btn main" onClick={() => goSmall(id)}>Show me</button>}{host && <button type="button" className="btn" onClick={() => { closeSmall(); choose(host.id) }}>Belongs to: {host.name}</button>}</div>
      <h3>Ages</h3><p>{o.ages}</p>
      <h3>You notice</h3><p>{o.notice}</p>
      <h3>How to check</h3><p>{o.look}</p>
      {o.ignored && <><h3>If you leave it</h3><p>{o.ignored}</p></>}
      <p><b className={u === 'stop' ? 'stop1' : undefined}>{u === 'stop' ? WORN : HURRY[u]}.</b> {HOME[o.home ?? ''] ?? ''}</p>
      {o.numbers && <><h3>Honda part numbers</h3><ul className="numbers">{o.numbers.map(n => <li key={n.no}><b>{n.no}</b><span>{n.what}</span></li>)}</ul></>}
      {(!s || s.est) && <p className="tags">{s ? 'Position estimated' : 'Not shown in this model'}</p>}
      <details className="extra"><summary>How we know</summary>
        <p className="soft">{o.known ? `${seenOn(o)}: ${o.known}` : 'General for old cars. We found no report for this Jazz.'}</p>
        {(o.sources ?? []).map(k => <p key={k} className="soft">{source(k)}</p>)}
      </details>
      {!page && <div className="foot2"><button type="button" className="btn" onClick={() => openWrong('old')}>Old rubber and plastic</button></div>}
    </aside>
  )
}
