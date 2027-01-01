import { useState } from 'react'
import { agesOf } from './ageing'
import { PROBLEMS } from './match'
import { openSmall, setAgeing, useAgeing } from './state'
import './wrong.css'

/** What is offered before anything is typed */
const FIRST = ['el-fuses', 'el-cable', 'el-starter', 'el-window-driver', 'el-locking', 'water-boot', 'knock-bumps', 'coolant-leak', 'burning-smell', 'squeal-start', 'headlight-mist', 'gearstick']
/** The two groups under the search field of "Something's wrong" */
export function Groups({ pick }: { pick: (id: string) => void }) {
  const [all, setAll] = useState(''), ageing = useAgeing(s => s.on), row = (id: string, title: string, text?: string) => <button key={id} type="button" className="hit" onClick={() => pick(id)}><b>{title}</b>{text && <span>{text}</span>}</button>
  const group = (g: 'electrical' | 'worn', name: string) => {
    const every = PROBLEMS.filter(p => p.group === g), firsts = FIRST.flatMap(id => every.filter(p => p.id === id)), list = all === g ? [...firsts, ...every.filter(p => !firsts.includes(p))] : firsts
    return !every.length ? null : <div role="group" aria-label={name}><h3>{name}</h3>{g === 'worn' && ageing && row('old', 'Old rubber and plastic', 'A list to check over an old car, or one you want to buy')}{list.map(p => row(p.id, p.title))}
      {every.length > firsts.length && <button type="button" className="btn wide" aria-expanded={all === g} onClick={() => setAll(all === g ? '' : g)}>{all === g ? 'Fewer' : `All ${every.length}`}</button>}</div>
  }
  return <>{group('electrical', 'Electrical')}{group('worn', 'Leaks, noises, worn parts')}</>
}
/** The card's own "Close" takes the focus over from a button that goes away */
const off = (e: { currentTarget: HTMLElement }) => { e.currentTarget.closest('.panel')?.querySelector<HTMLElement>('.head .btn')?.focus({ preventScroll: true }); setAgeing(false) }
/** On the card of a part: what gets old on it, and what one notices. The small parts on it have cards of their own, which say the rest. */
export function Ages({ id }: { id: string }) {
  const on = useAgeing(s => s.on), l = agesOf(id), own = l.filter(o => !o.mark), small = l.filter(o => o.mark)
  return !l.length ? null : <section className="ages" aria-label="What ages here">
    <div className="ages-head"><h3>What ages here</h3>{on && <button type="button" className="btn" aria-label="Turn off what ages" onClick={off}>Turn off</button>}</div>
    {own.slice(0, 2).map(o => <p key={o.id}>{o.ages} <b>You notice: </b>{o.notice}</p>)}
    {small.map(o => <button key={o.id} type="button" className="hit" onClick={() => openSmall(o.id)}><b>{o.name}</b></button>)}
  </section>
}
