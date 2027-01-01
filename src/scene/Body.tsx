import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { type buildPanels, cut, FIELDS, flange, join, offset, toGeometry, type Mesh, type PanelName } from '../geo/body'
import { input, vehicle } from '../sim/vehicle'
import { useUI, type Opening } from '../store'
import { built } from '../perf/build'
import { panels } from '../perf/panels'
import { Mirror } from './body/mirrors/Mirror'
import { covers } from './interior/roof/shape'
import { Lamps } from './body/lamps'
import { M } from './mats'
import { Part } from './Part'
import { bonnetHinge, BonnetStay, BonnetUnder } from './body/Bonnet'
import { BootFittings, BootMarks, LoadLip, Struts } from './body/Boot'
import { DoorFittings, DoorSeals, Handle } from './body/Doors'
import { DoorGlass, DoorInside, WindowFrame } from './body/doors/Door'
import { frames, screenLine, shutLines } from './body/doors/frames'
import { buildGlass } from './body/doors/geo'
import { ink, printed } from './body/frit'
import { Front, Roof } from './body/Front'
import { AXIS, LEAN, OPEN, SWING } from './body/hinges'
import { FuelFlap } from './body/Filler'
import { B } from './body/mats'
import { unpressed } from './body/geom'
import { Wipers } from './body/Wipers'

/** Inside the fuel flap's hole, or within `w` of it. */
const nearFlap = (w: number) => (x: number, y: number, z: number) => FIELDS.flap(x, y, z) - w
const xray = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color('#3d6fc4') } },
  vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'uniform vec3 c;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),v));gl_FragColor=vec4(c,.045+.6*pow(f,2.6));\n#include <colorspace_fragment>\n}',
})

interface Gap { g: THREE.BufferGeometry; /** side; the left is a mirror image */ s: number; near: Opening[] }
function DoorGaps({ g }: { g: Gap[] }) {
  const ref = useRef<THREE.Group>(null!)
  useFrame(() => { ref.current.children.forEach((m, i) => { m.visible = !g[i].near.some(k => Math.abs(SWING[k]) > 0.004) }) })
  return <group ref={ref}>{g.map((q, i) => <mesh key={i} name="door-gap" userData={{ solo: true }} scale={[1, 1, q.s]} geometry={q.g} material={B.gap} />)}</group>
}

