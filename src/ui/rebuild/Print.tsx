import { CONFLICTS, CONSUMABLES, DIRECTIONS, LIMITS, SHAFTS, STEPS, TOOLS, type Consumable, type PartRef, type Tool } from '../../data/rebuild'
import { bolts, countOf, nameOf, RUNS } from './book'
import { faces, halfOf, judge, leftHand, PHASES, place, say } from './logic'
import { behind, figureWords, levelName, limitWords, otherSource, verdictText } from './Rows'
import { useRebuild } from './state'

/** The whole job on paper: steps, parts lines and readings, with what has been ticked so far. */
export function Print() {
  const { done, ticks, readings } = useRebuild.getState(), box = (on: boolean) => <i>{on ? '✓' : ''}</i>
  return (
    <div className="rebuild-print">
      <h1>Honda Jazz 1.4 i-DSI, 2008: gearbox rebuild checklist</h1>
      <p>Honda’s manual for your car’s VIN has the last word. The figures are from Honda’s 2002 to 2005 manual. Never measure from the picture.</p>
      {RUNS.map(({ phase: p, from, to }) => <section key={from}><h2>{halfOf(p) === 'down' ? 'Taking apart' : 'Putting together'}: {PHASES[p]}</h2><ul>{STEPS.map((s, i) => i >= from && i <= to && (
        <li key={s.id}>{box(done.includes(s.id))}<span><b>{i + 1}. {s.title}</b><small>{s.text}</small>
          {(s.warnings ?? []).map(w => <small key={w} className="heed">Warning: {w}</small>)}
          {bolts(s.fasteners).map(f => <small key={f.name}>{f.name}{f.count && f.count > 1 ? ` (${f.count})` : ''}: <b>{f.torque.known ? say(f.torque) : f.torque.says?.toLowerCase() ?? 'torque not known'}</b>{f.torque.known && otherSource(f.torque.level)}{f.leftHand ? '. ' + leftHand(s.phase) : ''}. {[f.thread && `Thread ${f.thread}.`, f.order, f.treatment, f.replace && 'Always fit a new one.', behind(f.torque), f.note].filter(Boolean).join(' ')}</small>)}
          {(s.figures ?? []).map(f => <small key={f.label}>{f.label}: <b>{figureWords(f.figure)}</b>. {behind(f.figure)}</small>)}
          {!!s.replace?.length && <small className="heed">Always fit new: {s.replace.map(nameOf).join(', ')}</small>}
          {faces(s, DIRECTIONS).map(d => <small key={d.id}>{nameOf(d.part)}, which way round: {d.points === 'unknown' ? 'not known. ' : ''}{d.text}{d.weak ? ' Direction estimated: copy the old part.' : ''}</small>)}
          {CONFLICTS.filter(c => c.steps.includes(s.id)).map(c => <small key={c.id} className="heed">Sources disagree: {c.about}. {c.versions.map(v => v.says).join(' / ')}. {c.advice}</small>)}
          {(s.uses ?? []).map(u => { const x: Consumable = CONSUMABLES[u]; return <small key={u}>{x.name}{x.partNumber ? `, ${x.partNumber}` : ''}: {x.use} {x.note}</small> })}
          {!!s.tools?.length && <small>Tools: {s.tools.map(t => { const x: Tool = TOOLS[t]; return x.name + (x.number ? ` ${x.number}` : '') + (x.note ? ` (${x.note.replace(/\.$/, '')})` : '') }).join('; ')}</small>}
          {LIMITS.filter(l => s.limits?.includes(l.id)).map(l => <small key={l.id}>Measure: {l.measure}: {limitWords(l)}. If it is out: {l.ifOut} {l.conflict}</small>)}
          {(s.checks ?? []).map(c => <small key={c}>Check: {c}</small>)}
          {(s.advice ?? []).map(a => <small key={a}>Tip: {a}</small>)}
          {(s.items.length > 0 || !!s.others?.length) && <small>Parts concerned: {[...s.items.map(p => nameOf(p) + (countOf(p) > 1 ? ` (${countOf(p)})` : '')), ...(s.others ?? [])].join(', ')}</small>}
          {s.order !== 'honda' && <small>Place in the order estimated. {s.orderNote}</small>}</span></li>))}</ul></section>)}
      {SHAFTS.map(l => <section key={l.id}><h2>{l.name}, from {place(l.from)} to {place(l.to)}</h2><ul>{(l.items as PartRef[]).map((p, i) => <li key={p}>{box(ticks.includes(l.id + ':' + p))}<span>{i + 1}. {nameOf(p)}{countOf(p) > 1 ? ` (${countOf(p)})` : ''}</span></li>)}</ul></section>)}
      <h2>Measurements</h2>
      <table><thead><tr><th>Measure</th><th>Standard</th><th>Limit</th><th>Source</th><th>Reading</th></tr></thead><tbody>{LIMITS.map(l => { const v = readings[l.id] ?? ''; return <tr key={l.id}><td>{l.measure}</td><td>{say(l.standard) ?? 'Not known'}</td><td>{l.limit ? `${l.limitIs === 'max' ? 'no more than ' : l.limitIs === 'min' ? 'no less than ' : ''}${say(l.limit) ?? 'not known'}` : 'None given'}</td><td>{l.standard.known ? levelName(l.standard.level) : 'Not known'}</td><td>{v ? `${v}. ${verdictText(judge(l, v))}` : ''}</td></tr> })}</tbody></table>
    </div>
  )
}
