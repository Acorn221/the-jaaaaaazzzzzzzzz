import { useFrame } from '@react-three/fiber'
import { use } from 'react'
import * as THREE from 'three'
import { FIELDS, flange, toGeometry, type Panels } from '../../../geo/body'
import { input, vehicle } from '../../../sim/vehicle'
import { useUI } from '../../../store'
import { M } from '../../mats'
import { built } from '../../../perf/build'
import { BARREL, bowl, gasket, headlamp, reflector, ribbed, spin, sweep, taillamp } from './geo'
import { BOWL, lerp, SLOPE, ss, type buildLampMaps, type Pixels } from './maps'
import { mounts } from './mounts'
import { Ruby } from './ruby'
import { flashing } from '../../../sim/blink'
import { sideOn } from './side'

const D = THREE.DoubleSide
const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ side: D, ...p })
/** Vacuum-metallised plastic, the smoked bezel, and the light sources. Left and right indicators are separate. */
const L = {
  mirror: std({ color: '#f1f4f7', metalness: 1, roughness: 0.05, emissive: '#ffffff', emissiveIntensity: 0, envMapIntensity: 1.9 }),
  satin: std({ color: '#c3cfdb', metalness: 1, roughness: 0.17, envMapIntensity: 1.35 }),
  chamber: std({ color: '#aebdca', metalness: 1, roughness: 0.3, envMapIntensity: 0.8, vertexColors: true }),
  flutes: std({ color: '#f4f7fa', metalness: 1, roughness: 0.12, envMapIntensity: 1.7 }),
  rubber: std({ color: '#050607', roughness: 1, envMapIntensity: 0.1 }),
  clear: new THREE.MeshPhysicalMaterial({ color: '#eef4f8', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.32, envMapIntensity: 1.8, depthWrite: false }),
  bezel: std({ color: '#7f858a', metalness: 0.85, roughness: 0.36 }),
  smoke: std({ color: '#15181b', metalness: 0.2, roughness: 0.3, envMapIntensity: 0.55 }),
  box: std({ color: '#1b1d20', roughness: 0.7 }),
  /** Side of the lens over its black housing, and the clear rim that stands in the housing's channel (PHOTO r54, m_10). */
  side: std({ color: '#0e1012', roughness: 0.12, metalness: 0.1 }), rim: std({ color: '#9ba4a8', roughness: 0.25, metalness: 0.2 }), frame: std({ color: '#26282b', roughness: 0.62 }),
  /** The headlamp's housing, seen from the engine bay only: its inside would show through the panels where they lie close to it. */
  shell: std({ side: THREE.BackSide, color: '#1b1d20', roughness: 0.7 }),
  tip: std({ color: '#7f8589', metalness: 0.6, roughness: 0.3 }),
  hole: std({ color: '#34373a', metalness: 0.4, roughness: 0.4 }),
  edge: std({ color: '#5d6266', metalness: 0.2, roughness: 0.25 }),
  tube: std({ color: '#d5dce2', metalness: 0.85, roughness: 0.36 }),
  bulb: std({ color: '#b4b8ba', metalness: 0.3, roughness: 0.2, emissive: '#fff0cf', emissiveIntensity: 0 }),
  side5w: std({ color: '#dfe3e6', metalness: 0.2, roughness: 0.12, emissive: '#ffe9bd', emissiveIntensity: 0 }),
  band: std({ color: '#dddcda', metalness: 0.95, roughness: 0.25, envMapIntensity: 1.25 }),
  bowl: std({ color: '#f3f3f1', metalness: 0.6, roughness: 0.2, emissive: '#ffffff', emissiveIntensity: 0, envMapIntensity: 1.2 }),
  lip: std({ color: '#b9b5b0', metalness: 0.5, roughness: 0.3, envMapIntensity: 0.9 }),
  smoked: new THREE.MeshPhysicalMaterial({ color: '#2e2926', roughness: 0.05, transparent: true, opacity: 0.13, ior: 1.8, envMapIntensity: 5, depthWrite: false }), // the reflection is thinned out with the rest, hence the 5
  reverse: std({ color: '#a7a9aa', roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0 }),
}
/** Left and right: only the driver's side has a rear fog lamp. */
const ruby = [0, 1].map(() => new Ruby())
const lens = M.lens.clone(); lens.envMapIntensity = 0.5; lens.specularIntensity = 0.2; lens.roughness = 0.05
const amber = [0, 1].map(() => std({ color: '#8f4a22', roughness: 0.28, emissive: '#ff6a00', emissiveIntensity: 0 }))
/** The indicator's bulb is only faintly seen behind its small lens (PHOTO). */
const amberFront = amber.map(m => Object.assign(m.clone(), { transparent: true, opacity: 0.4 }))
const amberGlow = [0, 1].map(() => std({ color: '#f1f4f7', metalness: 1, roughness: 0.12, emissive: '#ff6a00', emissiveIntensity: 0, envMapIntensity: 1.4 }))