/** Every shape of the outside that comes from the panels. Made by src/perf/pageBuilders.ts. */
export async function buildBody() {
  const ready = await panels()
  {
    // where the bonnet's gap runs into the windscreen cover's, the wing ends in a round tongue: zero on its edge
    const byCowl = (x: number, y: number, z: number) => { const a = FIELDS.windscreen(x, y, z), b = FIELDS.bonnet(x, y, z), k = 0.007, h = Math.max(k - Math.abs(a - b), 0); return Math.min(a, b) - (h * h) / (4 * k) - 0.0008 }
    // the lamps are cut out of the wing so close to the bonnet that a hair of painted metal is left between the two gaps: drop it
    const p = { ...ready, shell: cut(cut(ready.shell, (x, y, z) => Math.max(FIELDS.head(x, y, z), FIELDS.bonnet(x, y, z)) - 0.005).outside, byCowl).outside /* nor the hair between bonnet and windscreen cover */ } // the shared panels are never changed in place
    const G = {} as Record<keyof ReturnType<typeof buildPanels>, THREE.BufferGeometry>, edge = {} as Partial<Record<PanelName, THREE.BufferGeometry>>
    for (const k of Object.keys(p) as PanelName[]) G[k] = toGeometry(p[k])
    // no shadow strips across the tailgate opening, where the bumper seam would otherwise run on
    // nor across the lamps, whose housings close their own openings
    // nor under the clear windscreen, where a shut line runs on past the pillar and showed from the seats as a loose black blade
    // the strips that darken the doors' shut lines lie in the doors' way, so each is hidden while a door beside it is open
    const cleared = cut(p.seals, (x, y, z) => Math.min(FIELDS.tailgate(x, y, z) + 0.014, FIELDS.head(x, y, z) - 0.012, FIELDS.tail(x, y, z) - 0.012, FIELDS.windscreen(x, y, z) + 0.014)).outside
    let left = cut(cleared, (x, y, z) => Math.min(Math.abs(FIELDS.side_frontDoor(x, y, z)), Math.abs(FIELDS.side_rearDoor(x, y, z))) - 0.0135).outside
    const shut = [...shutLines(), { g: screenLine(), near: [] as ('F' | 'R')[] }], gaps = (['R', 'L'] as const).flatMap(side => shut.map(({ g, near }) => ({ g, s: side === 'R' ? 1 : -1, near: near.map(k => k + side) }))) as Gap[]
    // seen from above with the bonnet up, its strip hid the wing's edge and the bumper's top as a black band
    const byBonnet = (x: number, y: number, z: number) => Math.abs(FIELDS.bonnet(x, y, z)) - 0.0135, lid = cut(left, byBonnet); left = lid.outside
    // none along the front, where the bumper's own top closes the gap
    gaps.push({ s: 1, g: toGeometry(cut(lid.inside, (x, y, z) => Math.max(1.76 - x, y - 0.71, Math.abs(z) - 0.44)).outside), near: ['bonnet'] })
    G.seals = toGeometry(left)
    // folded edges are separate so they can take a darker paint: they only see into the shut line
    const depth: Partial<Record<PanelName, number>> = { shell: 0.016, bumperR: 0.013 }
    for (const k of Object.keys(depth) as PanelName[]) edge[k] = toGeometry(flange(p[k], depth[k]!, true))
    // the bumpers' edges turn in just as deep, or the painted fold ends in a square step at the seam. Sorted by the edge a fold starts from:
    // it runs in slantwise, so a cut along the seam's plane trimmed it to a wedge
    const byEdge = (m: Mesh, seam: typeof FIELDS.bumperF): [Mesh, Mesh] => { const out: [Mesh, Mesh] = [{ p: [], n: [], i: [] }, { p: [], n: [], i: [] }]
      for (let q = 0; q < m.p.length; q += 12) { const ends = [q, q + 3].map(k => [m.p[k], m.p[k + 1], m.p[k + 2]] as const), o = out[ends.every(e => FIELDS.arches(...e) < 0.004) && !ends.every(e => Math.abs(seam(...e)) < 0.0017) ? 0 : 1], s = o.p.length / 3
        for (let k = q; k < q + 12; k++) { o.p.push(m.p[k]); o.n.push(m.n[k]) } o.i.push(s, s + 3, s + 2, s, s + 2, s + 1) }
      return out }
    // the arch lips are in plain view, so they are painted, and deep enough to hide the back of the skin
    // (the folds along the bumpers' seams end here too: they stay dark like the rest of the seam, or a pale notch shows at the corner)
    const seams = (x: number, y: number, z: number) => { const f = FIELDS.bumperF(x, y, z), r = FIELDS.bumperR(x, y, z); return Math.abs(f) < Math.abs(r) ? f : r }, lips = byEdge(flange(p.shell, 0.024, true), seams)[0]
    const lipF = byEdge(flange(p.bumperF, 0.024, true), FIELDS.bumperF)[0], lipR = byEdge(flange(p.bumperR, 0.024, true), FIELDS.bumperR)[0]
    edge.shell = toGeometry(byEdge(flange(p.shell, depth.shell!, true), seams)[1])
    // no folds along the tailgate opening: the painted channel (`gate`) starts right at the body's edge there
    const byGate = (m: Mesh, w = 0.005) => cut(m, (x, y, z) => FIELDS.tailgate(x, y, z) - w), folds = [byGate(byEdge(flange(p.bumperR, depth.bumperR!, true), FIELDS.bumperR)[1], 0.017), byGate(byEdge(flange(p.shell, depth.shell!, true), seams)[1])]
    edge.bumperR = toGeometry(folds[0].outside); const round = cut(cut(folds[1].outside, nearFlap(0.016)).outside, (x, y, z) => Math.min(Math.abs(FIELDS.side_frontDoor(x, y, z)), Math.abs(FIELDS.side_rearDoor(x, y, z))) - 0.01), jamb = toGeometry(round.inside), wing = cut(round.outside, byBonnet), nose = cut(byEdge(flange(unpressed(p.bumperF), 0.016, true), FIELDS.bumperF)[1], byBonnet), wingJamb = toGeometry(join(wing.inside, nose.inside)); edge.shell = toGeometry(wing.outside) // the fuel flap's pocket starts right behind its hole
    const sheet = cut(cut(offset(cut(p.shell, (x, y, z) => FIELDS.tailgate(x, y, z) - 0.015).outside, -0.02), nearFlap(0.0385)).outside, (x, y, z) => FIELDS.arches(x, y, z) - 0.009).outside // kept clear of the painted channel round the tailgate, and above the arch liners, below which it showed as a pale sliver
    // the headlining covers the roof. Dark below the waist: there it shows only through gaps, such as the one between the front seats and the doors
    const halves = cut(cut(sheet, covers).outside, (_, y) => y - 0.93), inner = { upper: toGeometry(halves.outside), lower: toGeometry(halves.inside) }
    const deep = (m: Mesh, d: number) => toGeometry(offset(m, -d))
    return {
      G, gaps, jamb, wingJamb, edge, inner, arch: toGeometry(join(join(lips, lipF), lipR)), doors: { F: buildGlass(p, 'F'), R: buildGlass(p, 'R') }, frames: frames(), hinge: bonnetHinge(), lipEdge: toGeometry(nose.outside), frit: printed(p),
    }
  }
}
function useBody() { const p = use(built('panels')), b = use(built('body')); return useMemo(() => ({ p, ...b }), [p, b]) }

