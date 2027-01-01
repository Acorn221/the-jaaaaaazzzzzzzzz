/** The wiring view: every run as a line drawn over the car, solid, long-dashed or short-dashed by how well it is known, and a dot on every plug. */
import { useFrame, useThree } from '@react-three/fiber'
import { Suspense, use, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../../perf/build'
import { useUI } from '../../../store'
import { CARDS, type Level } from '../../../ui/wiring/cards'
import { pickWire, useWiring } from '../../../ui/wiring/state'
import { AXIS, LEAN, SWING } from '../../body/hinges'
import { carRoot } from '../../find/live'
import { Floor, Gate, Rear, RoofRun, Tank } from './Floor'
import type { Line } from './lines'

const COARSE = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
/** Line widths and dashes, in screen pixels. `gap` 0 is a solid line. */
const LOOK: Record<Level, { ink: string; edge: string; wide: number; dash: number; gap: number }> = {
  car: { ink: '#0b2a6f', edge: '#fff', wide: 3.6, dash: 1, gap: 0 }, related: { ink: '#0b2a6f', edge: '#fff', wide: 3, dash: 20, gap: 8 },
  // the other way round, pale with a dark edge, so that an estimate cannot be taken for a dashed line of the kind above
  guess: { ink: '#e8eef8', edge: '#33496f', wide: 2, dash: 5, gap: 6 },
}
/** Runs in the tailgate and the doors turn with them about their hinges, as in Body.tsx. */
const LIDS = ['boot', 'FR', 'FL', 'RR', 'RL'] as const, HINGE = { lids: { value: LIDS.map(() => new THREE.Matrix4()) } }, lidOf = (l: Line) => (l.lid ? LIDS.indexOf(l.lid) + 1 : 0), part = new THREE.Matrix4()
function swing() {
  LIDS.forEach((k, i) => {
    const m = HINGE.lids.value[i], s = k[1] === 'L' ? -1 : 1, h = k[0] === 'R' ? 'rear' : 'front', [x, y, z] = k === 'boot' ? AXIS.boot : AXIS[h], lean = k === 'boot' ? 0 : s * LEAN[h]
    m.makeTranslation(x, y, s * z).multiply(part.makeRotationX(-lean)).multiply(k === 'boot' ? part.makeRotationZ(SWING.boot) : part.makeRotationY(SWING[k])).multiply(part.makeRotationX(lean)).multiply(part.makeTranslation(-x, -y, -s * z))
  })
}
const TURNED = `attribute float lid; uniform mat4 lids[ 5 ]; vec3 turned( vec3 p ) { vec4 q = vec4( p, 1.0 ); return lid < 0.5 ? p : lid < 1.5 ? ( lids[ 0 ] * q ).xyz : lid < 2.5 ? ( lids[ 1 ] * q ).xyz : lid < 3.5 ? ( lids[ 2 ] * q ).xyz : lid < 4.5 ? ( lids[ 3 ] * q ).xyz : ( lids[ 4 ] * q ).xyz; }`
/** Lines well behind the point the camera turns round are faint, or the far end of the car shows through as a tangle. `x` to `y`: distance from the eye over which they fade. */
const DEEP = { deep: { value: new THREE.Vector2(90, 99) } }, FAINT = 0.1, FADE = `uniform vec2 deep; varying float away; float seen( float hot ) { return hot > 0.5 ? 1.0 : mix( 1.0, ${FAINT.toFixed(2)}, smoothstep( deep.x, deep.y, away ) ); }`
/** A ribbon that always faces the eye and keeps its width on screen, with a white edge so that it shows on dark and pale parts. */
const ribbon = (l: Level) => new THREE.ShaderMaterial({
  transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { ...DEEP, ink: { value: new THREE.Color(LOOK[l].ink) }, edge: { value: new THREE.Color(LOOK[l].edge) }, halfw: { value: LOOK[l].wide / 2 }, pixel: { value: 0.002 }, dash: { value: LOOK[l].dash }, gap: { value: LOOK[l].gap }, size: { value: new THREE.Vector2(1, 1) }, ...HINGE, show: { value: 1 }, picked: { value: -1 } },
  vertexShader: TURNED + `attribute vec3 next; attribute float side, along, run; uniform float halfw, show, picked; uniform vec2 size; varying float s, a, hot, away;
    void main() { s = side; a = along; hot = picked < -8.0 || abs( run - picked ) < 0.5 ? 1.0 : 0.0; vec4 p = projectionMatrix * modelViewMatrix * vec4( turned( position ), 1.0 ), q = projectionMatrix * modelViewMatrix * vec4( turned( next ), 1.0 );
      away = p.w; vec2 d = ( q.xy / q.w - p.xy / p.w ) * size; float n = length( d ); d = n > 1e-5 ? d / n : vec2( 1.0, 0.0 );
      p.xy += vec2( - d.y, d.x ) * side * ( halfw + 1.6 + hot ) * 2.0 / size * p.w; gl_Position = show > 0.5 && p.w > 0.0 && q.w > 0.0 ? p : vec4( 2.0, 2.0, 2.0, 1.0 ); }`,
  fragmentShader: FADE + `uniform vec3 ink, edge; uniform float halfw, dash, gap, pixel; varying float s, a, hot;
    void main() { float w = halfw + hot, d = abs( s ) * ( halfw + 1.6 + hot ); if ( gap > 0.0 && mod( a / pixel, dash + gap ) > dash ) discard;
      gl_FragColor = vec4( mix( hot > 0.5 ? vec3( 1.0, 0.1, 0.01 ) : ink, edge, smoothstep( w - 0.5, w + 0.5, d ) ), seen( hot ) );
      #include <colorspace_fragment>
    }`,
})
const dots = () => new THREE.ShaderMaterial({
  transparent: true, depthTest: false, depthWrite: false, uniforms: { ...DEEP, size: { value: 14 }, ...HINGE, show: { value: 1 }, picked: { value: -1 } },
  vertexShader: TURNED + `attribute float run, kind; uniform float size, show, picked; varying float hot, k, away; void main() { hot = picked < -8.0 || abs( run - picked ) < 0.5 ? 1.0 : 0.0; k = kind; gl_Position = show > 0.5 ? projectionMatrix * modelViewMatrix * vec4( turned( position ), 1.0 ) : vec4( 2.0, 2.0, 2.0, 1.0 ); away = gl_Position.w; gl_PointSize = size * ( 1.0 + 0.4 * hot ); }`,
  // filled for a Honda drawing of this car, half filled for a related car, hollow for an estimate
  fragmentShader: FADE + `varying float hot, k; void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float r = length( p ); if ( r > 1.0 ) discard; vec3 ink = hot > 0.5 ? vec3( 1.0, 0.1, 0.01 ) : vec3( 0.003, 0.023, 0.16 );
      float full = k < 0.5 ? 1.0 : k < 1.5 ? step( 0.0, p.y ) : 0.0; gl_FragColor = vec4( r > 0.84 ? vec3( 1.0 ) : r > 0.58 ? ink : mix( vec3( 1.0 ), ink, full ), seen( hot ) );
      #include <colorspace_fragment>
    }`,
})
/** Lights every run that is drawn */
const ALL = -9
const LEVELS: Level[] = ['car', 'related', 'guess'], curve = (p: number[]) => { const v: THREE.Vector3[] = []; for (let i = 0; i < p.length; i += 3) v.push(new THREE.Vector3(p[i], p[i + 1], p[i + 2])); return new THREE.CatmullRomCurve3(v, false, 'centripetal') }

const seen = (p: { v: THREE.Vector3; lid: number }, v: THREE.Vector3) => (v.copy(p.v), p.lid ? v.applyMatrix4(HINGE.lids.value[p.lid - 1]) : v)
function shapes(lines: Line[]) {
  const ids = [...new Set(lines.map(l => l.id))], spots: { id: string; v: THREE.Vector3; plug: boolean; lid: number }[] = []
  const geo = Object.fromEntries(LEVELS.map(level => {
    const pos: number[] = [], next: number[] = [], side: number[] = [], along: number[] = [], run: number[] = [], lid: number[] = [], index: number[] = []
    for (const l of lines) {
      if ((CARDS[l.id]?.level ?? 'guess') !== level) continue
      const c = curve(l.p), L = c.getLength(), n = Math.max(2, Math.ceil(L / 0.02)), P = c.getSpacedPoints(n), k = ids.indexOf(l.id)
      P.forEach((v, i) => {
        const q = i < n ? P[i + 1] : v.clone().multiplyScalar(2).sub(P[i - 1]), o = pos.length / 3
        for (const s of [-1, 1]) { pos.push(v.x, v.y, v.z); next.push(q.x, q.y, q.z); side.push(s); along.push(L * i / n); run.push(k); lid.push(lidOf(l)) }
        if (i < n) index.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); spots.push({ id: l.id, v, plug: false, lid: lidOf(l) })
      })
    }
    const g = new THREE.BufferGeometry(), a = (name: string, s: number, v: number[]) => g.setAttribute(name, new THREE.Float32BufferAttribute(v, s))
    a('position', 3, pos); a('next', 3, next); a('side', 1, side); a('along', 1, along); a('run', 1, run); a('lid', 1, lid); g.setIndex(index); return [level, g]
  })) as Record<Level, THREE.BufferGeometry>
  const plugs = lines.filter(l => l.at), g = new THREE.BufferGeometry(); for (const l of plugs) spots.push({ id: l.id, v: new THREE.Vector3(...l.at!), plug: true, lid: lidOf(l) })
  g.setAttribute('position', new THREE.Float32BufferAttribute(plugs.flatMap(l => l.at!), 3)); g.setAttribute('run', new THREE.Float32BufferAttribute(plugs.map(l => ids.indexOf(l.id)), 1)); g.setAttribute('kind', new THREE.Float32BufferAttribute(plugs.map(l => LEVELS.indexOf(CARDS[l.id]?.level ?? 'guess')), 1))
  g.setAttribute('lid', new THREE.Float32BufferAttribute(plugs.map(lidOf), 1)); return { ids, geo, plugs: g, spots }
}
export function Lines() {
  const every = use(built('wiringLines')) as Line[], path = useWiring(s => s.path), lines = useMemo(() => (path ? every.filter(l => path.includes(l.id)) : every), [every, path]), s = useMemo(() => shapes(lines), [lines]), whole = useUI(u => u.explode < 0.02)
  const mats = useMemo(() => Object.fromEntries(LEVELS.map(l => [l, ribbon(l)])) as Record<Level, THREE.ShaderMaterial>, []), dot = useMemo(dots, [])
  const group = useRef<THREE.Group>(null!), root = useRef<THREE.Object3D | null>(null), { gl, camera, scene } = useThree()
  useEffect(() => () => { for (const l of LEVELS) { s.geo[l].dispose(); mats[l].dispose() } s.plugs.dispose(); dot.dispose() }, [s, mats, dot])
  const eye = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size, viewport, controls }) => {
    root.current ??= carRoot(scene); if (root.current) { group.current.matrix.copy(root.current.matrixWorld); group.current.matrixWorldNeedsUpdate = true }
    // dashes keep about the same length on screen: they are measured at the point the camera turns round, in steps, so that they do not crawl while zooming
    const c = camera as THREE.PerspectiveCamera, far = c.position.distanceTo((controls as unknown as { target?: THREE.Vector3 } | null)?.target ?? eye.set(0, 0.6, 0)), px = 2 * far * Math.tan(c.fov * Math.PI / 360) / size.height, step = 2 ** Math.round(Math.log2(px))
    DEEP.deep.value.set(far + Math.max(0.6, 0.22 * far), far + Math.max(1.1, 0.42 * far))
    swing(); const w = useWiring.getState(), k = w.path ? ALL : s.ids.indexOf(w.picked ?? '')
    for (const l of LEVELS) { const u = mats[l].uniforms; u.size.value.set(size.width, size.height); u.pixel.value = step; u.picked.value = k }
    dot.uniforms.size.value = Math.min(COARSE ? 17 : 14, Math.max(7, 0.04 / px)) * viewport.dpr; dot.uniforms.picked.value = k // small from afar, or they would hide the car
  })
  useEffect(() => {
    if (!whole) return
    const el = gl.domElement, v = new THREE.Vector3(), PLUG = COARSE ? 24 : 14, RUN = COARSE ? 14 : 8; let down = [0, 0]
    const at = (e: MouseEvent) => {
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best: string | null = null, near = 1
      for (const p of s.spots) { seen(p, v).applyMatrix4(group.current.matrixWorld); const away = -v.applyMatrix4(camera.matrixWorldInverse).z; if (away > (DEEP.deep.value.x + DEEP.deep.value.y) / 2) continue; v.applyMatrix4(camera.projectionMatrix); if (v.z > 1) continue; const d = Math.hypot((v.x + 1) / 2 * r.width - x, (1 - v.y) / 2 * r.height - y) / (p.plug ? PLUG : RUN) + (p.plug ? 0 : 0.35); if (d < near) { near = d; best = p.id } }
      return best
    }
    const press = (e: PointerEvent) => { down = [e.clientX, e.clientY] }
    const move = (e: PointerEvent) => { if (e.buttons || e.pointerType === 'touch' || e.target !== el) return; el.style.cursor = at(e) ? 'pointer' : '' }
    // before the scene sees it, so that a tap on a plug does not also pick the part behind it
    const click = (e: MouseEvent) => { if (e.target !== el || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const id = at(e); if (id) { e.stopPropagation(); pickWire(id) } else if (useWiring.getState().picked) pickWire(null) }
    // for the picture scripts, like __cam: where a plug stands on the screen
    ;(window as any).__wire = (id: string) => { const p = s.spots.find(p => p.id === id && p.plug), r = el.getBoundingClientRect(); if (!p) return null; seen(p, v).applyMatrix4(group.current.matrixWorld).project(camera); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height] }
    window.addEventListener('pointerdown', press, true); window.addEventListener('pointermove', move); window.addEventListener('click', click, true)
    return () => { window.removeEventListener('pointerdown', press, true); window.removeEventListener('pointermove', move); window.removeEventListener('click', click, true); el.style.cursor = '' }
  }, [whole, s, gl, camera])
  // the floor's mirror draws the scene with a camera of its own, and these lines do not belong in it
  const only = (m: THREE.ShaderMaterial) => (_: unknown, __: unknown, c: THREE.Camera) => { const v = c === camera ? 1 : 0; if (m.uniforms.show.value !== v) { m.uniforms.show.value = v; m.uniformsNeedUpdate = true } }
  return (
    <group ref={group} matrixAutoUpdate={false} visible={whole}>
      <Suspense fallback={null}><Floor /></Suspense><Suspense fallback={null}><Rear /></Suspense><Suspense fallback={null}><Gate /></Suspense><Suspense fallback={null}><Tank /></Suspense><Suspense fallback={null}><RoofRun /></Suspense>
      {LEVELS.map((l, i) => <mesh key={l} geometry={s.geo[l]} material={mats[l]} frustumCulled={false} renderOrder={23 - i} raycast={() => {}} onBeforeRender={only(mats[l])} />)}
      <points geometry={s.plugs} material={dot} frustumCulled={false} renderOrder={24} raycast={() => {}} onBeforeRender={only(dot)} />
    </group>
  )
}
