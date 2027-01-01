import { useEffect, useRef, useState } from 'react'
import { useUI } from '../store'
import { currentId } from './find/targets'
import { tryAgain } from './start'

/** Can this browser draw the car at all? three needs WebGL 2. */
export function canDraw() {
  try { const gl = document.createElement('canvas').getContext('webgl2'); gl?.getExtension('WEBGL_lose_context')?.loseContext(); return !!gl } catch { return false }
}
export const NoGraphics = () => (
  <div className="trouble" role="alert"><div>
    <h1>This browser cannot show the car</h1>
    <p>The model needs WebGL 2. Update the browser, or turn on hardware acceleration in its settings, then reload the page.</p>
    <button type="button" className="btn" onClick={() => location.reload()}>Reload</button>
  </div></div>
)
/** The code for the car did not arrive. The search and the cards still work, so this does not cover them. */
export function NoCode() {
  const [now, set] = useState<'' | 'trying' | 'no'>('')
  const again = async () => { set('trying'); const u = useUI.getState(); if (!await tryAgain(u.mode === 'workshop' ? currentId(u) : null)) set('no') }
  return <div><div className="nocar" role="alert">
    <p>{now === 'no' ? 'Still no connection.' : 'The car could not be loaded. Check the connection.'} You can still search for parts here.</p>
    <button type="button" className="btn" disabled={now === 'trying'} onClick={again}>{now === 'trying' ? 'Trying…' : 'Try again'}</button>
  </div></div>
}
/** Shown while the graphics card has dropped the page's drawing; three sets it up again when the browser gives it back. */
export function LostGraphics({ canvas, onBack }: { canvas: HTMLCanvasElement | null; onBack: () => void }) {
  const again = useRef(onBack); again.current = onBack
  const [lost, set] = useState(false)
  useEffect(() => {
    if (!canvas) return
    const gone = () => set(true), back = () => { set(false); again.current() }
    canvas.addEventListener('webglcontextlost', gone); canvas.addEventListener('webglcontextrestored', back)
    return () => { canvas.removeEventListener('webglcontextlost', gone); canvas.removeEventListener('webglcontextrestored', back) }
  }, [canvas])
  return lost ? (
    <div className="trouble" role="alert"><div>
      <h1>The graphics stopped</h1>
      <p>The device took the graphics memory back. The car usually returns by itself. If it does not, reload the page. If it keeps happening, choose a lower picture quality under More.</p>
      <button type="button" className="btn" onClick={() => location.reload()}>Reload</button>
    </div></div>
  ) : null
}