/** The two faceted bowls carry their own normals, so they need copies of the finishes. */
const mainMirror = L.mirror.clone(), turnGlow = amberGlow.map(m => m.clone())
mainMirror.emissive.set('#fff1d0')
for (const m of amberGlow) { m.metalness = L.bowl.metalness; m.roughness = L.bowl.roughness; m.envMapIntensity = L.bowl.envMapIntensity }
for (const m of [mainMirror, ...turnGlow]) m.normalMapType = THREE.ObjectSpaceNormalMap
// fx/surface.ts dims whatever lies inside the cabin, and its limits take in the rear lamps: like the paint, they are outside
for (const m of [...Object.values(L), ...ruby, ...amber, ...amberFront, ...amberGlow]) m.defines = { ...m.defines, FX_SKIN: '' }

// from the engine bay these are plain black plastic: only their front is metallised
for (const m of [mainMirror, L.chamber]) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'if (!gl_FrontFacing) outgoingLight *= 0.02;\n#include <opaque_fragment>') }; m.customProgramCacheKey = () => 'lampFront' }

/** Sidelight: W5W, a glass bulb with no cap, in front of its holder (wiring/bodyShapes.ts), high in the outer chamber. Right lamp, mirrored for the left. From photos of the lamp's back, good to about 3 cm. It lights the chamber round it. */
const SIDE: [number, number, number] = [1.546, 0.815, 0.622], sideGlow = { value: 0 }
{ const own = L.chamber.onBeforeCompile
  L.chamber.onBeforeCompile = (s, r) => {
    s.uniforms.sideGlow = sideGlow; s.vertexShader = 'varying vec3 inLamp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ninLamp = position;')
    s.fragmentShader = 'uniform float sideGlow; varying vec3 inLamp;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ float d = distance( inLamp, vec3( ${SIDE.join(', ')} ) ); outgoingLight += vec3( 1.0, 0.86, 0.62 ) * sideGlow * smoothstep( 0.737, 0.747, inLamp.y ) * ( 0.16 + 1.3 * exp( - d * d * 900.0 ) ); }\n#include <opaque_fragment>`); own.call(L.chamber, s, r)
  }
  L.chamber.customProgramCacheKey = () => 'lampChamber' }

const env = new THREE.SphereGeometry(1, 12, 8), SIDES = [-1, 1]

/** Normals of a bowl that opens along x, from its slopes. Half floats, because eight bits show as bands in a mirror. */
function normals(d: Int16Array) {
  const o = new Uint16Array(d.length * 2), H = THREE.DataUtils.toHalfFloat, one = H(1)
  for (let k = 0; k < d.length; k += 2) { const y = d[k] / SLOPE, z = d[k + 1] / SLOPE, l = 0.5 / Math.sqrt(1 + y * y + z * z); o[k * 2] = H(l + 0.5); o[k * 2 + 1] = H(y * l + 0.5); o[k * 2 + 2] = H(z * l + 0.5); o[k * 2 + 3] = one }
  return o
}
function texture({ d, w, h }: Pixels) {
  const t = d instanceof Int16Array ? new THREE.DataTexture(normals(d), w, h, THREE.RGBAFormat, THREE.HalfFloatType) : new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.UnsignedByteType)
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true
  return t
}
/** Puts the patterns on the materials, once, before they are first drawn. */
function dress(p: ReturnType<typeof buildLampMaps>) {
  if (mainMirror.map) return
  const all = <K extends string>(o: Record<K, Pixels>) => Object.fromEntries(Object.entries<Pixels>(o).map(([k, v]) => [k, texture(v)])) as Record<K, THREE.DataTexture>
  const turn = all(p.turn), cup = all(p.cup), tail = all(p.tail)
  Object.assign(mainMirror, all(p.main)); for (const m of turnGlow) Object.assign(m, turn); for (const m of [L.bowl, ...amberGlow]) Object.assign(m, cup)
  for (const m of ruby) m.dress(tail.facets, tail.parts)
  Object.assign(L.chamber, all(p.chamber));
}

