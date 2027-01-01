import { old } from './ageing'
import { ALSO, STOPS } from './also'
import { openSmall } from './state'

/** "Do not drive" comes before everything else on the page. */
export function WornStop({ circuit }: { circuit: string }) {
  const t = [STOPS[circuit], ...(ALSO[circuit] ?? []).map(id => old(id)?.safety)].filter(Boolean)
  return <>{t.map(x => <p key={x} className="care">{x}</p>)}</>
}
/** On a page of the fault finder: old rubber and plastic that gives the same trouble. */
export function Worn({ circuit }: { circuit: string }) {
  const l = (ALSO[circuit] ?? []).map(old).filter(o => o !== undefined)
  return l.length ? <><h3>Can also be worn</h3>{l.map(o => <div key={o.id} className="list"><button type="button" className="btn" onClick={() => openSmall(o.id)}>{o.name}<small>{o.notice}</small></button></div>)}</> : null
}
