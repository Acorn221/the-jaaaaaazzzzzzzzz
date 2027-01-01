import { lazy, Suspense } from 'react'
import { useUI } from '../../store'

/* Fetched when the car is first sliced. */
const Cut = lazy(() => import('./Cut').then(m => ({ default: m.Cut })))
export function SliceScene() { const on = useUI(u => !!u.slice && u.mode === 'workshop'); return on ? <Suspense><Cut /></Suspense> : null }
