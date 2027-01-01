import * as THREE from 'three'
import type { BufferGeometry } from 'three'
import { describe, expect, it } from 'vitest'
import { noseX, sideZ, topY } from '../../geo/body'
import { RAIL } from '../frame/rail'
import { STRIKER_X } from './front'
import { BEAM_BOLTS, bumperBeam, frontX, lampPanel, ledgeY, radiatorFrame, TOP, upperPanel, upperRail } from './nose'

const each = (g: BufferGeometry, f: (x: number, y: number, z: number) => void) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) f(p.getX(i), p.getY(i), p.getZ(i)) }
describe('steel of the front end', () => {
  const panel = upperPanel(), rail = upperRail(), lamp = lampPanel(), frame = radiatorFrame(), beam = bumperBeam()
  it('stays under the shut bonnet and wings', () => {
    let top = 9, side = 9
    each(panel, (x, y, z) => { top = Math.min(top, topY(x, z) - y) })
    each(rail, (x, y, z) => { let t = 9; try { t = topY(x, z) - y } catch { /* beside the bonnet */ } top = Math.min(top, t); side = Math.min(side, sideZ(x, Math.max(y, 0.7)) - Math.abs(z)) })
    expect(top).toBeGreaterThan(0.024); expect(side).toBeGreaterThan(0.004)
  })
  it('lies where the photos put it', () => { // solved places, metres
    for (const [z, x] of [[0.145, 1.7785], [0.43, 1.761]]) expect(Math.abs(frontX(z) - 0.018 - x)).toBeLessThan(0.015)
    for (const [x, y] of [[1.728, 0.725], [1.715, 0.728], [1.613, 0.772], [1.532, 0.797]]) expect(Math.abs(TOP(x) - y)).toBeLessThan(0.01)
    expect(Math.abs(STRIKER_X - 1.731)).toBeLessThan(0.02); expect(TOP(1.636)).toBeCloseTo(0.766, 3)
  })
  it('keeps the ledge clear for the bumper\'s top', () => { for (const z of [0, 0.2, 0.36, 0.42]) expect(topY(frontX(z) - 0.018, z) - ledgeY(z)).toBeGreaterThan(0.03) })
  it('holds the beam on the rail ends, behind the bumper', () => {
    let gap = 9, lo = 9, hi = 0; each(beam.beam, (x, y, z) => { if (y > 0.43) gap = Math.min(gap, noseX(y, z) - x); lo = Math.min(lo, y); hi = Math.max(hi, y) })
    expect(gap).toBeGreaterThan(0.008); expect(Math.abs(hi - lo - 0.125)).toBeLessThan(0.006); expect(RAIL.front).toBeCloseTo(1.85, 3)
  })
  it('is light enough for phones', () => { expect([panel, rail, lamp, frame.sides, frame.cross, frame.stay, beam.beam].reduce((a, g) => a + g.index!.count / 3, 0)).toBeLessThan(19000) })
})

describe('bolts of the bumper beam', () => {
  it('stand free in their holes, so that a spanner and a click reach them from the front', () => {
    const { beam } = bumperBeam(), mesh = new THREE.Mesh(beam, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster()
    for (const [x, y, z] of BEAM_BOLTS) for (const s of [-1, 1]) for (const r of [0, 0.004, 0.0062, 0.0084]) for (let a = 0; a < 12; a++) {
      ray.set(new THREE.Vector3(2.2, y + r * Math.sin(a * Math.PI / 6), s * z + r * Math.cos(a * Math.PI / 6)), new THREE.Vector3(-1, 0, 0))
      const hit = ray.intersectObject(mesh)[0]
      if (hit) expect(hit.point.x, `sheet over the bolt at ${y}, ${s * z}, ${r} off its middle`).toBeLessThan(x - 0.005)
    }
  })
})
