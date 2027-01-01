import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { SurfaceStandard } from './surface'

const tarmac = new SurfaceStandard({ color: '#5a5a59', roughness: 0.92 }, { tile: 0.24, bump: 0.45, rough: 0.1, tint: 0.34, macro: [17, 0.16], always: true })
const lineMat = new SurfaceStandard({ color: '#d6d6cd', roughness: 0.8 }, { tile: 0.5, bump: 0.3, tint: 0.45, macro: [1.7, 0.25] })
const kerbMat = new SurfaceStandard({ color: '#a3a29c', roughness: 0.95 }, { tile: 0.3, bump: 0.4, tint: 0.2, macro: [2, 0.2] })
const grass = new SurfaceStandard({ color: '#5d7440', roughness: 1 }, { tile: 0.5, bump: 0.9, tint: 0.6, macro: [3, 0.35] })
const bark = new SurfaceStandard({ color: '#5d4d3e', roughness: 1 }, { tile: 0.4, bump: 0.8, tint: 0.4 })
const leaf = new SurfaceStandard({ color: '#4d6b36', roughness: 0.95 }, { tile: 0.9, bump: 1.1, tint: 0.9, macro: [2.4, 0.4], always: true })
const brick = new SurfaceStandard({ color: '#8d6250', roughness: 0.95 }, { tile: 1.2, bump: 0.3, tint: 0.25, macro: [9, 0.2] })
const cladding = new SurfaceStandard({ color: '#c3c7c8', roughness: 0.6, metalness: 0.2 }, { tile: 2, macro: [12, 0.1] })
const post = new SurfaceStandard({ color: '#777d82', roughness: 0.5, metalness: 0.7 }, { tile: 0.2, rough: 0.1 })
const orange = new THREE.MeshStandardMaterial({ color: '#e2572b', roughness: 0.6 }), white = new THREE.MeshStandardMaterial({ color: '#f3f3f0', roughness: 0.5 })

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z)
/** A crown of overlapping leaf masses with a ragged outline. */
function crown() {
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  const parts = Array.from({ length: 11 }, (_, i) => {
    const g = new THREE.IcosahedronGeometry(0.75 + r() * 0.5, 4), p = g.attributes.position, a = i * 2.4, q = i ? 0.9 + r() * 0.4 : 0
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), f = 1 + 0.13 * Math.sin(x * 9 + i) * Math.sin(y * 11) * Math.sin(z * 8 + i) + 0.07 * Math.sin(x * 23) * Math.sin(y * 21 + z * 19)
      p.setXYZ(k, x * f, y * f * 0.85, z * f)
    }
    g.computeVertexNormals(); return g.translate(Math.cos(a) * q, 3.1 + r() * 1.9 + (i ? 0 : 0.6), Math.sin(a) * q)
  })
  return mergeGeometries(parts)!
}
function Many({ g, m, at, cast = true }: { g: THREE.BufferGeometry; m: THREE.Material; at: THREE.Matrix4[]; cast?: boolean }) {
  const mesh = useMemo(() => { const i = new THREE.InstancedMesh(g, m, at.length); at.forEach((x, k) => i.setMatrixAt(k, x)); i.castShadow = cast; i.receiveShadow = true; i.computeBoundingSphere(); return i }, [g, m, at, cast])
  return <primitive object={mesh} />
}

