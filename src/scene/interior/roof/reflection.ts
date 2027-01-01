import * as THREE from 'three'
import type { Soft } from '../../../perf/batcher'

/**
 * A flat mirror's picture. The camera is reflected in the glass and looks out through it as through a window, so every pixel of a small
 * picture falls on the glass and only what the mirror can show is drawn. The glass lies in its own xy plane and faces +z.
 */
export class Reflection {
  readonly target: THREE.WebGLRenderTarget; readonly camera = new THREE.PerspectiveCamera()
  /** What the last picture took, for measuring. */ readonly cost = { n: 0, calls: 0, triangles: 0, ms: 0 }
  private eye = new THREE.Vector3(); private o = new THREE.Vector3(); private x = new THREE.Vector3(); private y = new THREE.Vector3(); private z = new THREE.Vector3()
  private full: [number, number]
  constructor(private w: number, private h: number, px = 512, py = 144, samples = 2, skip: (m: THREE.Mesh) => boolean = () => false) {
    this.full = [px, py]; this.target = new THREE.WebGLRenderTarget(px, py, { samples, type: THREE.HalfFloatType }); this.camera.matrixAutoUpdate = false
this.camera.userData.soft = { skip, stray: 3 } satisfies Soft
  }
  /** Points the camera. False when the eye is behind the glass. */
  aim(glass: THREE.Object3D, eye: THREE.Vector3, far = 60) {
    const { o, x, y, z, camera: c } = this; glass.matrixWorld.extractBasis(x, y, z); x.normalize(); y.normalize(); z.normalize(); o.setFromMatrixPosition(glass.matrixWorld)
    const d = this.eye.copy(eye).sub(o).dot(z); if (d < 0.02) return false
    this.eye.copy(eye).addScaledVector(z, -2 * d) // reflected
    const r = o.sub(this.eye), cx = -r.dot(x), cy = r.dot(y); x.negate(); z.negate()
    c.matrix.makeBasis(x, y, z).setPosition(this.eye); c.matrixWorld.copy(c.matrix); c.matrixWorldInverse.copy(c.matrix).invert()
    c.near = d; c.far = far; c.projectionMatrix.makePerspective(cx - this.w / 2, cx + this.w / 2, cy + this.h / 2, cy - this.h / 2, d, far); c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
    return true
  }
  /** Fits the picture to the size the glass has on the screen: half size when it is small. */
  fit(px: number) { const w = px < (this.target.width < this.full[0] ? 240 : 200) ? this.full[0] / 2 : this.full[0]; if (w !== this.target.width) this.target.setSize(w, (w / this.full[0]) * this.full[1]); (this.camera.userData.soft as Soft).stray = w === this.full[0] ? 0.8 : 3 }
  draw(gl: THREE.WebGLRenderer, scene: THREE.Scene) {
    const was = gl.getRenderTarget(), shadows = gl.shadowMap.autoUpdate, due = gl.shadowMap.needsUpdate, auto = scene.matrixWorldAutoUpdate
    // a shadow map that is due waits for the main picture, which has every part in it
    gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = false; scene.matrixWorldAutoUpdate = false
    gl.setRenderTarget(this.target); gl.state.buffers.depth.setMask(true); const t = performance.now(); gl.clear(); gl.render(scene, this.camera); Object.assign(this.cost, { n: this.cost.n + 1, calls: gl.info.render.calls, triangles: gl.info.render.triangles, ms: performance.now() - t })
    gl.setRenderTarget(was); gl.shadowMap.autoUpdate = shadows; gl.shadowMap.needsUpdate = due; scene.matrixWorldAutoUpdate = auto
  }
  dispose() { this.target.dispose() }
}
/** Texture coordinates for the glass: the picture is seen from behind it, so left and right change places. */
export function glassUV(g: THREE.BufferGeometry, w: number, h: number) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) { uv[i * 2] = 0.5 - p.getX(i) / w; uv[i * 2 + 1] = 0.5 + p.getY(i) / h }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g
}
