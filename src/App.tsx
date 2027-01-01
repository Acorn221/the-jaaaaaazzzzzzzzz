import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { lazy, useRef, useState } from 'react'
import * as THREE from 'three'
import { ENGINE_AT } from './data/layout'
import { Body } from './scene/Body'
import { clickCar, looseHits } from './scene/find/pick'
import { CameraRig } from './scene/CameraRig'
import { Chassis } from './scene/Chassis'
import { Guard } from './scene/Guard'
import { World } from './scene/World'
import { Effects } from './scene/fx/Effects'
import { useSharp } from './scene/fx/quality'
import './perf/join'
import { Perf } from './perf/Perf'
import { SliceScene } from './scene/slice/Entry'
import type { BuilderName } from './perf/build'
import { Stage } from './perf/stage'
import { Beams } from './scene/body/lamps/Beams'
import { input, vehicle } from './sim/vehicle'
import { useSound } from './sim/audio'
import { useUI } from './store'
import { LostGraphics } from './ui/Trouble'
import { useControls } from './ui/useControls'

// fetched and built after the outside of the car is on screen
const Interior = lazy(() => import('./scene/Interior').then(m => ({ default: m.Interior })))
const Engine = lazy(() => import('./scene/Engine').then(m => ({ default: m.Engine })))
const Frame = lazy(() => import('./scene/frame/Frame').then(m => ({ default: m.Frame })))
import { FrameInCar } from './scene/frame/InCar'
const Gearbox = lazy(() => import('./scene/Gearbox').then(m => ({ default: m.Gearbox })))

/** Runs the physics once per frame, before anything reads it. */
function Simulation() {
  useFrame((_, dt) => {
    const u = useUI.getState(), d = Math.min(dt, 0.05)
    vehicle.workshop = u.mode === 'workshop'; vehicle.auto = u.auto
    vehicle.step(d, input)
    vehicle.visual(d, vehicle.workshop ? (u.hand ? 0 : u.slow) : 1)
  }, -10)
  return null
}
/** Shapes that have to be there before the car is shown: what a passer-by sees. Keep this list short; perf/bake/budget.test.ts watches its size. */
const OUTSIDE: BuilderName[] = ['panels', 'body', 'doors', 'grille', 'lampMaps', 'lamps', 'front', 'bootParts', 'handles', 'filler', 'wipers', 'doorMirror', 'wheel', 'corners']
export function Car() {
  // the powertrain close-ups need a clear view, unless the body is on show around them
  const bare = useUI(s => s.body === 'off' && (s.view === 'engine' || s.view === 'valves' || s.view === 'gearbox'))
  const frame = useUI(s => s.body === 'frame')
  const car = useRef<THREE.Group>(null!), sprung = useRef<THREE.Group>(null!)
  useFrame(() => {
    car.current.position.set(vehicle.x, 0, vehicle.z); car.current.rotation.y = vehicle.yaw
    sprung.current.position.y = vehicle.heave; sprung.current.rotation.set(vehicle.roll, 0, vehicle.pitch)
  }, -9)
  return (
    <group ref={car} onClick={clickCar} raycast={looseHits}>
      <group visible={!bare}><Stage step={0} quiet shapes={OUTSIDE}><Guard name="Chassis"><Chassis /></Guard></Stage></group>
      <group ref={sprung}>
        <Beams />
        <Stage step={0} shapes={OUTSIDE}><Guard name="Body"><Body /></Guard></Stage><group visible={frame}><Stage step={Infinity} need={frame} shapes={['frame']}><Guard name="Frame"><Frame /></Guard></Stage></group><Guard name="FrameInCar"><FrameInCar /></Guard><group visible={!bare}><Stage step={2} shapes={['carpets', 'cargoCover', 'controls', 'stack', 'cluster', 'screenPillar', 'shell', 'console', 'boot', 'dash', 'glovebox', 'dashPanel', 'srsSensors', 'seats', 'roof', 'bootWell', 'missingSmall']}><Guard name="Interior"><Interior /></Guard></Stage></group>
        <group position={ENGINE_AT}><Stage step={3} shapes={['castings', 'bolton', 'ancillaries', 'engineLoom']}><Guard name="Engine"><Engine /></Guard></Stage><Stage step={4} shapes={['casing', 'driveshafts']}><Guard name="Gearbox"><Gearbox /></Guard></Stage></group>
      </group>
    </group>
  )
}
function Dev() {
  const { camera, controls } = useThree()
  ;(window as any).__cam = (x: number, y: number, z: number, a: number, b: number, c: number) => { (window as any).__freecam = true; camera.position.set(x, y, z); (controls as any)?.target.set(a, b, c); (controls as any)?.update() }
  ;(window as any).__camera = camera
  return null
}
/** The 3D part of the page. The panels are drawn by main.tsx, which is there first. */
export default function App() {
  useControls(); useSound()
  const dpr = useSharp(), [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null), [back, setBack] = useState(0)
  return (
    <>
      <Canvas shadows="percentage" dpr={dpr} gl={{ toneMapping: THREE.NeutralToneMapping }} camera={{ position: [3.9, 1.5, 2.9], fov: 32, near: 0.03, far: 400 }} onCreated={({ gl }) => { setCanvas(gl.domElement); gl.localClippingEnabled = true; gl.debug.checkShaderErrors = import.meta.env.DEV }} onPointerMissed={() => useUI.getState().set({ selected: null })}>
        <Simulation /><World key={back} /><Car /><CameraRig /><Effects /><SliceScene /><Perf /><Dev />
      </Canvas>
      <LostGraphics canvas={canvas} onBack={() => setBack(n => n + 1)} />
    </>
  )
}