/** A supermarket car park, the natural habitat. */
export function CarPark({ night }: { night: boolean }) {
  const s = useMemo(() => {
    const lines: THREE.Matrix4[] = [], kerbs: THREE.Matrix4[] = [], trees: THREE.Matrix4[] = [], posts: THREE.Matrix4[] = [], pools: THREE.Matrix4[] = [], cones: THREE.Matrix4[] = []
    const at = (x: number, y: number, z: number, sx = 1, sy = sx, sz = sx, turn = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(sx, sy, sz))
    for (let row = -4; row <= 4; row++) {
      if (row === 0) continue
      const z = row * 17 + (row > 0 ? -6 : 6)
      for (let i = -22; i <= 22; i++) for (const k of [-1, 1]) lines.push(at(i * 2.5, 0.003, z + k * 2.45, 0.1, 1, 4.7))
      lines.push(at(0, 0.003, z, 110, 1, 0.1))
      for (const sx of [-1, 1]) {
        kerbs.push(at(sx * 58, 0, z))
        trees.push(at(sx * 58, 0, z - 2, 1 + ((row * 7 + 40) % 5) * 0.09, undefined, undefined, row), at(sx * 58, 0, z + 2.4, 0.9 + ((row * 3 + 40) % 5) * 0.1, undefined, undefined, row * 2.3))
      }
      for (const x of [-37.5, -12.5, 12.5, 37.5]) { posts.push(at(x, 0, z)); pools.push(at(x, 0.012, z, 9)) }
    }
    for (let i = 0; i < 9; i++) cones.push(at(14 + i * 6, 0, i % 2 ? 1.6 : -1.6))
    // hedge and trees round the edge, so the tarmac ends somewhere
    for (let i = -8; i <= 8; i++) for (const k of [-1, 1]) trees.push(at(i * 11 + k * 3, 0, k * 84 + ((i * 7 + 90) % 5), 1.3 + ((i * 5 + 60) % 4) * 0.15, undefined, undefined, i))
    return {
      lines, kerbs, trees, posts, pools, cones,
      line: box(1, 0.004, 1), kerb: box(4, 0.15, 10, 0, 0.075), turf: box(3.7, 0.05, 9.7, 0, 0.15), trunk: new THREE.CylinderGeometry(0.09, 0.16, 3, 10).translate(0, 1.5, 0), crown: crown(),
      column: mergeGeometries([new THREE.CylinderGeometry(0.05, 0.08, 6, 12).translate(0, 3, 0), box(1.9, 0.05, 0.06, 0, 5.98), box(0.5, 0.07, 0.2, 0.95, 6), box(0.5, 0.07, 0.2, -0.95, 6), new THREE.CylinderGeometry(0.2, 0.2, 0.5, 16).translate(0, 0.25, 0)])!,
      heads: mergeGeometries([box(0.42, 0.02, 0.15, 0.95, 5.955), box(0.42, 0.02, 0.15, -0.95, 5.955)])!,
      pool: new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
      cone: mergeGeometries([new THREE.ConeGeometry(0.13, 0.5, 24).translate(0, 0.27, 0), box(0.32, 0.03, 0.32, 0, 0.015)])!, band: new THREE.CylinderGeometry(0.067, 0.09, 0.09, 24).translate(0, 0.3, 0),
      hedge: mergeGeometries([box(190, 1.5, 1.2, 0, 0.75, 79), box(190, 1.5, 1.2, 0, 0.75, -79), box(1.2, 1.5, 158, -95, 0.75)])!,
    }
  }, [])
  const lamp = useMemo(() => new THREE.MeshStandardMaterial({ color: '#dddddd', emissive: '#ffd49a' }), [])
  lamp.emissiveIntensity = night ? 9 : 0
  const glow = useMemo(() => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4( position, 1.0 ); }',
    fragmentShader: 'varying vec2 v; void main(){ float r = dot( v, v ), k = max( 0.0, 1.0 - r ); gl_FragColor = vec4( vec3( 1.0, 0.72, 0.42 ) * 0.17 * k * k / ( 0.35 + r ), 1.0 ); }' }), [])
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={tarmac}><planeGeometry args={[900, 900]} /></mesh>
      <Many g={s.line} m={lineMat} at={s.lines} cast={false} />
      <Many g={s.kerb} m={kerbMat} at={s.kerbs} /><Many g={s.turf} m={grass} at={s.kerbs} />
      <Many g={s.trunk} m={bark} at={s.trees} /><Many g={s.crown} m={leaf} at={s.trees} />
      <Many g={s.column} m={post} at={s.posts} /><Many g={s.heads} m={lamp} at={s.posts} cast={false} />
      {night && <Many g={s.pool} m={glow} at={s.pools} cast={false} />}
      <Many g={s.cone} m={orange} at={s.cones} /><Many g={s.band} m={white} at={s.cones} />
      <mesh geometry={s.hedge} material={leaf} />
      {/* the shop: brick plinth, pale cladding, glazed entrance */}
      <group position={[104, 0, 0]}>
        <mesh material={brick} position={[0, 1.2, 0]}><boxGeometry args={[14, 2.4, 90]} /></mesh>
        <mesh material={cladding} position={[0, 4.6, 0]}><boxGeometry args={[14.6, 4.4, 91]} /></mesh>
        <mesh position={[-7.1, 1.6, 0]}><boxGeometry args={[0.2, 2.8, 26]} /><meshStandardMaterial color="#26343c" roughness={0.1} metalness={0.3} emissive="#ffe2b4" emissiveIntensity={night ? 1.1 : 0.04} /></mesh>
        <mesh position={[-7.5, 4.6, 0]}><boxGeometry args={[0.2, 1.5, 22]} /><meshStandardMaterial color="#2f6b45" roughness={0.5} emissive="#2f6b45" emissiveIntensity={night ? 0.8 : 0} /></mesh>
      </group>
    </group>
  )
}
