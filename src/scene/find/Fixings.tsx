import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { FIXINGS, onGlass, ridesOn, type Fixing, type FixingKind } from '../../data/fixings'
import { PARTS } from '../../data/parts'
import { useUI } from '../../store'
import { useFound } from '../../ui/find/actions'
import { windows } from '../body/doors/windows'
import { SWING } from '../body/hinges'
import { currentId, holdsFor, TARGETS } from '../../ui/find/targets'
import { carMeshes, carRoot, seen } from './live'

/** Order used by the shader below and the legend in ui/find/Fixings.tsx. */
export const KINDS: FixingKind[] = ['clip', 'screw', 'bolt', 'nut', 'stud', 'plug']
const COARSE = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
const SIZE = COARSE ? 26 : 22

const material = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { size: { value: SIZE }, high: { value: 800 }, show: { value: 1 } },
  vertexShader: `attribute float kind, sure, hot; varying float k, s, h; uniform float size, high, show;
    void main() { k = kind; s = sure; h = hot; vec4 p = modelViewMatrix * vec4( position, 1.0 ); gl_Position = projectionMatrix * p; gl_PointSize = size * ( 1.0 + 0.35 * hot );
      // brought forward by its own half width, so that the panel it sits on does not cut it in two
      p.z += 0.012 + size * -p.z / ( high * projectionMatrix[ 1 ][ 1 ] ); vec4 q = projectionMatrix * p; gl_Position.z = q.z / q.w * gl_Position.w;
      if ( show < 0.5 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`,
  fragmentShader: `varying float k, s, h;
    float hex( vec2 p, float r ) { p = abs( p ); return max( p.x * 0.866 + p.y * 0.5, p.y ) - r; }
    float shape( vec2 p ) {
      if ( k < 0.5 ) return max( abs( p.x ) * 0.87 - p.y * 0.5, p.y ) - 0.42;             // clip: triangle
      if ( k < 1.5 ) return length( p ) - 0.68;                                            // screw: round with a cross
      if ( k < 3.5 ) return hex( p, 0.66 );                                                // bolt: hexagon; nut: hexagon with a hole
      if ( k < 4.5 ) return ( abs( p.x ) + abs( p.y ) ) * 0.72 - 0.56;                     // stud: diamond
      return max( abs( p.x ), abs( p.y ) ) - 0.6;                                          // plug: square
    }
    void main() {
      vec2 p = gl_PointCoord * 2.0 - 1.0; if ( k < 0.5 ) p.y = p.y - 0.1; float d = shape( p ), w = 0.09;
      if ( d > 0.24 ) discard;
      vec3 ink = h > 0.5 ? vec3( 0.75, 0.13, 0.0 ) : vec3( 0.03, 0.11, 0.36 ), paper = vec3( 1.0 );
      float mark = k > 0.5 && k < 1.5 ? min( abs( p.x ), abs( p.y ) ) - 0.1 : k > 2.5 && k < 3.5 ? length( p ) - 0.3 : 1.0;
      if ( mark < 1.0 && max( abs( p.x ), abs( p.y ) ) > 0.42 && k < 1.5 ) mark = 1.0;
      vec3 fill = s > 0.5 ? mix( paper, ink, smoothstep( -w, w, mark ) ) : mix( ink, paper, smoothstep( -w, w, mark ) );
      float edge = smoothstep( -0.22, -0.13, d );
      // guesses are hollow with a broken outline
      float dash = s > 0.5 ? 1.0 : step( 0.0, sin( atan( p.y, p.x ) * 9.0 ) + 0.55 );
      vec3 c = mix( fill, mix( paper, ink, dash ), edge ); c = mix( c, paper, smoothstep( 0.0, 0.08, d ) );
      gl_FragColor = vec4( c, 1.0 - smoothstep( 0.16, 0.24, d ) );
      #include <colorspace_fragment>
    }`,
})

