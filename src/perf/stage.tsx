import { startTransition, Suspense, useEffect, useState, type ReactNode } from 'react'
import { create } from 'zustand'
import { building, built, type BuilderName } from './build'

/* Builds the model in steps, so the car is on screen while its insides are still being made. A step starts once the
   one before it has been drawn. window.__shown: the outside is up, wheels included, and on screen. window.__ready: every numbered step is. */
export const LAST = 4
export const useStage = create<{ at: number; until: number }>(() => ({ at: 0, until: 0 })) // until: parts are still arriving up to this time
if (typeof window !== 'undefined') {
  Object.defineProperty(window, '__shown', { configurable: true, get: () => useStage.getState().at > 0 })
  Object.defineProperty(window, '__ready', { configurable: true, get: () => useStage.getState().at > LAST && !building() && !(window as any).__batches?.stats.queued, set: () => {} })
}
const NONE: BuilderName[] = []
const idle = (f: () => void) => { if (typeof requestIdleCallback === 'function') requestIdleCallback(f, { timeout: 300 }); else setTimeout(f, 30) }

/** Stages of step 0 that are not in place yet, and whether the parts handed over so far are still waiting for their shaders. */
let missing = 0
const onScreen = () => !missing && !(window as any).__batches?.stats.queued
/** Tells that a quiet stage of step 0 is in place. */
function Here() { useEffect(() => { missing-- }, []); return null }

function Drawn({ step }: { step: number }) {
  useEffect(() => {
    // two frames on, the step has certainly been drawn; the timer covers a hidden tab, which gets no frames
    let done = false, calm = 0; const t0 = performance.now()
    const go = () => { if (!done && step === 0 && !document.hidden && performance.now() - t0 < 15000) { calm = onScreen() ? calm + 1 : 0; if (calm < 3) { setTimeout(() => requestAnimationFrame(go), 20); return } } // new parts are handed over frame by frame, so one empty look is not enough
      if (!done) { done = true; if (useStage.getState().at === step) idle(() => useStage.setState({ at: step + 1 })) } }
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(go))); const t = setTimeout(() => { if (step > 0 || document.hidden) go() }, 3000)
    return () => clearTimeout(t)
  }, [step])
  return null
}
/** Mounts its children when their turn comes, or at once when `need` is true, and keeps them from then on.
    step={Infinity} leaves them out altogether until they are needed. React builds them a component at a time between
    frames, so keep any one component's work short, or move it to builders.ts. */
export function Stage({ step, need = false, quiet = false, shapes = NONE, children }: { step: number; need?: boolean; /** Does not count as this step's drawing: another Stage of the same step does. */ quiet?: boolean; /** Worker shapes used inside, made before anything here is. */ shapes?: BuilderName[]; children: ReactNode }) {
  useEffect(() => { if (step === 0 && quiet) missing++ }, []) // before its shapes can have arrived
  const due = useStage(s => s.at >= step), [on, set] = useState(step === 0 && !shapes.length), [here, arrived] = useState(!shapes.length)
  const up = useStage(s => s.at > 0), list = shapes.join(), fetch = need || step === 0 || (step !== Infinity && up)
  // the outside has every thread to itself; the numbered steps' shapes come next, and the rest only once they are needed
  useEffect(() => { if (!fetch || !list) return; let live = true; Promise.allSettled(list.split(',').map(n => built(n as BuilderName))).then(() => { if (live) arrived(true) }); return () => { live = false } }, [list, fetch])
  useEffect(() => { if ((due || need) && here && !on) { if (step > 0) useStage.setState({ until: performance.now() + 3000 }); startTransition(() => set(true)) } }, [due, need, here, on])
  return on ? <Suspense fallback={null}>{children}{step <= LAST && !quiet && <Drawn step={step} />}{step === 0 && quiet && <Here />}</Suspense> : null
}

/** Whether loading is over, so that frame rates mean something: everything drawn, coarse copies in, then three quiet seconds. */
export function useSettled() {
  const [on, set] = useState(false), all = useStage(s => s.at > LAST)
  useEffect(() => {
    if (!all) return
    let quiet = 0
    const t = setInterval(() => { quiet = (window as any).__batches?.stats.pending ? 0 : quiet + 1; if (quiet >= 6) { clearInterval(t); set(true) } }, 500)
    return () => clearInterval(t)
  }, [all])
  return on
}