/** The skin's folded edge round the door openings: in body colour once a door opens, dark while it only shows down a shut line. */
function Jamb({ g, by = DOORS }: { g: THREE.BufferGeometry; by?: readonly Opening[] }) {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame(() => { const m = by.some(k => Math.abs(SWING[k]) > 0.004) ? LIP : fold, is = ref.current.material; if (is !== m && (is === LIP || is === fold) /* not while the finder hides or fades it */) ref.current.material = m })
  return <mesh ref={ref} name="door-jamb" userData={{ solo: true }} geometry={g} material={fold} receiveShadow />
}
const DOORS = ['FL', 'FR', 'RL', 'RR'] as const, LID = ['bonnet'] as const

/** Hinged panel. */
function Hinge({ at, axis, angle, lean = 0, name, children }: { at: readonly [number, number, number]; axis: 'y' | 'z'; angle: number; lean?: number; name: Opening; children: ReactNode }) {
  const g = useRef<THREE.Group>(null!)
  useFrame((_, dt) => {
    const t = useUI.getState().open[name] ? angle : 0
    g.current.rotation[axis] += (t - g.current.rotation[axis]) * (1 - Math.exp(-dt * 5))
    SWING[name] = g.current.rotation[axis]
  })
  return <group position={at} rotation-x={-lean}><group ref={g} userData={{ panel: name }}><group rotation-x={lean}><group position={[-at[0], -at[1], -at[2]]}>{children}</group></group></group></group>
}

/** Folded edges of the outer panels. They are only seen down a 3.5 mm gap, where hardly any light reaches, so they are nearly black. */
const fold = new THREE.MeshStandardMaterial({ color: '#0b1114', roughness: 0.9, envMapIntensity: 0.12, side: THREE.DoubleSide })
/** Painted folds in plain view: the same basecoat, seen from both sides. */
const LIP = M.paint.clone(); LIP.side = THREE.DoubleSide
const Skin = ({ g, inner, edge, mat = M.paint, x, name }: { name?: string; g: THREE.BufferGeometry; edge?: THREE.BufferGeometry; inner?: { upper: THREE.BufferGeometry; lower: THREE.BufferGeometry }; mat?: THREE.Material; x: boolean }) => (
  <>
    <mesh name={name} geometry={g} material={x ? xray : mat} castShadow={!x} receiveShadow={!x} raycast={x ? () => null : undefined} />
    {inner && !x && <><mesh geometry={inner.upper} material={M.liner} /><mesh geometry={inner.lower} material={M.dark} /></>}
    {edge && !x && <mesh userData={name ? { on: name } : undefined} geometry={edge} material={fold} />}
  </>
)