/** Shapes, for perf/pageBuilders.ts */
export function lampShapes({ headL, headR, tailL, tailR }: Pick<Panels, 'headL' | 'headR' | 'tailL' | 'tailR'>) {
    const head = [headL, headR], tail = [tailL, tailR]
    const H = headlamp(head[1]), T = taillamp(tail[1]), h = H.main, t = H.turn, c = T.cups[0], ref = reflector(H.edge, BOWL.main.F, h.depth, h.R)
    const at = (q: { x: number; y: number; z: number; yaw: number; pitch?: number }, extra = 0) => ({ position: [q.x, q.y, q.z] as const, rotation: [0, extra - q.yaw, q.pitch ?? 0, 'YZX'] as const })
    const pose = { main: [h.x, h.y, h.z] as const, turn: at(t), cups: T.cups.map(q => ({ position: [q.x, q.y, q.z] as const, rotation: [0, Math.PI + q.yaw, 0] as const })) }
    const tF = BOWL.turn.F
    return {
      mount: mounts(),
      H: { box: H.box, dark: H.dark, bright: H.bright }, T: { box: T.box, red: T.red, well: T.well, frame: T.frame, clear: T.clear }, pose,
      lens: toGeometry(flange(head[1], 0.003)), // 3 mm polycarbonate, EST
      // the body's gap is 3 mm wider under the bonnet than elsewhere, so there the lamp has a lip that makes the dark line even
      lip: gasket(head[1], (x, y, z) => FIELDS.bonnet(x, y, z) < 0 ? 0.0042 : lerp(0.0012, 0.0024, ss(0.58, 0.66, Math.abs(z))), 0.0008, 0.0014),
      seal: gasket(head[1], (x, y, z) => FIELDS.bonnet(x, y, z) < 0 ? 0.0055 : 0.0019, 0.0022, 0),
      mirror: ref.mirror, wall: ref.wall,
      // a slim bright rim, and the barrel behind it, which runs back level and flares into the chamber
      collar: sweep(H.edge, [[-0.0008, -0.0016], [0.0012, -0.0012], [0.0018, 0], [0.0008, 0.0012], [-0.003, 0.0016]]), barrel: sweep(H.edge, [[-0.003, 0.0016], [-0.014, 0.0018], [-0.026, 0.004], [-BARREL, 0.009], [-BARREL - 0.003, 0.0086]], 144, H.room, H.depth),
      // the indicator's barrel: a ribbed clear tube tapering back from the lamp, over a bright core
      tubeOut: ribbed([t.x - 0.02, t.y - 0.002, t.z], [H.end.x, H.end.y, H.end.z], [[0, t.R * 0.78], [0.12, t.R * 0.7], [0.45, t.R * 0.56], [0.8, t.R * 0.46], [0.97, t.R * 0.42], [1, t.R * 0.3], [1, 0.001]], 12, 0.0011, 96),
      tubeIn: ribbed([t.x - 0.02, t.y - 0.002, t.z], [H.end.x, H.end.y, H.end.z], [[0, t.R * 0.6], [0.45, t.R * 0.4], [0.95, t.R * 0.3], [0.96, 0.001]], 8, 0.0012, 64),
      // H4 bulb in its socket at the back of the mirror (EST size, standard H4 is 17 mm across)
      cap: spin([[-0.047, 0], [-0.047, 0.0045], [-0.05, 0.0072], [-0.056, 0.0076]], 20), socket: spin([[-0.0955, 0.0115], [-0.0935, 0.0122], [-0.0935, 0.0148], [-0.095, 0.0165]], 24), back: spin([[-0.0945, 0], [-0.0945, 0.0135]], 24),
      turn: H.st.geo(bowl(t.R * 0.94, tF, 0.0001, 48, 6)), pod: H.st.geo(spin([[0.001, t.R * 0.93], [0.002, t.R * 0.95], [0.002, t.R], [-0.003, t.R * 1.01], [-0.022, t.R * 0.97], [-0.025, t.R * 0.84]], 48)),
      hole: spin([[-0.0139, 0], [-0.0139, 0.0125], [-0.0118, 0.012]], 16),
      cup: bowl(c.R * BOWL.cup.r, c.R * BOWL.cup.F, 0.0105, 48, 6), tube: spin([[-0.003, c.R * 0.845], [0.0006, c.R * 0.865], [0.002, c.R * 0.9], [0.002, c.R * 0.955], [0.0004, c.R * 0.99], [-0.003, c.R], [-0.04, c.R]], 56),
    }
}

