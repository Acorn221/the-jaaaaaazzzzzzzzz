import { Component, lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import { useUI } from '../../store'
import { showWiring, useWiring } from './state'

/* The only part of the wiring view that is loaded with the page. The lines, cards and key are fetched when it is switched on. */
/** A fault in the view switches it off. The car stays. */
class Fence extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch(e: unknown) { console.error('wiring view closed:', e); showWiring(false) }
  render() { return this.state.broken ? null : this.props.children }
}
const Key = lazy(() => import('./Panel').then(m => ({ default: m.Key }))), Card = lazy(() => import('./Panel').then(m => ({ default: m.Card })))
const Lines = lazy(() => import('../../scene/wiring/view/Lines').then(m => ({ default: m.Lines })))
const useOn = () => { const on = useWiring(s => s.on), drive = useUI(u => u.mode === 'drive'); return on && !drive }
const wrap = (C: ComponentType, wait: ReactNode = null, scene = false) => () => { const on = useOn(), own = useWiring(s => s.own); return on && (!own || scene) ? <Fence><Suspense fallback={wait}><C /></Suspense></Fence> : null }
export const WiringKey = wrap(Key, <p className="panel" role="status">Loading the wiring.</p>)
export const WiringCard = wrap(Card)
export const WiringScene = wrap(Lines, null, true)
