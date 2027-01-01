import type { ReactNode } from 'react'
import type { Figure, Level, Limit, SourceId, Support } from '../../data/rebuild'
import { SOURCES } from '../../data/rebuild'
import { judge, say, ZERO_GAP, type Verdict } from './logic'
import { useRebuild } from './state'

const LEVEL: Record<Level, string> = { 'honda-2008': 'Honda, this car', 'honda-earlier': 'Honda manual, 2002 to 2005', seller: 'Seller', owner: 'An owner', unknown: 'Not known' }
export const levelName = (l: Level) => LEVEL[l]
const BACKED: Record<Support, string> = { 'same-number': '', 'different-number': 'The 2008 part has another number: check this figure.', 'not-compared': '', 'read-for-2008': '' }
/** What stands beside a figure: how it is backed and Honda's own note, or why it is not known and how to settle it. */
export const behind = (f: Figure) => (f.known ? [BACKED[f.support], f.note] : [f.why, f.settle]).filter(Boolean).join(' ')
/** The words in place of a figure that is not given. */
export const unsaid = (f: Figure) => (!f.known && f.says) || 'Not known'
/** A figure on paper. The top line of the paper names the 2002 to 2005 manual, so only another source is named here. */
export const figureWords = (f: Figure) => `${say(f) ?? unsaid(f)}${f.known ? otherSource(f.level) : ''}`
export const otherSource = (l: Level) => (l === 'honda-earlier' ? '' : ` (${levelName(l)})`)
/** The standard and the limit of a measurement on one line. */
export const limitWords = (l: Limit) => `standard ${figureWords(l.standard)}, ${l.limit ? `limit ${l.limitIs === 'max' ? 'no more than ' : l.limitIs === 'min' ? 'no less than ' : ''}${figureWords(l.limit)}` : 'no limit given by Honda'}`
export const Badge = ({ level }: { level: Level }) => <span className={'grade ' + level}>{LEVEL[level]}</span>

/** One value with its grade; an unknown one says so and where to look. */
export function Value({ label, figure, extra }: { label: ReactNode; figure: Figure; extra?: ReactNode }) {
  const s = say(figure)
  return (
    <div className="value">
      <dt>{label}</dt>
      <dd>
        <b className={s ? '' : 'none'}>{s ?? unsaid(figure)}</b> {(figure.known || !figure.says) && <Badge level={figure.known ? figure.level : 'unknown'} />}
        {extra}
        <small>{behind(figure)}</small>
      </dd>
    </div>
  )
}
export function Sources({ ids }: { ids: SourceId[] }) {
  if (!ids.length) return null
  return <ul className="from">{ids.map(id => { const s = SOURCES[id]; return <li key={id}>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : s.title}, {s.page}. <span>{s.covers}</span></li> })}</ul>
}
const SAYS: Record<Verdict, string> = {
  empty: '', 'not a number': 'Type a number, such as 27.94', 'within standard': 'Within the standard', 'within limit': 'Within the service limit, but outside the standard for a new part',
  'beyond limit': 'Beyond the service limit', 'outside standard': 'Outside the standard. Honda gives no service limit', 'limit not known': 'Limit not known', 'zero gap': ZERO_GAP,
}
export const TONE: Record<Verdict, string> = { empty: '', 'not a number': 'ask', 'within standard': 'good', 'within limit': 'good', 'beyond limit': 'bad', 'outside standard': 'bad', 'limit not known': 'ask', 'zero gap': 'ask' }
export const verdictText = (v: Verdict) => SAYS[v]
/** One thing to measure: what it should be, a place for the reading, and the answer. */
export function LimitRow({ limit: l, onShow, on }: { limit: Limit; onShow?: () => void; on?: boolean }) {
  const typed = useRebuild(s => s.readings[l.id] ?? ''), v = judge(l, typed), unit = l.standard.known ? l.standard.unit : l.limit?.known ? l.limit.unit : 'mm'
  const set = (t: string) => { const s = useRebuild.getState(), r = { ...s.readings }; if (t) r[l.id] = t; else delete r[l.id]; s.set({ readings: r }) }
  return (
    <section className="limit" aria-label={l.measure}>
      <h4>{l.measure}</h4>
      <dl>
        <Value label="Standard" figure={l.standard} />
        {l.limit ? <Value label={l.limitIs === 'max' ? 'Limit, no more than' : l.limitIs === 'min' ? 'Limit, no less than' : 'Limit'} figure={l.limit} /> : <div className="value"><dt>Limit</dt><dd><b className="none">None given by Honda</b></dd></div>}
      </dl>
      <div className="read">
        <label><span>Your reading</span><input type="text" inputMode="decimal" autoComplete="off" value={typed} onChange={e => set(e.target.value)} aria-describedby={'v-' + l.id} /><i>{unit}</i></label>
        {onShow && <button type="button" className="big" aria-pressed={on} onClick={onShow}>Show it</button>}
      </div>
      <p id={'v-' + l.id} role="status" className={'verdict ' + TONE[v]}>{SAYS[v]}</p>
      {(v === 'beyond limit' || v === 'outside standard') && <p className="out">{l.ifOut}</p>}
      {l.conflict && <p className="note">{l.conflict}</p>}
      <details><summary>Source</summary><Sources ids={l.sources} /></details>
    </section>
  )
}
