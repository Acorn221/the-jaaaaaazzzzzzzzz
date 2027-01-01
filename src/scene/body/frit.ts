import * as THREE from 'three'
import { cut, FIELDS, tailX, topY, toGeometry, warp, type Mesh, type Panels } from '../../geo/body'

/* The black borders are printed on the back of the glass and break up into dots towards the clear part. Ink and glass are one
   glossy black layer: a second, see-through pane on top turned them grey at a shallow angle. */
export const ink = new THREE.MeshPhysicalMaterial({ color: '#020203', roughness: 0.06, specularIntensity: 0.55, envMapIntensity: 0.45, side: THREE.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true,
  polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }) // the clear windscreen lies in the same place and would otherwise be drawn over the ink in patches
ink.onBeforeCompile = s => {
  s.vertexShader = 'attribute float edge; varying float vEdge; varying vec2 vCell;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge = edge; vCell = uv / 0.0032;')
  s.fragmentShader = 'varying float vEdge; varying vec2 vCell;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
float inkA; { // dots shrink over the last 16 mm, with edges one pixel soft; from further away they blend into an even fade
  float k = clamp( vEdge / 0.016, 0.0, 1.0 ), px = max( fwidth( vCell.x ), fwidth( vCell.y ) ), far = smoothstep( 0.2, 0.45, px );
  vec2 c = vCell; c.x += 0.5 * mod( floor( c.y ), 2.0 );
  float gap = length( fract( c ) - 0.5 ) - mix( 0.12, 0.74, k );
  inkA = mix( 1.0 - smoothstep( -0.6 * px, 0.6 * px, gap ), smoothstep( 0.0, 1.0, k ), far );
  if ( inkA < 0.004 ) discard;
}`).replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = inkA;')
}
const BORDER = 0.05
type Field = (x: number, y: number, z: number) => number
/** Ink layer for a mesh that lies outside the clear part of the glass. `d` is the distance from the clear part. */
function print(m: Mesh, d: Field, up?: (x: number, y: number, z: number) => number) {
  const g = toGeometry(m), e = new Float32Array(m.p.length / 3)
  for (let k = 0; k < e.length; k++) e[k] = d(m.p[k * 3], m.p[k * 3 + 1], m.p[k * 3 + 2])
  const uv = g.attributes.uv; for (let k = 0; k < e.length; k++) { if (up) uv.setY(k, up(m.p[k * 3], m.p[k * 3 + 1], m.p[k * 3 + 2])); else uv.setX(k, m.p[k * 3]) } // side panes face along z, so their dots lie in x and y
  g.setAttribute('edge', new THREE.BufferAttribute(e, 1)); return g
}
/** Window in the tailgate's border for the high-level brake light: 200 mm wide at the top, 172 mm at the bottom. */
export const LAMP = { y0: 1.345, y1: 1.387, w0: 0.086, w1: 0.1 }
const STOP: Field = (_x, y, z) => Math.max(LAMP.y0 - y, y - LAMP.y1, Math.abs(z) - LAMP.w0 - ((y - LAMP.y0) / (LAMP.y1 - LAMP.y0)) * (LAMP.w1 - LAMP.w0))
/** Distance along a curve sampled at even steps from `a` to `b`, so the dots stay round where the glass slopes. */
function along(a: number, b: number, at: (t: number) => [number, number]) {
  const n = 200, s = [0]; let p = at(a); for (let i = 1; i <= n; i++) { const q = at(a + ((b - a) * i) / n); s.push(s[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q }
  return (t: number) => { const f = Math.min(n - 1e-6, Math.max(0, ((t - a) / (b - a)) * n)), i = Math.floor(f); return s[i] + (s[i + 1] - s[i]) * (f - i) }
}
export function printed(p: Panels) {
  const screen: Field = (x, y, z) => Math.max(FIELDS.windscreen(x, y, z), -FIELDS.cowl(x, y, z)) + BORDER * 0.9
  const front = along(0, 1.35, x => [x, topY(x, 0)]), back = along(0.95, 1.46, y => [tailX(y, 0), y])
  const band = (m: Mesh) => cut(m, x => x + 0.5) // ahead of the doors the same band is the surround of the small front window (doors/frames.ts)
  const R = band(p.fritQR), L = band(p.fritQL), quarter: Field = (x, y, z) => FIELDS.side_quarter(x, y, z)
  // the pane goes on under the dots: without its tint, sky shows white between them
  const under = (m: Mesh, d: Field) => toGeometry(cut(m, (x, y, z) => d(x, y, z) - 0.017).inside)
  return {
    fringe: under(p.fritB, FIELDS.rearClear), sides: [under(L.inside, quarter), under(R.inside, quarter)],
    screen: print(cut(p.windscreen, screen).outside, screen, (x, y, z) => front(warp(x, y, z)[0])), rear: print(cut(p.fritB, STOP).outside, (x, y, z) => FIELDS.rearClear(x, y, z), (_x, y) => back(y)),
    quarters: [print(L.inside, quarter), print(R.inside, quarter)],
  }
}