export function Lamps({ xray }: { xray?: THREE.Material }) {
  dress(use(built('lampMaps')))
  const g = use(built('lamps'))
  useFrame(({ clock }) => {
    const u = useUI.getState(), on = u.lights, side = sideOn(u), t = clock.elapsedTime, brake = input.brake > 0.02, back = vehicle.target < 0
    L.bulb.emissiveIntensity = on ? 9 : 0; mainMirror.emissiveIntensity = on ? 2.6 : 0; L.side5w.emissiveIntensity = side ? 8 : 0; sideGlow.value = side ? 1 : 0
    ruby.forEach((m, i) => m.glow.value.set(brake ? 3.4 : side ? 1.05 : 0, i && on && u.fog ? 3 : 0)); L.reverse.emissiveIntensity = back ? 7 : 0; L.bowl.emissiveIntensity = back ? 0.7 : 0
    SIDES.forEach((s, i) => {
      const lit = flashing(u, s, t); for (const m of [amber[i], amberFront[i]]) m.emissiveIntensity = lit ? 3 : 0; amberFront[i].visible = lit || !!xray // PHOTO: unlit, the bulb itself does not show, only its colour in the ribs
      for (const m of [amberGlow[i], turnGlow[i]]) { m.emissiveIntensity = lit ? 0.8 : 0; m.color.set(lit ? '#ff9a2a' : '#f1f4f7') }
    })
    // shared materials used by other parts of the car
    M.bulb.emissiveIntensity = on ? 7 : 0; M.redLens.emissiveIntensity = brake ? 1.9 : side ? 0.55 : 0.05
    M.amber.emissiveIntensity = flashing(u, -1, t) || flashing(u, 1, t) ? 3 : 0
  })
  const m = (a: THREE.Material) => xray ?? a, { H, T, pose } = g
  return (
    <>
      {SIDES.map((s, i) => (
        <group key={s} scale={[1, 1, s]}>
          <mesh geometry={H.box} material={m(L.shell)} /><mesh geometry={H.dark} material={m(L.bezel)} /><mesh geometry={H.bright} material={m(L.chamber)} />
          <mesh geometry={g.mount.lensSide} material={m(L.side)} /><mesh geometry={g.mount.lensRim} material={m(L.rim)} /><mesh name="lamp-frame" geometry={g.mount.frame} material={m(L.frame)} /><mesh name="lamp-motor" geometry={g.mount.motor} material={m(L.box)} /><mesh name="lamp-adjuster" geometry={g.mount.gear} material={m(L.rim)} /><mesh name="lamp-beam" geometry={g.mount.beam} material={m(M.steelDark)} /><mesh name="lamp-bolts" geometry={g.mount.bolts} material={m(M.steel)} />
          <group position={pose.main}>
            <mesh geometry={g.mirror} material={m(mainMirror)} /><mesh geometry={g.wall} material={m(L.flutes)} /><mesh geometry={g.collar} material={m(L.satin)} /><mesh geometry={g.barrel} material={m(L.satin)} />
            <mesh geometry={g.cap} material={m(L.tip)} /><mesh geometry={env} scale={[0.023, 0.0074, 0.0074]} position={[-0.071, 0, 0]} material={L.bulb} /><mesh geometry={g.socket} material={m(L.satin)} /><mesh geometry={g.back} material={m(L.hole)} />
          </group>
          <mesh geometry={g.tubeIn} material={m(L.tube)} />{!xray && <><mesh geometry={g.tubeOut} material={L.clear} renderOrder={2} /><mesh geometry={g.seal} material={L.rubber} /><mesh geometry={g.lip} material={L.edge} /></>}
          <mesh name="lamp-side" geometry={env} scale={[0.0105, 0.005, 0.005]} position={SIDE} material={m(L.side5w)} />
          <group {...pose.turn}>
            <mesh geometry={g.turn} material={m(turnGlow[i])} /><mesh geometry={g.pod} material={m(L.satin)} />
            <mesh geometry={env} scale={[0.011, 0.0055, 0.0055]} position={[-0.012, 0, 0]} material={amberFront[i]} />
          </group>
          {!xray && <mesh geometry={g.lens} material={lens} renderOrder={4} />}
          <mesh geometry={T.box} material={m(L.box)} /><mesh geometry={T.red} material={m(ruby[i])} /><mesh geometry={T.well} material={m(L.band)} /><mesh geometry={T.frame} material={m(L.lip)} />
          {pose.cups.map((p, j) => (
            <group key={j} {...p}>
              <mesh geometry={g.cup} material={m(j ? amberGlow[i] : L.bowl)} /><mesh geometry={g.tube} material={m(L.band)} /><mesh geometry={g.hole} material={m(L.box)} />
              <mesh geometry={env} scale={[0.011, 0.0065, 0.0065]} position={[-0.0075, 0, 0]} material={j ? amber[i] : L.reverse} />
            </group>
          ))}
          {!xray && <mesh geometry={T.clear} material={L.smoked} renderOrder={3} />}
        </group>
      ))}
    </>
  )
}
