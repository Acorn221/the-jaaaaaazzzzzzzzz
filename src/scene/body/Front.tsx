import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import { cut, FIELDS, flange, join, noseX, normalAt, offset, topY, toGeometry, warp, type Panels } from '../../geo/body'
import { M } from '../mats'
import { HBadge } from './Badges'
import { facing, lerp, loft, merge, ss, normals, plate, rbox, rrect, strip, unpressed, type V3 } from './geom'
import { built } from '../../perf/build'
import { LIP, grilleCentre } from './Grille'
import { COWL, MARK } from './marks'
import { B } from './mats'
import { NumberPlate } from './Plate'

/** Point on the skin at a place along the centreline (`plan`) and across the car. */
export function onTop(plan: number, z: number): V3 { let x = plan; for (let k = 0; k < 20; k++) x += plan - warp(x, 0, z)[0]; return [x, topY(x, z), z] }

import { screenFoot } from '../bay/panels'
import { panelY } from '../bay/front'
import { stepX } from '../bay/nose'
import { SWING } from './hinges'

/**
 * The painted top of the bumper: behind the shut line it dips under the bonnet's hem, then climbs on to the front panel's ledge, where four push clips hold it.
 * PHOTO (Wikimedia "Honda Jazz 1-2 i-DSI -1", redriven r54, kolesa m_10): it reaches the panel right across and ends in a square corner beside each lamp.
 * The form of the dip is JUDGED: `CAP` is the most height there is, 3 to 5 mm under the shut bonnet, by the distance behind the bonnet's edge (measured on the model, the same right across).
 */
