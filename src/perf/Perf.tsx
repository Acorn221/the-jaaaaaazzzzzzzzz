import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ENGINE_AT } from '../data/layout'
import { vehicle } from '../sim/vehicle'
import { useQuality } from '../scene/fx/quality'
import { useUI } from '../store'
import { LAST, useStage } from './stage'
import { Batcher, BATCHED } from './batcher'
import { ABOVE, BEYOND } from './hidden'
import { useMoving } from './moving'
import { useEye } from './needs'

/** `?batch=0` draws every mesh by itself, for comparing pictures and frame rates. */
const off = typeof location !== 'undefined' && new URLSearchParams(location.search).get('batch') === '0'

const UP = new THREE.Vector3(0, 1, 0)

/** Groups draw calls, thins distant detail and redraws shadows only when something has moved. */
function Batches() {
  const { gl, scene, camera, raycaster } = useThree(), b = useRef<Batcher | null>(null), cam = useRef(camera), stirred = useRef(30)
  cam.current = camera
  useEffect(() => {
    const x = b.current = new Batcher(scene), was = scene.onBeforeRender, auto = gl.shadowMap.autoUpdate
    ;(window as any).__batches = x
    raycaster.layers.enable(BATCHED); gl.shadowMap.autoUpdate = false
    const auto2 = scene.matrixWorldAutoUpdate, wasAfter = scene.onAfterRender; scene.matrixWorldAutoUpdate = false
    let last = -1
    scene.onBeforeRender = (...a) => {
      was.apply(scene, a); x.after()
      // Contact shadows and reflections come before the main picture and use the last one's positions, except while
      // something is being added. World matrices are worked out once per frame rather than once per picture.
      const n = tick.current, main = a[2] === cam.current; x.camera = cam.current; const at = useStage.getState().at, busy = performance.now() < useStage.getState().until; x.loaded = at > LAST; x.gentle = at > 0 && (at <= LAST || busy)
      if (main || (n !== last && (stirred.current > 0 || at <= LAST || busy))) { scene.updateMatrixWorld(); x.sync(n !== last); last = n }
      if (main) x.serve(gl, a[2])
      if (stirred.current > 0) x.warm(gl, a[2])
      x.before(gl, a[2])
    }
    scene.onAfterRender = (...a) => { x.after(); wasAfter.apply(scene, a) }
    const stir = () => { stirred.current = 30 }, stop = [useUI.subscribe(stir), useQuality.subscribe(stir), useStage.subscribe(stir)]
    return () => { stop.forEach(f => f()); scene.onBeforeRender = was; scene.onAfterRender = wasAfter; scene.matrixWorldAutoUpdate = auto2; x.after(); gl.shadowMap.autoUpdate = auto; gl.shadowMap.needsUpdate = true; raycaster.layers.disable(BATCHED); x.dispose(); b.current = null }
  }, [gl, scene, raycaster])
  const tick = useRef(0)
  const quiet = useRef(0)
  useFrame(() => {
    tick.current++
    const due = b.current?.shadowDue() || stirred.current-- > 0; if (due) gl.shadowMap.needsUpdate = true
    quiet.current = !b.current || b.current.stirred || stirred.current > 0 ? 0 : quiet.current + 1
    const on = quiet.current < 12; if (useMoving.getState().on !== on) useMoving.setState({ on })
  }, -20)
  useEffect(() => () => useMoving.setState({ on: true }), [])
  return null
}
/** Watches for the eye going where the shut bonnet no longer hides the engine. */
function Eye() {
  const at = useRef(new THREE.Vector3())
  useFrame(({ camera }) => {
    if (useEye.getState().under) return
    // distance to the engine, whichever way the car faces
    const e = at.current.set(ENGINE_AT[0], ENGINE_AT[1], ENGINE_AT[2]).applyAxisAngle(UP, vehicle.yaw); e.x += vehicle.x; e.z += vehicle.z
    const eye = camera.position; if (eye.y < ABOVE || eye.distanceTo(e) < BEYOND) useEye.setState({ under: true })
  })
  return null
}
/** The batches keep nothing on the page once uploaded, so if the browser drops the graphics context they are made afresh. */
export function Perf() {
  const gl = useThree(s => s.gl), [life, set] = useState(0)
  useEffect(() => { const again = () => set(n => n + 1), c = gl.domElement; c.addEventListener('webglcontextrestored', again); return () => c.removeEventListener('webglcontextrestored', again) }, [gl])
  return <><Eye />{!off && <Batches key={life} />}</>
}
