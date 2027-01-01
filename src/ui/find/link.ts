import { useArrived } from '../../perf/at'
import { useUI, type View } from '../../store'
import { showMe } from './actions'
import { useWanted } from '../rebuild/Entry'
import { currentId, TARGETS } from './targets'

const VIEWS: View[] = ['car', 'engine', 'valves', 'gearbox', 'chassis', 'under', 'cabin', 'rear']
/** Keeps the picked part, the view and the fixings layer in the address, and opens on them. Returns a function that stops it. */
export function startLinks() {
  const q = new URLSearchParams(location.search), part = q.get('part'), view = q.get('view') as View | null
  if (q.get('fixings') === '1') useUI.getState().set({ fixings: true })
  if (view && VIEWS.includes(view) && view !== 'car') useUI.getState().go(view)
  if (part && TARGETS.has(part)) showMe(part, true)
  let last = ''
  const write = () => {
    const u = useUI.getState(), id = currentId(u), p = new URLSearchParams(location.search), put = (k: string, v: string | null) => { if (v) p.set(k, v); else p.delete(k) }
    if (useArrived.getState().at > 0) put('part', u.mode === 'workshop' ? id : null)
    const on = useWanted.getState().on; put('rebuild', on ? '1' : null); put('view', on || u.view === 'car' ? null : u.view); put('fixings', u.fixings ? '1' : null)
    const s = p.toString(), to = location.pathname + (s ? '?' + s : '') + location.hash
    if (to !== last) { last = to; history.replaceState(history.state, '', to) }
  }
  const stop = useUI.subscribe(write), stop2 = useWanted.subscribe(write); write()
  return () => { stop(); stop2() }
}