const CAP: [number, number][] = [[0, 0.6878], [0.003, 0.683], [0.008, 0.678], [0.013, 0.674], [0.019, 0.671], [0.025, 0.6735], [0.03, 0.68], [0.036, 0.685], [0.043, 0.69]]
function bumperTop() {
  const edge = (z: number) => { let x = 1.9; const q = Math.min(Math.abs(z), 0.436), y = (v: number) => { try { return topY(v, q) } catch { return 0 } }; while (x > 1.6 && !(y(x) && FIELDS.bonnet(x, y(x), q) < 0)) x -= 0.0004; return x + 0.0012 }
  const zs = Array.from({ length: 87 }, (_, i) => (i / 43 - 1) * 0.44)
  return loft(zs.map(z => {
    const x = edge(z), l = panelY(z) - 0.0055, end = x - (stepX(z) + 0.0012), last = CAP[CAP.length - 1][0]
    return [...CAP.map(([d, h]): V3 => [x - d, d < 0.01 ? h : Math.min(h, l), z]), ...[0.35, 0.7, 0.97].map((t): V3 => [x - lerp(last, end, t), l, z]), [x - end, l - 0.0012, z] as V3]
  }), false)
}
/** Shapes, for perf/pageBuilders.ts */
export function frontShapes(p: Pick<Panels, 'grille' | 'chrome' | 'cowl' | 'intake'>) {
  const [i0, i1] = MARK.intake, W = MARK.intakeW, py = i1 + 0.056
  // one bar 0.37 m above the ground right across, two hairline uprights behind it, and the space beside the condenser closed off in black (2007 and 2008 SE photos)
  const bar = Array.from({ length: 49 }, (_, i): V3 => { const z = (i / 24 - 1) * (W + 0.004); return [noseX(0.371, z), 0.371, z] })
  const blank = (m: number) => loft([i0 - 0.012, 0.35, i1 + 0.012].map(y => [0.318, 0.35, 0.4, 0.45, W + 0.03].map((a): V3 => [Math.min(1.795, noseX(0.35, a) - 0.05), y, a * m])), false)
  // ESTIMATE: the plate runs on 50 mm upwards beside the condenser, inboard of the frame rail: from very low one looked over it, under the crash beam, at the steel behind
  const over = (m: number) => loft([i1 + 0.012, 0.476].map(y => [0.318, 0.35, 0.385, 0.424].map((a): V3 => [Math.min(1.795, noseX(0.35, a) - 0.05), y, a * m])), false)
  // ESTIMATE too: its edge folds forward under the rail's end, 1.5 mm below it, up to the crash beam, and stops short of the opening's rim
  const under = (m: number) => loft([1.795, 1.844].map(x => ([[0.455, 0.4222], [0.4165, 0.4222], [0.4165, 0.434], [0.4165, 0.446]] as const).map(([y, a]): V3 => [x, y, a * m])), false)
  const post = (z: number): V3[] => Array.from({ length: 9 }, (_, i) => { const y = i0 + 0.004 + (i * (i1 - i0 - 0.004)) / 8; return [noseX(y, z), y, z] })
  let px = 0; for (const y of [py - 0.05, py, py + 0.05]) px = Math.max(px, noseX(y, 0))
  // the painted dish runs on 8 mm behind the grille's top edge, which stands proud of it: or one looks over the grille into nothing
  const lip = cut(join(p.chrome, p.grille), (_x, y, z) => LIP(y, z) - 0.008).inside, by = grilleCentre() - 0.004, bn = normalAt(noseX(by, 0), by, 0), Q = (d: V3) => facing(d).toArray()
  // cowl: a front ledge with the air inlet mesh, then a step down to the trough the wipers lie in
  const C = COWL, plan = (x: number, y: number, z: number) => warp(x, y, z)[0], ledge = cut(p.cowl, (x, y, z) => C.step - plan(x, y, z)), box = (v: number, [a, b]: readonly [number, number]) => Math.max(a - v, v - b)
  const inner = (v: number, z: number) => Math.max(box(z, C.meshW), -box(z, C.rib), C.mesh[0] + C.dip[2] * ss(C.dip[0], C.dip[0] + 0.06, z) * ss(C.dip[1], C.dip[1] - 0.03, z) - v)
  const outer = (v: number, z: number) => Math.max(box(z, C.patch), Math.abs(v - 1.309) - lerp(0.025, 0.0085, (z - C.patch[0]) / (C.patch[1] - C.patch[0])))
  const mesh = cut(ledge.inside, (x, y, z) => { const v = plan(x, y, z); return Math.max(v - C.mesh[1], Math.min(inner(v, z), outer(v, z))) })
  const slots = cut(ledge.outside, (x, y, z) => Math.max(box(plan(x, y, z), C.slotX), Math.min(...C.slots.map(q => box(z, q)))))
  const net = merge([toGeometry(offset(mesh.inside, 0.0055)), toGeometry(offset(slots.inside, -C.drop - 0.001))]), uv = net.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, net.attributes.position.getZ(k), net.attributes.position.getX(k))
  // the moulding is in two halves that meet on the centreline
  const seam = Array.from({ length: 13 }, (_, i) => onTop(lerp(C.step + 0.002, 1.33, i / 12), 0))
  const line = Array.from({ length: 61 }, (_, i) => onTop(C.step, (i / 30 - 1) * 0.68)).filter(q => FIELDS.windscreen(...q) < 0.004)
  const front = Array.from({ length: 81 }, (_, i): V3 | null => { const z = (i / 40 - 1) * 0.66; let c = C.step; while (c < 1.4 && FIELDS.bonnet(...onTop(c, z)) > 0.0035) c += 0.002; const q = onTop(c, z); return FIELDS.windscreen(...q) < 0.004 ? q : null }).filter(q => q !== null)
  return {
    foot: screenFoot(), top: bumperTop(), lip: toGeometry(lip), lipRim: toGeometry(flange(lip, 0.018, true)),
    intakeRim: toGeometry(flange(unpressed(p.intake), 0.056, true)),
    bars: merge([strip(bar, normals(bar), () => 0.013, () => -0.03, () => -0.008, 0.75), ...[-0.075, 0.075].map(post).map(q => strip(q, normals(q), () => 0.0016, () => -0.05, () => -0.034, 0.7))]),
    cowl: merge([toGeometry(offset(mesh.outside, 0.007)), toGeometry(offset(slots.outside, -C.drop)), loft([line.map(([x, y, z]): V3 => [x, y + 0.007, z]), line.map(([x, y, z]): V3 => [x - 0.004, y - C.drop, z])], false), loft([front.map(([x, , z]): V3 => { const q = onTop(warp(x, 0, z)[0] - 0.012, z); return [q[0], q[1] + 0.0045, z] }), front.map(([x, y, z]): V3 => [x, y + 0.007, z]), front.map(([x, y, z]): V3 => [x + 0.002, y + 0.004, z]), front.map(([x, y, z]): V3 => [x + 0.001, y - 0.025, z])], false)]), net, under: merge([strip(seam, normals(seam), () => 0.0022, () => 0.004, () => 0.0074, 1), toGeometry(offset(ledge.inside, 0.0035)), toGeometry(flange(offset(mesh.outside, 0.007), 0.005, true)), toGeometry(cut(flange(offset(mesh.outside, 0.007), 0.012, true), (x, y, z) => Math.max(-0.012 - FIELDS.windscreen(x, y, z), 0.55 - Math.abs(z), 0.014 - FIELDS.bonnet(x, y, z))).inside), // the ends turn down beside the wings: without them one looks past the cover into the bay. Not at the bonnet's corner, which swings through there
      toGeometry(flange(offset(slots.outside, -C.drop), 0.004, true))]),
    domes: merge(C.domes.map(z => { const [x, y] = onTop(C.domeX, z); return merge([new THREE.SphereGeometry(1, 20, 14).scale(0.011, 0.021, 0.0095).translate(x, y + 0.005, z), new THREE.SphereGeometry(1, 20, 14).scale(0.014, 0.012, 0.024).translate(x - 0.004, y + 0.004, z - 0.014)]) })),
    badge: { position: [noseX(by, 0) + 0.012, by, 0] as V3, quaternion: Q([Math.max(0.2, bn[0]), bn[1] * 0.6, 0]) }, boss: plate(rrect(0.121, 0.092, 0.024), 0.034, 0.01, 5).translate(0, 0, -0.0342),
    condenser: rbox(0.66, 0.34, 0.016, 0.003).rotateY(Math.PI / 2).translate(1.772, 0.45, 0), blanks: merge([blank(1), blank(-1), over(1), over(-1), under(1), under(-1)]), tanks: merge([-0.338, 0.338].map(z => rbox(0.02, 0.35, 0.022, 0.006).translate(1.772, 0.45, z))),
    plate: [px + 0.004, py, 0] as V3, forward: Q([1, 0, 0]),
  }
}
/** In body colour once the bonnet opens; shut, only a sliver shows down the shut line, which stays dark. */
function BumperTop({ g }: { g: THREE.BufferGeometry }) {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame(() => { const m = Math.abs(SWING.bonnet) > 0.004 ? TOP : B.edge, is = ref.current.material; if (is !== m && (is === TOP || is === B.edge) /* not while the finder hides or fades it */) ref.current.material = m })
  return <mesh ref={ref} name="bumper-top" userData={{ solo: true }} geometry={g} material={B.edge} receiveShadow />
}
const TOP = M.paint.clone(); TOP.side = THREE.DoubleSide
/** Grille, lower intake, front plate and the cowl under the windscreen. Everything is found on the skin. */
export function Front() {
  const G = use(built('grille'))
  const g = use(built('front')).front
  return (
    <>
      {/* mounted on the bumper cover: when the finder fades the cover to show what is behind, these go with it */}
      <group userData={{ on: 'bumper-cover' }}>
        <mesh geometry={G.body} material={B.grille} /><mesh geometry={G.back} material={B.gap} /><mesh geometry={g.lip} material={M.paint} /><mesh geometry={g.lipRim} material={B.edge} />
        <BumperTop g={g.top} />
        <mesh geometry={g.intakeRim} material={M.trim} /><mesh geometry={g.bars} material={M.trim} />
        <HBadge {...g.badge} /><mesh geometry={g.boss} material={B.grille} position={g.badge.position} quaternion={g.badge.quaternion} />
        <NumberPlate position={g.plate} quaternion={g.forward} />
      </group>
      <mesh geometry={g.condenser} material={B.fins} /><mesh geometry={g.tanks} material={M.trim} /><mesh geometry={g.blanks} material={B.grille} />
      <mesh geometry={g.cowl} material={M.trim} /><mesh geometry={g.foot} material={M.trim} /><mesh geometry={g.net} material={B.slots} /><mesh geometry={g.under} material={B.gap} /><mesh geometry={g.domes} material={M.trim} />
    </>
  )
}

