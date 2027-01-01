import { addAfterEffect, useFrame, useStore, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { useSettled } from '../../perf/stage'
import { lean, meter, moves, pacer, thinned, useQuality } from './quality'
import './normals'
import { ScenePass } from './ScenePass'
import { detail, GLOW_FROM } from './surface'
import { LOOK } from './studio'

/** Who draws the picture, if not three straight out. */
const drawn: { by: ((size: { width: number; height: number }, dpr: number) => void) | null } = { by: null }

/* Post-processing uses the passes that ship with three: the npm "postprocessing" package does not yet accept this
   version. Tone mapping happens once, in OutputPass here or in the materials when the lean tiers draw straight out. */
function Composer({ high }: { high: boolean }) {
  const { gl, scene, camera, size } = useThree(), dpr = useThree(s => s.viewport.dpr)
  const fx = useMemo(() => {
    const c = new EffectComposer(gl)
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), thinned ? 0.14 : LOOK.bloom, 0.35, GLOW_FROM)
    // judge brightness by the strongest channel, so red and amber lamps glow as well as white ones
    const hp = bloom.materialHighPassFilter as THREE.ShaderMaterial, src = hp.fragmentShader
    hp.fragmentShader = src.replace('luminance( texel.xyz )', 'max( texel.r, max( texel.g, texel.b ) )')
    if (hp.fragmentShader === src) console.warn('bloom threshold patch did not apply')
    for (const p of [new ScenePass(scene, camera as THREE.PerspectiveCamera, 4, high ? 16 : 9), bloom, new OutputPass(), new SMAAPass()]) c.addPass(p)
    return c
  }, [gl, scene, camera, high])
  useEffect(() => () => { fx.passes.forEach(p => p.dispose()); fx.dispose() }, [fx])
  useLayoutEffect(() => {
    const fit = (s: { width: number; height: number }, k: number) => { fx.setPixelRatio(k); fx.setSize(s.width, s.height) }, mine = (s: { width: number; height: number }, k: number) => { fit(s, k); fx.render(0) }
    fit(size, dpr); drawn.by = mine
    return () => { if (drawn.by === mine) drawn.by = null }
  }, [fx, size, dpr])
  useFrame((_, dt) => fx.render(dt), 1)
  return null
}

/** Changing the size or the pixel ratio empties the canvas. That can happen after this frame's picture was drawn, and an empty
    canvas would then be shown until the next one, so it is drawn again at once. */
function Redraw() {
  const store = useStore()
  useLayoutEffect(() => {
    let { size, viewport } = store.getState(), { dpr } = viewport, busy = false
    return store.subscribe(s => {
      if (busy || !s.internal.active || (s.size.width === size.width && s.size.height === size.height && s.viewport.dpr === dpr)) return
      size = s.size; dpr = s.viewport.dpr
      if (!size.width || !size.height) return
      busy = true; try { s.gl.setRenderTarget(null); if (drawn.by) drawn.by(size, dpr); else s.gl.render(s.scene, s.camera) } finally { busy = false }
    })
  }, [store])
  return null
}

/** Near enough: the view glides to rest for several seconds, long after anybody could see it move. */
const same = (a: THREE.Matrix4, b: THREE.Matrix4) => a.elements.every((x, i) => Math.abs(x - b.elements[i]) < 2e-4)
const HOLD = 4
/** Lays the last picture over the canvas while the tier changes underneath, and fades it out once the new one has been drawn. */
function cover(canvas: HTMLCanvasElement) {
  const c = document.createElement('canvas'), at = canvas.parentElement; if (!at || !canvas.width || !canvas.height) return null // under the labels, which follow the canvas
  c.width = canvas.width; c.height = canvas.height; c.dataset.cover = ''; c.getContext('2d')!.drawImage(canvas, 0, 0)
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; canvas.after(c)
  let left = HOLD, going = false
  const go = (ms: number) => { if (going) return; going = true; c.style.transition = `opacity ${ms}ms`; c.style.opacity = '0'; setTimeout(() => c.remove(), ms + 50) }
  return { /** Once after each picture. */ drawn(moving: boolean) { if (moving) go(120); else if (--left <= 0) go(450); return going }, remove: () => c.remove() }
}

/** Measures the speed and moves the tier, only while the view rests and nobody holds it. */
function Pace() {
  const { gl, camera } = useThree(), step = useQuality(s => s.step), was = useRef(new THREE.Matrix4()), lens = useRef(new THREE.Matrix4())
  useEffect(() => {
    const measure = meter(), pace = pacer(); let held = false, over: ReturnType<typeof cover> = null
    const down = () => { held = true }, up = () => { held = false }, el = gl.domElement
    el.addEventListener('pointerdown', down); for (const k of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(k, up)
    // after the picture is finished: that is when it can be copied
    const off = addAfterEffect(t => {
      const now = t, still = same(was.current, camera.matrixWorld) && same(lens.current, camera.projectionMatrix); was.current.copy(camera.matrixWorld); lens.current.copy(camera.projectionMatrix)
      const moving = held || !still
      if (over) { if (over.drawn(moving)) over = null; measure(now, true); return }
      const by = measure(now, moving), { tier, soft } = useQuality.getState(); if (!by) return
      if (by < 0) pace.slow(now)
      if (!moves(tier, soft, by) || (by > 0 && !pace.fast(now))) return
      over = cover(el); step(by)
    })
    return () => { off(); over?.remove(); el.removeEventListener('pointerdown', down); for (const k of ['pointerup', 'pointercancel', 'blur']) window.removeEventListener(k, up) }
  }, [gl, camera, step])
  return null
}

/** Picks the quality tier from the measured frame rate and runs the matching effects. */
export function Effects() {
  const tier = useQuality(s => s.tier), forced = useQuality(s => s.forced)
  const settled = useSettled()
  detail.value = lean(tier) ? 0 : 1
  return (
    <>
      {!forced && settled && <Pace />}
      <Redraw />
      {!lean(tier) && <Composer key={tier} high={tier === 'high'} />}
    </>
  )
}