export function Body() {
  const b = useBody(), body = useUI(s => s.body), x = body === 'xray'
  if (body === 'off' || body === 'frame') return null
  const G = b.G, E = b.edge
  const door = (k: 'FL' | 'FR' | 'RL' | 'RR') => {
    const s = k[1] === 'R' ? 1 : -1, f = k[0] === 'F', w = f ? 'front' : 'rear'
    return (
      <Hinge key={k} name={k} axis="y" angle={s * OPEN[w]} lean={s * LEAN[w]} at={[AXIS[w][0], AXIS[w][1], s * AXIS[w][2]]}>
        <Skin g={G[`door${k}`]} x={x} />
        <DoorGlass g={b.doors[f ? 'F' : 'R']} k={k} s={s} xray={x} />
        {!x && <WindowFrame g={b.frames[f ? 'F' : 'R']} s={s} />}
        {!x && <Handle at={f ? 'F' : 'R'} s={s} keyed={k === 'FR'} />}
        {!x && f && <Mirror s={s} />}
        {!x && <DoorInside g={b.doors[f ? 'F' : 'R']} k={k} s={s} />}
      </Hinge>
    )
  }
  return (
    <Part id="body" label={[0, 1.6, 0]} pick={!x}>
      <Skin g={G.shell} inner={b.inner} edge={E.shell} x={x} />{!x && <mesh geometry={b.arch} material={LIP} />}
      <Skin name="bumper-cover" g={G.bumperF} edge={b.lipEdge} x={x} /><Skin g={G.lip} mat={M.trim} x={x} /><Skin g={G.bumperR} edge={E.bumperR} x={x} /><FuelFlap xray={x ? xray : undefined} />
      <mesh geometry={G.windscreen} material={M.glass} renderOrder={2} />
      {!x && <mesh geometry={b.frit.screen} material={ink} renderOrder={3} />}
      {(['sailL', 'sailR', 'quarterL', 'quarterR'] as const).map(k => <mesh key={k} geometry={G[k]} material={M.glass} renderOrder={2} />)}
      {(['FL', 'FR', 'RL', 'RR'] as const).map(door)}
      <Lamps xray={x ? xray : undefined} />
      <Hinge name="bonnet" axis="z" at={AXIS.bonnet} angle={OPEN.bonnet}><Skin g={G.bonnet} x={x} />{!x && <BonnetUnder p={b.p} />}</Hinge>
      <Hinge name="boot" axis="z" at={AXIS.boot} angle={OPEN.boot}>
        <Skin g={G.tailgate} x={x} /><Skin g={G.licence} x={x} />
        <mesh geometry={G.rearGlass} material={M.glass} renderOrder={2} />
        {!x && <><mesh geometry={b.frit.rear} material={ink} renderOrder={3} /><mesh geometry={b.frit.fringe} material={M.glass} renderOrder={2} /><mesh geometry={G.sealsT} material={B.gap} /><mesh geometry={G.lining} material={B.gap} /><BootFittings /></>}
      </Hinge>
      {!x && <>
        <mesh geometry={G.seals} material={B.gap} /><DoorGaps g={b.gaps} /><Jamb g={b.jamb} /><Jamb g={b.wingJamb} by={LID} />
        <mesh geometry={G.gate} material={LIP} />
        {b.frit.quarters.map((q, i) => <group key={i}><mesh geometry={q} material={ink} renderOrder={3} /><mesh geometry={b.frit.sides[i]} material={M.glass} renderOrder={2} /><WindowFrame g={b.frames.fixed} s={i ? 1 : -1} /></group>)}
        <Front /><Roof /><Wipers /><DoorFittings /><DoorSeals /><BonnetStay /><Struts /><LoadLip /><BootMarks /><mesh geometry={b.hinge} material={B.edge} />
      </>}
    </Part>
  )
}