/** Shapes, for perf/pageBuilders.ts */
export function roofShapes() {
  // PHOTO (SE07_front, fl_rear): from the windscreen's top corner to the corner of the tailgate, about 0.5 m either side
  const Z: [number, number][] = [[0.3, 0.515], [0.18, 0.5], [-0.5, 0.503], [-1.24, 0.494], [-1.41, 0.49], [-1.485, 0.464]], N = 44
  const at = (x: number) => { let k = 1; while (k < Z.length - 1 && x < Z[k][0]) k++; const [a, p] = Z[k - 1], [b, q] = Z[k]; return p + ((q - p) * (x - a)) / (b - a) }
  const line = (s: number) => Array.from({ length: N }, (_, i): V3 => { const x = 0.3 - (i * 1.785) / (N - 1), z = at(x); return [x, topY(x, z), z * s] })
  const taper = (t: number) => Math.min(1, 0.25 + t * 20, 0.25 + (1 - t) * 20)
  const L = [-1, 1].map(line), x = 0.24, y = topY(x, 0), len = (1.6 - y) / Math.sin(0.42)
  return {
    ditch: merge(L.map(q => strip(q, normals(q), t => 0.014 * taper(t), () => 0, () => 0.0013, 0.98))), mould: merge(L.map(q => strip(q, normals(q), t => 0.0115 * taper(t), () => 0, () => 0.0026, 0.75))),
    base: new THREE.SphereGeometry(0.02, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.5, 0.8, 0.8).translate(x, y - 0.001, 0),
    mast: new THREE.CylinderGeometry(0.0013, 0.0032, len, 10).translate(0, len / 2, 0).rotateZ(Math.PI / 2 - 0.42).translate(x, y + 0.006, 0),
  }
}
/** Roof ditch mouldings and the aerial, whose tip is at the published 1600 mm. */
export function Roof() {
  const g = use(built('front')).roof
  return <><mesh geometry={g.ditch} material={B.edge} /><mesh geometry={g.mould} material={M.paint} /><mesh name="aerial" geometry={g.base} material={M.dark} castShadow /><mesh name="aerial" geometry={g.mast} material={M.dark} castShadow /></>
}
