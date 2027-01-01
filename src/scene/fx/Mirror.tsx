import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, type RefObject } from 'react'
import * as THREE from 'three'
import { BlurPass } from '@react-three/drei/materials/BlurPass.js'
import { MeshReflectorMaterial } from '@react-three/drei/materials/MeshReflectorMaterial.js'

/** Aims the mirror's camera: the eye, reflected in the floor (y = 0). After drei's MeshReflectorMaterial, with one difference.
    CameraRig shifts the view sideways to keep the car beside an open panel. Seen from below, left and right are swapped, so the shift
    has to be swapped too. drei copies it as it is: the mirror's picture then ends inside the view, and its last pixels are drawn on
    as straight streaks. `map` turns a place on the floor into a place in the picture. */
export function aimMirror(eye: THREE.PerspectiveCamera, low: THREE.PerspectiveCamera, floor: THREE.Matrix4, map: THREE.Matrix4) {
  const at = new THREE.Vector3().setFromMatrixPosition(eye.matrixWorld), turn = new THREE.Matrix4().extractRotation(eye.matrixWorld)
  const to = new THREE.Vector3(0, 0, -1).applyMatrix4(turn).add(at)
  low.position.set(at.x, -at.y, at.z); low.up.set(0, 1, 0).applyMatrix4(turn); low.up.y *= -1
  low.lookAt(to.x, -to.y, to.z); low.far = eye.far; low.updateMatrixWorld()
  const p = low.projectionMatrix.copy(eye.projectionMatrix), e = p.elements; e[8] *= -1
  map.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(p).multiply(low.matrixWorldInverse).multiply(floor)
  // nothing below the floor may show: the near plane is laid into it (Lengyel, oblique near-plane clipping)
  const f = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0).applyMatrix4(low.matrixWorldInverse), c = new THREE.Vector4(f.normal.x, f.normal.y, f.normal.z, f.constant)
  c.multiplyScalar(2 / c.dot(new THREE.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14])))
  e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w
}
interface Look { blur: [number, number]; resolution: number; mixBlur: number; mixStrength: number; mixContrast: number; mirror: number; depthScale: number; minDepthThreshold: number; maxDepthThreshold: number }
/** The material of a mirrored floor. `floor` is the mesh that wears it: flat, at height 0. */
export function Mirror({ floor, look, map, roughness }: { floor: RefObject<THREE.Mesh>; look: Look; map: THREE.Texture; roughness: number }) {
  const gl = useThree(s => s.gl), scene = useThree(s => s.scene), camera = useThree(s => s.camera) as THREE.PerspectiveCamera
  const s = useMemo(() => {
    const { blur: [width, height], resolution, ...rest } = look, half = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType } as const
    const sharp = new THREE.WebGLRenderTarget(resolution, resolution, half), soft = new THREE.WebGLRenderTarget(resolution, resolution, half), depth = sharp.depthTexture = new THREE.DepthTexture(resolution, resolution)
    depth.format = THREE.DepthFormat; depth.type = THREE.UnsignedShortType
    const { minDepthThreshold, maxDepthThreshold, depthScale } = look, depthToBlurRatioBias = 0.25, textureMatrix = new THREE.Matrix4()
    const pass = new BlurPass({ gl, resolution, width, height, minDepthThreshold, maxDepthThreshold, depthScale, depthToBlurRatioBias }), m = new MeshReflectorMaterial()
    Object.assign(m, rest, { depthToBlurRatioBias, distortion: 1, hasBlur: true, textureMatrix, tDiffuse: sharp.texture, tDepth: depth, tDiffuseBlur: soft.texture, map, roughness, metalness: 0, transparent: true })
    m.defines = { ...m.defines, USE_BLUR: '', USE_DEPTH: '' }
    return { sharp, soft, pass, m, textureMatrix, low: new THREE.PerspectiveCamera() }
  }, [gl, look, map, roughness])
  useEffect(() => () => { s.sharp.dispose(); s.sharp.depthTexture?.dispose(); s.soft.dispose(); s.pass.renderTargetA.dispose(); s.pass.renderTargetB.dispose(); s.m.dispose() }, [s])
  useFrame(() => {
    const f = floor.current; if (camera.matrixWorld.elements[13] < 0) return // from below there is nothing to mirror
    const xr = gl.xr.enabled, auto = gl.shadowMap.autoUpdate
    f.visible = false; aimMirror(camera, s.low, f.matrixWorld, s.textureMatrix); gl.xr.enabled = false; gl.shadowMap.autoUpdate = false
    gl.setRenderTarget(s.sharp); gl.state.buffers.depth.setMask(true); if (!gl.autoClear) gl.clear()
    gl.render(scene, s.low); s.pass.render(gl, s.sharp, s.soft)
    gl.xr.enabled = xr; gl.shadowMap.autoUpdate = auto; f.visible = true; gl.setRenderTarget(null)
  })
  return <primitive object={s.m} attach="material" />
}
