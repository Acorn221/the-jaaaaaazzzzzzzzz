import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { useUI } from '../../store'
import type { Hit } from './match'
import { closeWrong, useAgeing, useWrong } from './state'

/* The only part of "Something's wrong" that is loaded with the page. Answers, pages and lights are fetched when the search or a card is opened. */
class Fence extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch(e: unknown) { console.error('problem pages closed:', e); closeWrong() }
  render() { return this.state.broken ? null : this.props.children }
}
type Lib = typeof import('./match')
let got: Lib | null = null, asked: Promise<Lib> | null = null
const load = () => (asked ??= import('./match').then(m => (got = m), e => { asked = null; throw e }))
/** The problems that fit what was typed, best first. Empty while the answers load. */
export function useProblems(q: string, on: boolean): Hit | null {
  const [, again] = useState(0)
  useEffect(() => { if (!on || got) return; let live = true; load().then(() => live && again(n => n + 1), () => {}); return () => { live = false } }, [on, q])
  return on && got && q.trim() ? got.answers(q) : null
}
const Groups0 = lazy(() => import('./Rows').then(m => ({ default: m.Groups }))), Age0 = lazy(() => import('./Rows').then(m => ({ default: m.Ages })))
const Small = lazy(() => import('./Small').then(m => ({ default: m.Small }))), Page = lazy(() => import('./Panel').then(m => ({ default: m.Page }))), Glow = lazy(() => import('../../scene/wrong/Glow').then(m => ({ default: m.Glow })))
const wrap = (x: ReactNode, wait: ReactNode = null) => <Fence><Suspense fallback={wait}>{x}</Suspense></Fence>
export const Groups = ({ pick }: { pick: (id: string) => void }) => wrap(<Groups0 pick={pick} />, <p role="status">Loading.</p>)
/** What ages, on the card of a part that does: only if switched on, or if this card was opened from an age list or search */
export const Ages = ({ id }: { id: string }) => (useAgeing(s => s.on || s.asked === id) ? wrap(<Age0 id={id} />) : null)
/** The page stays as it was behind the card of a part that was tapped. */
export function WrongPage() {
  const open = useWrong(s => s.open), small = useWrong(s => s.small), card = useUI(u => !!u.selected), wait = <p className="panel part" role="status">Loading.</p>
  return <>{open && <div style={{ display: card || small ? 'none' : 'contents' }} inert={card || !!small}>{wrap(<Page id={open} />, wait)}</div>}{small && !card && wrap(<Small id={small} />, wait)}</>
}
export const WrongScene = () => (useWrong(s => !!s.open || !!s.small) ? wrap(<Glow />) : null)