/** Clips, screws, bolts and nuts as marks that keep their size on screen. */
export function Fixings() {
  const only = useFound(s => s.only), on = useUI(u => (u.fixings || !!only) && u.mode === 'workshop' && u.explode < 0.02), part = useUI(currentId), hidden = useUI(u => u.hidden)
  const { gl, camera, scene } = useThree(), [shown, setShown] = useState(''), tick = useRef(0)
  // marks for what is not drawn, such as the body in the engine view, would hang in the air
  useFrame(() => {
    if (!on || part || only || tick.current++ % 20) return
    const root = carRoot(scene), ids = new Set<string>(); if (!root) return
    const walk = (o: THREE.Object3D) => { if (!o.visible) return; if (o.userData.part) ids.add(o.userData.part); for (const c of o.children) walk(c) }
    walk(root); const s = [...ids].sort().join(); if (s !== shown) setShown(s)
  })
  const list = useMemo(() => {
    if (!on) return []
    if (only) return FIXINGS.filter(f => only.includes(f.id))
    const ids = new Set(shown.split(',')), own = (f: Fixing) => TARGETS.get(f.holds)?.part ?? f.holds
    return FIXINGS.filter(f => (part ? [f.holds, ...(f.also ?? [])].some(h => holdsFor(h, TARGETS.get(part)!)) : !hidden.includes(own(f)) && !hidden.includes(f.holds) && ids.has(own(f) in PARTS ? own(f) : 'body')))
  }, [on, part, hidden, shown, only])
  const mat = useMemo(material, []), pts = useRef<THREE.Points>(null!)
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), a = (n: string, s: number, v: number[]) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, s))
    a('position', 3, list.flatMap(f => f.at)); a('kind', 1, list.map(f => KINDS.indexOf(f.kind))); a('sure', 1, list.map(f => (f.evidence.level === 'estimated' ? 0 : 1))); a('hot', 1, list.map(() => 0)); return g
  }, [list])
  useEffect(() => () => geo.dispose(), [geo])
  // marks on a door swing with it
  const riders = useMemo(() => list.flatMap((f, i) => { const p = ridesOn(f); return p ? [[i, f, p] as const] : [] }), [list]), swung = useRef('')
  useFrame(() => {
    if (!riders.length || !pts.current) return
    const key = geo.uuid + riders.map(r => SWING[r[2]].toFixed(4) + (onGlass(r[1]) ? windows.now[r[2] as 'FR'].toFixed(4) : '')).join(); if (key === swung.current) return
    const root = carRoot(scene), to = new Map<string, THREE.Matrix4>(), glass = new Map<string, THREE.Object3D>(); if (!root) return
    const back = pts.current.matrixWorld.clone().invert(), a = geo.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3()
    root.traverse(o => { const inner = o.userData.panel && o.children[0]?.children[0]; if (inner && riders.some(r => r[2] === o.userData.panel)) { inner.updateWorldMatrix(true, false); to.set(o.userData.panel, back.clone().multiply(inner.matrixWorld)); const c = inner.getObjectByName('door-carrier'); if (c) glass.set(o.userData.panel, c) } })
    for (const [i, f, p] of riders) { v.set(...f.at); const m = to.get(p), c = onGlass(f) && glass.get(p); if (c) { const s = Math.sign(f.at[2]); v.set(c.position.x + (/-1-/.test(f.id) ? -0.035 : 0.035), c.position.y, s * (c.position.z - 0.006)) } if (m) v.applyMatrix4(m); a.setXYZ(i, v.x, v.y, v.z) }
    a.needsUpdate = true; swung.current = key
  })
  useEffect(() => { mat.depthTest = !part && !only; mat.needsUpdate = true; useFound.setState({ marks: list }) }, [mat, part, only, list])
  useFrame(({ viewport, size }) => {
    mat.uniforms.size.value = SIZE * viewport.dpr; mat.uniforms.high.value = size.height * viewport.dpr
    const f = useFound.getState(), h = f.hover ?? f.pinned, a = geo.attributes.hot as THREE.BufferAttribute; let changed = false
    list.forEach((x, i) => { const v = x === h ? 1 : 0; if (a.array[i] !== v) { a.array[i] = v; changed = true } }); if (changed) a.needsUpdate = true
  })
  useEffect(() => {
    if (!list.length) return
    const el = gl.domElement, v = new THREE.Vector3(), eye = new THREE.Vector3(), rc = new THREE.Raycaster(), REACH = COARSE ? 26 : 15
    const clear = new Map<string, boolean>(), place = (f: Fixing) => v.fromBufferAttribute(geo.attributes.position as THREE.BufferAttribute, list.indexOf(f)); let cam = ''
    const inSight = (f: Fixing) => {
      const key = camera.position.toArray().map(x => x.toFixed(2)).join() + swung.current; if (key !== cam) { cam = key; clear.clear() }
      let ok = clear.get(f.id); if (ok !== undefined) return ok
      const root = carRoot(scene); place(f).applyMatrix4(pts.current.matrixWorld); eye.copy(camera.position); const d = v.distanceTo(eye); rc.set(eye, v.sub(eye).normalize()); rc.far = d - 0.02
      ok = !root || !carMeshes(root).some(m => { if (!seen(m) || (m.material as THREE.Material).transparent) return false; const h: THREE.Intersection[] = []; m.raycast(rc, h); return h.length > 0 }); clear.set(f.id, ok); return ok
    }
    const at = (e: MouseEvent) => {
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, near: [number, Fixing][] = []
      for (const f of list) { place(f).applyMatrix4(pts.current.matrixWorld).project(camera); if (v.z > 1) continue; const d = Math.hypot((v.x + 1) / 2 * r.width - x, (1 - v.y) / 2 * r.height - y); if (d < REACH) near.push([d, f]) }
      near.sort((a, b) => a[0] - b[0]); for (const [, f] of near.slice(0, 4)) if (part || only || inSight(f)) return f
      return null
    }
    let down = [0, 0]
    const move = (e: PointerEvent) => { if (e.buttons || e.pointerType === 'touch' || e.target !== el) return; const h = at(e); if (h !== useFound.getState().hover) { useFound.setState({ hover: h }); el.style.cursor = h ? 'pointer' : '' } }
    const press = (e: PointerEvent) => { down = [e.clientX, e.clientY] }
    // before the scene sees it, so that tapping a mark does not also pick the part behind it
    const click = (e: MouseEvent) => { if (e.target !== el || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const h = at(e); if (h) { e.stopPropagation(); useFound.setState({ pinned: h }) } else if (useFound.getState().pinned) useFound.setState({ pinned: null }) }
    window.addEventListener('pointermove', move); window.addEventListener('pointerdown', press, true); window.addEventListener('click', click, true)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', press, true); window.removeEventListener('click', click, true); el.style.cursor = ''; useFound.setState({ hover: null }) }
  }, [list, geo, gl, camera, scene, part, only])
  // the floor's mirror draws the scene with a camera of its own, and marks do not belong in it
  const mirror = (_: unknown, __: unknown, c: THREE.Camera) => { const v = c === camera ? 1 : 0; if (mat.uniforms.show.value !== v) { mat.uniforms.show.value = v; mat.uniformsNeedUpdate = true } }
  return list.length ? <points onBeforeRender={mirror} ref={pts} geometry={geo} material={mat} frustumCulled={false} renderOrder={20} raycast={() => {}} /> : null
}
