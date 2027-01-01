import { Component, lazy, Suspense, type ReactNode } from 'react'
import { create } from 'zustand'

/* The only part of the rebuild mode that is loaded with the page: a button, and two places that stay empty until it is pressed. */
const START = 'rebuild'
const asked = typeof location !== 'undefined' && new URLSearchParams(location.search).get(START) === '1'
export const useWanted = create<{ on: boolean }>(() => ({ on: asked }))
export const openRebuild = () => useWanted.setState({ on: true }) // perf/join.ts asks for the full shapes when this turns on

/** A fault in the rebuild mode closes the mode. The car stays. */
class Fence extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch(e: unknown) { console.error('rebuild mode closed:', e); useWanted.setState({ on: false }) }
  render() { return this.state.broken ? null : this.props.children }
}
const Panel = lazy(() => import('./Panel').then(m => ({ default: m.Panel })))
const Scene = lazy(() => import('../../scene/rebuild/Rebuild').then(m => ({ default: m.Rebuild })))
export const RebuildPanel = () => (useWanted(s => s.on) ? <Fence><Suspense fallback={null}><Panel /></Suspense></Fence> : null)
export const RebuildScene = () => (useWanted(s => s.on) ? <Fence><Suspense fallback={null}><Scene /></Suspense></Fence> : null)
