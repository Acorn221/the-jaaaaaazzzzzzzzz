import { useQuality, type Tier } from '../scene/fx/quality'

const NAMES: Record<Tier, string> = { phone: 'Lightest', low: 'Low', medium: 'Medium', high: 'High' }
/** The picture quality: automatic, from the device and the measured frame rate, or the person's own choice, which stays for the next visit. */
export function Quality() {
  const { tier, forced, pick } = useQuality()
  return (
    <label className="field"><span className="name">Picture quality</span>
      <select className="btn" value={forced ? tier : 'auto'} onChange={e => pick(e.target.value as Tier | 'auto')}>
        <option value="auto">{forced ? 'Automatic' : `Automatic (now ${NAMES[tier].toLowerCase()})`}</option>
        {(Object.keys(NAMES) as Tier[]).map(t => <option key={t} value={t}>{NAMES[t]}</option>)}
      </select>
    </label>
  )
}
