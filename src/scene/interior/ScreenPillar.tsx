import { use } from 'react'
import { built } from '../../perf/build'
import * as THREE from 'three'
import type { PartId } from '../../data/parts'
import { Part } from '../Part'
import { cut, emboss, FIELDS, flange, normalAt, refine, sideZ, toGeometry, trace, type Mesh } from '../../geo/body'
import { merge, rbox, tube, type V3 } from '../chassis/geo'
import { M } from '../mats'
import { useSills } from '../frame/InCar'
import { GRAIN_FORM } from './dash/plastic'
import { buildKick } from './kick'

/**
 * Windscreen pillar trim and the kick panel below it, for the right side (the left is a mirror image).
 * PHOTO: the driver's side in Honda's 2005 UK brochure (page 7) shows one light moulding that runs from the headlining to the dash,
 * frames the small fixed window and includes the upright between that window and the door. Below the dash the trim is dark.
 * EST: every depth, and the outline of the kick panel. Its rear edge follows the front door's shut line, 9 mm ahead of it.
 */
const DIM = {
  depth: 0.026, roll: 0.012, // how far the moulding stands in from the outer skin, and the radius of its edges
  screen: 0.012, door: 0.003, window: 0.005, // laps the windscreen border; clearances to the door and to the small window
  top: 0.3, foot: 0.93, cowl: -0.006, inward: 0.35, // rear end at the headlining, lower end behind the dash, where the foot ends against the bottom of the glass, minus being behind it: any further and it shows through the slot beside the cowl, z of the line the rays aim at
  kickFront: 0.862, kickFoot: 0.325, kickTop: 0.95, kickDepth: 0.102, seal: 0.005, lip: [[-0.006, 0.022], [-0.001, 0.047], [0.012, 0.051], [0.026, 0.045], [0.036, 0.033]] as [number, number][], // weatherstrip section: distance in from the shut line, depth below the skin
 
} as const
const seal = new THREE.MeshStandardMaterial({ color: '#141516', roughness: 0.85, side: THREE.DoubleSide })
const SIDES = [-1, 1] as const, STATIONS = 64, RAYS = 48
const light = new THREE.MeshStandardMaterial({ color: '#a9aaa6', roughness: 0.9, side: THREE.DoubleSide }), black = new THREE.MeshStandardMaterial({ color: '#232323', roughness: 0.88, side: THREE.DoubleSide })
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }

/** The outer skin round the pillar, sampled by rays fanned about a line inside the car. */
function skinPatch(): Mesh {
  const line = new THREE.CatmullRomCurve3([[1.14, 0.88], [1.02, 0.955], [0.85, 1.07], [0.6, 1.21], [0.4, 1.31], [0.22, 1.38]].map(([x, y]) => new THREE.Vector3(x, y, 0)))
  const m: Mesh = { p: [], n: [], i: [] }, id: number[] = []
  for (let s = 0; s <= STATIONS; s++) {
    const c = line.getPoint(s / STATIONS), t = line.getTangent(s / STATIONS), ux = t.y, uy = -t.x // up and forward, square to the pillar
    for (let k = 0; k <= RAYS; k++) {
      const a = -0.95 + (k / RAYS) * 2.5, w = Math.sin(a), d: V3 = [ux * w, uy * w, Math.cos(a)]
      const hit = trace(c.x + d[0], c.y + d[1], DIM.inward + d[2], -d[0], -d[1], -d[2], 0.98)
      id.push(hit ? m.p.length / 3 : -1)
      if (hit) { m.p.push(...hit); m.n.push(...normalAt(...hit)) }
      if (s && k) {
        const q = s * (RAYS + 1) + k, [A, B, C, D] = [id[q - RAYS - 2], id[q - RAYS - 1], id[q], id[q - 1]]
        if (A >= 0 && B >= 0 && C >= 0 && D >= 0) m.i.push(A, B, C, A, C, D)
      }
    }
  }
  return m
}
function build() {
  // below zero inside the moulding
  const area = (x: number, y: number, z: number) => Math.max(-DIM.screen - 0.02 * ss(1.0, 0.95, y) - FIELDS.windscreen(x, y, z), DIM.door - FIELDS.side_frontDoor(x, y, z), DIM.window - FIELDS.side_sail(x, y, z), DIM.foot - y, DIM.top - x, -DIM.cowl - FIELDS.cowl(x, y, z))
  const depth = (x: number, y: number, z: number) => { const e = Math.min(1, Math.max(0, -area(x, y, z) / DIM.roll)); return -DIM.depth + DIM.roll * (1 - Math.sqrt(1 - (1 - e) ** 2)) }
  const face = cut(refine(skinPatch(), (x, y, z) => Math.abs(area(x, y, z)) < 0.018, 2), area).inside
  const pillar = emboss(face, depth), edge = flange(pillar, -(DIM.depth - DIM.roll - 0.003), true)
  // kick panel: from the door's shut line to the corner of the wheel arch, folding out to the window at the top
  const back = [[0.3, 0.757], [0.335, 0.8], [0.41, 0.812], [0.5, 0.819], [0.7, 0.824], [0.85, 0.814], [0.915, 0.794], [0.95, 0.682]]
  const xr = (y: number) => { let i = 1; while (i < back.length - 1 && back[i][0] < y) i++; const [a, b] = [back[i - 1], back[i]]; return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]) }
  const zk = (x: number, y: number) => sideZ(x, y) - DIM.kickDepth + (DIM.kickDepth - DIM.depth) * ss(0.905, 0.95, y)
  const p: number[] = [], uv: number[] = [], ix: number[] = [], NX = 10, NY = 44
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const y = DIM.kickFoot + ((DIM.kickTop - DIM.kickFoot) * j) / NY, x = xr(y) + ((DIM.kickFront - xr(y)) * i) / NX, q = j * (NX + 1) + i
    p.push(x, y, zk(x, y)); uv.push(x, y); if (i && j) ix.push(q, q - 1, q - NX - 2, q, q - NX - 2, q - NX - 1)
  }
  const kick = new THREE.BufferGeometry(); kick.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); kick.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); kick.setIndex(ix); kick.computeVertexNormals()
  // return from the kick panel's rear edge out to the skin, so that nothing shows between the panel and the shut door
  const jp: number[] = [], ji: number[] = []
  for (let j = 0; j <= NY; j++) { const y = DIM.kickFoot + ((0.93 - DIM.kickFoot) * j) / NY, x = xr(y); jp.push(x, y, zk(x, y), x + 0.004, y, sideZ(x + 0.004, y) - 0.006); if (j) { const q = 2 * j; ji.push(q - 2, q - 1, q, q - 1, q + 1, q) } }
  const jamb = new THREE.BufferGeometry(); jamb.setAttribute('position', new THREE.Float32BufferAttribute(jp, 3)); jamb.setIndex(ji); jamb.computeVertexNormals()
  // the lip that laps the door hinges and the card's front edge is doorLip in dash/build.ts
  const seal = tube(back.map(([y, x]): V3 => [x, y, zk(x, y)]), DIM.seal, 60, 10)
  // rubber weatherstrip on the door openings: a soft lip that laps the door's window frame, from the belt line up and along the roof
  const lip = (outline: readonly (readonly [number, number])[]) => {
    const path = new THREE.CatmullRomCurve3(outline.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal'), v: number[] = [], t: number[] = [], id: number[] = [], N = 90, W = DIM.lip
    for (let i = 0; i <= N; i++) {
      const c = path.getPointAt(i / N), q = path.getTangentAt(i / N)
      W.forEach(([w, d], k) => { const x = c.x - q.y * w, y = c.y + q.x * w, z = sideZ(x, y), n = normalAt(x, y, z); v.push(x - n[0] * d, y - n[1] * d, z - n[2] * d); t.push(i / 9, k / 3); if (i && k) { const a = i * W.length + k; id.push(a, a - 1, a - W.length - 1, a, a - W.length - 1, a - W.length) } })
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(id); g.computeVertexNormals(); return g
  }
  // front to back along the top of each door, so the door lies to the left of the direction of travel
  const strip = merge([lip([[0.664, 0.985], [0.614, 1.194], [0.595, 1.213], [0.42, 1.322], [0.2, 1.413], [0, 1.448], [-0.33, 1.458]]), lip([[-0.35, 1.457], [-0.6, 1.447], [-0.95, 1.431], [-0.985, 1.4], [-1.075, 1.09]])])
  return { strip, pillar: merge([toGeometry(pillar), toGeometry(edge)]), kick, jamb, seal }
}
/** For tests and for the agents who build round it */
export const pillarGeometry = () => build().pillar
/** Shapes, for perf/pageBuilders.ts */
export const screenPillarShapes = () => ({ G: build(), R: buildKick() })
export function ScreenPillar() {
  const { G, R } = use(built('screenPillar')), painted = useSills(s => s.on)
  return <><mesh name="bonnet-release" geometry={R.body} material={GRAIN_FORM} receiveShadow /><mesh name="kick-moulding" geometry={R.plain} material={GRAIN_FORM} scale={[1, 1, -1]} receiveShadow /><mesh name="bonnet-lever" geometry={R.lever} material={light} /><mesh name="bonnet-cable" geometry={R.cable} material={seal} />{SIDES.map(s => <group key={s} scale={[1, 1, s]}><mesh name="pillar-trim" geometry={G.pillar} material={light} receiveShadow /><mesh name="kick-panel" geometry={G.kick} material={black} receiveShadow /><Part id={'frAPost' as PartId}><mesh name="door-frame-plain" visible={!painted} geometry={G.jamb} material={black} /></Part><Part id="body"><mesh name="body-seal" geometry={G.seal} material={M.rubber} /><mesh name="body-seal" geometry={G.strip} material={seal} /></Part></group>)}</>
}
