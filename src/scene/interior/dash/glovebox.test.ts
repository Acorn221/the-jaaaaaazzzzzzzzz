import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { ANCHORS } from './anchors'
import { buildDash } from './build'
import { faceX } from './form'
import { FILTER_UP, glove, part, stepGlove, TRAY_OUT, useGlove } from './glove'
import { HINGE, LID_SWING } from './gloveAt'
import { buildGlovebox } from './glovebox'
import { buildElement, buildTray } from '../../hvac/blower'

const G = buildGlovebox(), D = buildDash()
const each = (g: THREE.BufferGeometry, f: (p: THREE.Vector3) => void) => { const a = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) f(v.fromBufferAttribute(a as THREE.BufferAttribute, i)) }
const turned = (g: THREE.BufferGeometry, k: number) => { const q = new THREE.Quaternion().setFromAxisAngle(HINGE.axis, -LID_SWING * k), o: THREE.Vector3[] = []; each(g, p => o.push(p.clone().sub(HINGE.at).applyQuaternion(q).add(HINGE.at))); return o }
describe('glovebox', () => {
  it('shut, nothing of the lid stands out of the dash', () => { for (const g of [G.lid.inner, G.lid.stays, G.lid.stops]) each(g, p => { if (p.y > 0.73 && p.y < 0.95) expect(p.x).toBeGreaterThan(faceX(p.y, p.z) + 0.004) }) })
  it('the lid swings past the heater knob beside it', () => {
    const k = ANCHORS.knobs.at, edge = k[2] - 0.0695 - 0.0375
    for (const s of [0, 0.1, 0.2, 0.4, 0.7, 1]) for (const p of turned(G.lid.outer, s)) if (Math.abs(p.y - k[1]) < 0.05 && p.x < 0.63) expect(p.z).toBeLessThan(edge)
  })
  it('the filter tray passes over the open lid and the roof of the shelf', () => {
    let low = 9, z0 = 9, z1 = -9, front = 9; each(buildTray(), p => { low = Math.min(low, p.y); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); front = Math.min(front, p.x) })
    const way = (p: THREE.Vector3) => { if (p.z > z0 && p.z < z1 && p.x > front - TRAY_OUT) expect(p.y).toBeLessThan(low - 0.001) }
    for (const g of [G.lid.outer, G.lid.inner]) turned(g, 1).forEach(way); each(D.tray.roof, way); each(G.frame.under, way)
    let top = 0; each(buildElement().frame, p => { top = Math.max(top, p.y) }); expect(top + FILTER_UP).toBeLessThan(0.845) // the bar above the opening
  })
  it('goes through every step in order, both ways', () => {
    useGlove.getState().go(4); const seen: number[] = []; for (let i = 0; i < 200; i++) { stepGlove(0.03); seen.push(glove.t); if (part(3) > 0) expect(part(2)).toBe(1) } expect(glove.t).toBe(4)
    useGlove.getState().go(0); for (let i = 0; i < 200; i++) { stepGlove(0.03); if (part(1) < 1) expect(part(2)).toBe(0) } expect(glove.t).toBe(0); expect(Math.max(...seen)).toBe(4)
  })
})
