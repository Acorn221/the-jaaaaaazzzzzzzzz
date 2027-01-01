import { Component, lazy, Suspense, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { useArrived } from './perf/at'
import { Hud } from './ui/Hud'
import { handOver, lift, press } from './ui/start'
import { canDraw, NoCode, NoGraphics } from './ui/Trouble'

/* The page comes up in three steps, so that nobody waits for the 3D before they can search:
   1. index.html: a still picture of the car and the first screen as plain HTML. What is typed or pressed there is kept.
   2. this file: the panels and the search. It must not import three, or anything that does; start.test.ts checks that.
   3. App.tsx: the car. The picture goes once the whole outside is on screen. */
const car = import('./App') // asked for before anything is drawn
car.catch(() => {}) // Fence shows it
const App = lazy(() => car)
class Fence extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch(e: unknown) { console.error('the car did not start:', e); useArrived.setState({ failed: true }); lift(true) }
  render() { return this.state.broken ? <NoCode /> : this.props.children }
}
function Page() {
  const up = useArrived(s => s.at > 0), [draws] = useState(canDraw)
  useLayoutEffect(() => { if (draws) handOver(); else { lift(true); document.getElementById('first')?.remove() } }, [draws])
  useEffect(press, []) // an effect of the outermost part runs after those of the panels
  useEffect(() => { if (up) lift() }, [up])
  if (!draws) return <NoGraphics />
  return <><Fence><Suspense fallback={null}><App /></Suspense></Fence><Hud /></>
}
createRoot(document.getElementById('root')!).render(<Page />)
