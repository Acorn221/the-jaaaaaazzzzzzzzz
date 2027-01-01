import type { ReactNode } from 'react'
import { mainshaftShim, SHIM_INFO, type Shim } from '../../data/rebuild'
import { diffShim, readNumber, say, ZERO_GAP } from './logic'
import { Badge, Sources } from './Rows'
import { useRebuild } from './state'

function Field({ id, label, hint }: { id: string; label: string; hint?: string }) {
  const v = useRebuild(s => s.readings[id] ?? '')
  return <div className="read"><label><span>{label}</span><input type="text" inputMode="decimal" autoComplete="off" value={v} onChange={e => { const s = useRebuild.getState(), r = { ...s.readings }; if (e.target.value) r[id] = e.target.value; else delete r[id]; s.set({ readings: r }) }} /><i>mm</i>{hint && <small>{hint}</small>}</label></div>
}
const num = (r: Record<string, string>, id: string) => { const t = r[id]; return t ? readNumber(t) ?? NaN : NaN }
const mm = (x: number) => x.toFixed(x * 100 % 1 > 0.01 && x * 100 % 1 < 0.99 ? 3 : 2) + ' mm'
const Pick = ({ s, gap }: { s: Shim; gap: ReactNode }) => <li><b>{mm(s.thickness)}</b> <span className="soft">{s.partNumber}, chart row {s.chartLetter}</span><small>{gap}</small></li>
/** The average of three readings, once all three are typed. */
const mean = (r: Record<string, string>, id: string) => (num(r, id + 1) + num(r, id + 2) + num(r, id + 3)) / 3

/** A cut through the shaft end, drawn after Honda's drawings MBAD02 and MBAD03 for the thrust clearance. Not to scale. */
function Where({ which }: { which: 1 | 2 }) {
  const one = which === 1, y = 40, top = 66
  return (
    <figure className="gap-view"><svg viewBox="0 0 300 132" role="img" aria-label={one ? 'From the end face of the transmission housing down to the top of the washer on the shaft' : 'From the end face of the clutch housing down to the inner race of the ball bearing'}>
      <path className="case" d={`M20 ${y}H70V124H20ZM230 ${y}H280V124H230Z`} />
      {one ? <><path className="shaft" d="M134 22H166V124H134Z" /><path className="hit" d={`M116 ${top}H134V${top + 9}H116ZM166 ${top}H184V${top + 9}H166Z`} /></>
        : <><path className="race" d={`M70 ${top}H84V106H70ZM216 ${top}H230V106H216Z`} /><circle className="race" cx="94" cy="86" r="10" /><circle className="race" cx="206" cy="86" r="10" /><path className="hit" d={`M104 ${top}H118V106H104ZM182 ${top}H196V106H182Z`} /></>}
      <path className="edge" d={`M14 ${y}H286`} />
      <path className="dim" d={`M${one ? 125 : 111} 12V${y - 1}m-4 -8l4 8l4 -8M${one ? 125 : 111} ${top + 32}V${top + 1}m-4 8l4 -8l4 8`} />
      <text x={one ? 112 : 98} y="18" textAnchor="end">{which}</text>
    </svg><figcaption>Not to scale. Dark line: a straight edge across the end of the {one ? 'transmission' : 'clutch'} housing. Orange: the {one ? 'washer on the shaft' : 'inner race of the ball bearing'}. Measure between the two arrows.</figcaption></figure>
  )
}

export function Shims() {
  const r = useRebuild(s => s.readings), m = SHIM_INFO.mainshaft, d = SHIM_INFO.differential
  const d1 = mean(r, 'shim-m1-'), d2 = mean(r, 'shim-m2-'), main = Number.isFinite(d1) && Number.isFinite(d2) ? mainshaftShim(d1, d2) : null
  const f = num(r, 'shim-d-now'), g = num(r, 'shim-d-gap'), diff = Number.isFinite(f) && Number.isFinite(g) ? diffShim(f, g) : null
  return (
    <>
      <h3>Mainshaft shim</h3>
      <p>Take the old 72 mm shim and oil guide plate M out of the transmission housing first. Fit the shaft with its hubs, collars, ball bearing and flat washer. Measure each distance in three places.</p>
      <h4>Distance 1: end of the transmission housing to the washer</h4>
      <Where which={1} />
      {[1, 2, 3].map(n => <Field key={n} id={'shim-m1-' + n} label={`Reading ${n}`} />)}
      <h4>Distance 2: end of the clutch housing to the bearing’s inner race</h4>
      <Where which={2} />
      {[1, 2, 3].map(n => <Field key={n} id={'shim-m2-' + n} label={`Reading ${n}`} />)}
      <div role="status">{!main ? <p className="verdict ask">Type all six readings</p> : !main.known ? <p className="verdict bad">{main.reason}</p> : <><p className="verdict good">Use a shim of {mm(main.shim.thickness)}</p>
        <ul className="bits"><Pick s={main.shim} gap={`Expected end play ${mm(main.clearance)}. Honda allows a shim of ${mm(main.min)} to ${mm(main.max)}.`} />{main.equal && <Pick s={main.equal} gap="Equally close to the middle." />}</ul></>}</div>
      <p className="note">Aim: {say(m.clearance)} end play. The sum allows {say(m.springWasher)} for the 36 mm spring washer. Check the end play with a dial gauge once the housings are bolted together. {m.chartNote}</p>
      <p><Badge level="honda-earlier" /></p><details><summary>Source</summary><Sources ids={m.sources} /></details>
      <h3 className="half">Differential shim</h3>
      <p>Close the housings with the old shim fitted and the bolts tight. Push the differential fully down, then measure the gap between the shim and the bearing.</p>
      <Field id="shim-d-now" label="Thickness of the fitted shim" /><Field id="shim-d-gap" label="Gap between shim and bearing" />
      <div role="status">{!diff ? <p className="verdict ask">Type both readings</p> : diff.do === 'ask' ? <p className="verdict bad">{diff.why}</p> : diff.do === 'keep' ? <p className="verdict good">Within the standard. Keep the {mm(diff.shim.thickness)} shim</p> : diff.do === 'zero' ? <><p className="verdict ask">{ZERO_GAP}</p>{diff.thinner ? <ul className="bits"><Pick s={diff.thinner} gap="The next thinner one in Honda’s chart" /></ul> : <p className="note">Honda’s chart has no thinner shim than {mm(diff.shim.thickness)}. Check that the differential is fully home, and measure again.</p>}</> : <><p className="verdict good">Try a shim of {mm(diff.choices[0].shim.thickness)}</p><ul className="bits">{diff.choices.map(c => <Pick key={c.shim.partNumber} s={c.shim} gap={`Expected gap ${mm(c.clearance)}`} />)}</ul></>}</div>
      <p className="note">Aim: {say(d.clearance)}. Honda gives the chart and no formula, so this is plain arithmetic: fit the shim and measure again. {d.chartNote}</p>
      <p><Badge level="honda-earlier" /></p><details><summary>Source</summary><Sources ids={d.sources} /></details>
    </>
  )
}
