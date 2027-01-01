import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { HorizontalBlurShader } from 'three/examples/jsm/shaders/HorizontalBlurShader.js'
import { VerticalBlurShader } from 'three/examples/jsm/shaders/VerticalBlurShader.js'

/** The soft shadow of the car on the floor, seen by a camera that looks up from below. After drei's ContactShadows, which draws
    without a depth test: there each spot takes its shade from the part drawn last, often the roof, and comes out pale. Here the
    part nearest the floor wins. It leaves the scene's own hooks alone, since perf/Perf.tsx works out all positions in one.
    `frames` pictures are drawn after each React render, as in drei. */
export function GroundShadow({ y, size, blur, near, far, resolution, frames }: { y: number; size: number; blur: number; near: number; far: number; resolution: number; frames: number }) {
  const { gl, scene } = useThree(), group = useRef<THREE.Group>(null!), eye = useRef<THREE.OrthographicCamera>(null!)
  const s = useMemo(() => {
    const target = () => { const t = new THREE.WebGLRenderTarget(resolution, resolution); t.texture.generateMipmaps = false; return t }
    const plane = new THREE.PlaneGeometry(size, size).rotateX(Math.PI / 2), depth = new THREE.MeshDepthMaterial()
    // darker the nearer a part is to the floor
    depth.onBeforeCompile = p => { p.fragmentShader = p.fragmentShader.replace('vec4( vec3( 1.0 - fragCoordZ ), opacity );', 'vec4( vec3( 0.0 ), 1.0 - fragCoordZ );') }
    const across = new THREE.ShaderMaterial(HorizontalBlurShader), down = new THREE.ShaderMaterial(VerticalBlurShader); across.depthTest = down.depthTest = false
    return { a: target(), b: target(), plane, depth, across, down, sheet: new THREE.Mesh(plane) }
  }, [size, resolution])
  useEffect(() => () => { s.a.dispose(); s.b.dispose(); s.plane.dispose(); s.depth.dispose(); s.across.dispose(); s.down.dispose() }, [s])
  const smear = (by: number) => {
    s.sheet.material = s.across; s.across.uniforms.tDiffuse.value = s.a.texture; s.across.uniforms.h.value = by / 256; gl.setRenderTarget(s.b); gl.render(s.sheet, eye.current)
    s.sheet.material = s.down; s.down.uniforms.tDiffuse.value = s.b.texture; s.down.uniforms.v.value = by / 256; gl.setRenderTarget(s.a); gl.render(s.sheet, eye.current)
  }
  let count = 0
  useFrame(() => {
    if (count >= frames) return
    count++
    const back = scene.background, over = scene.overrideMaterial
    group.current.visible = false; scene.background = null; scene.overrideMaterial = s.depth
    gl.setRenderTarget(s.a); gl.render(scene, eye.current); smear(blur); smear(blur * 0.4); gl.setRenderTarget(null)
    group.current.visible = true; scene.overrideMaterial = over; scene.background = back
  })
  return (
    <group ref={group} position={[0, y, 0]} rotation-x={Math.PI / 2}>
      <mesh geometry={s.plane} scale={[1, -1, 1]} rotation={[-Math.PI / 2, 0, 0]}><meshBasicMaterial transparent map={s.a.texture} depthWrite={false} /></mesh>
      <orthographicCamera ref={eye} args={[-size / 2, size / 2, size / 2, -size / 2, near, far]} />
    </group>
  )
}
