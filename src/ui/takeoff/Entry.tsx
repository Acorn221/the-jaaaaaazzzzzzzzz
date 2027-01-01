import { Component, lazy, Suspense, type ReactNode } from 'react'
import { create } from 'zustand'

/* The only part of "Take a part off" that is loaded with the page: what opens it, and two places that stay empty until then. */
const START = 'take', asked = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get(START)
/** `id`: the job to open with, or '' for the list of parts */
export const useTakeWanted = create<{ on: boolean; id: string }>(() => ({ on: asked !== null, id: asked ?? '' }))
export const openTake = (id = '') => useTakeWanted.setState({ on: true, id })
export const closeTake = () => useTakeWanted.setState({ on: false, id: '' })

/** A fault in this mode closes the mode. The car stays. */
class Fence extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch(e: unknown) { console.error('take-off mode closed:', e); closeTake() }
  render() { return this.state.broken ? null : this.props.children }
}
const Panel = lazy(() => import('./Panel').then(m => ({ default: m.Panel })))
const Scene = lazy(() => import('../../scene/takeoff/TakeOff').then(m => ({ default: m.TakeOff })))
export const TakePanel = () => (useTakeWanted(s => s.on) ? <Fence><Suspense fallback={null}><Panel /></Suspense></Fence> : null)
export const TakeScene = () => (useTakeWanted(s => s.on) ? <Fence><Suspense fallback={null}><Scene /></Suspense></Fence> : null)
