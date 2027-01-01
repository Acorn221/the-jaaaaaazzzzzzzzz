import { useState } from 'react'
import { agesOf } from './ageing'
import { PROBLEMS } from './match'
import { openSmall } from './state'
import './wrong.css'

/** What is offered before anything is typed */
const FIRST = ['water-boot', 'knock-bumps', 'coolant-leak', 'burning-smell', 'squeal-start', 'headlight-mist', 'gearstick']
/** The two groups under the search field of "Something's wrong" */
export function Groups({ pick }: { pick: (id: string) => void }) {
  const [all, setAll] = useState(''), row = (id: string, title: string, text?: string) => <button key={id} type="button" className="hit" onClick={() => pick(id)}><b>{title}</b>{text && <span>{text}</span>}</button>
  const group = (g: 'electrical' | 'worn', name: string, few: number) => {
    const every = PROBLEMS.filter(p => p.group === g), firsts = g === 'worn' ? FIRST.flatMap(id => every.filter(p => p.id === id)) : every.slice(0, few), list = all === g ? [...firsts, ...every.filter(p => !firsts.includes(p))] : firsts
    return !every.length ? null : <div role="group" aria-label={name}><h3>{name}</h3>{g === 'worn' && row('old', 'Old rubber and plastic', 'A list to check over an old car, or one you want to buy')}{list.map(p => row(p.id, p.title))}
      {every.length > firsts.length && <button type="button" className="btn wide" aria-expanded={all === g} onClick={() => setAll(all === g ? '' : g)}>{all === g ? 'Fewer' : `All ${every.length}`}</button>}</div>
  }
  return <>{group('electrical', 'Electrical', 6)}{group('worn', 'Leaks, noises, worn parts', 7)}</>
}
/** On the card of a part: what gets old on it, and what one notices. The small parts on it have cards of their own. */
export function Ages({ id }: { id: string }) {
  const l = agesOf(id), own = l.filter(o => !o.mark), small = l.filter(o => o.mark)
  return <>{own.slice(0, 2).map(o => <p key={o.id} className="ages"><b>Ages: </b>{o.ages} <b>You notice: </b>{o.notice}</p>)}
    {small.length > 0 && <div className="ages"><b>{own.length ? 'Also ages here:' : 'Ages here:'}</b>{small.map(o => <button key={o.id} type="button" className="hit" onClick={() => openSmall(o.id)}><b>{o.name}</b><span>{o.notice}</span></button>)}</div>}</>
}
