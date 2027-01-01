/** Exhaust side: materials of the heat shield and the heat-stained pipe. Also the engine's own plastics. Shapes in shieldShape.ts. */
import * as THREE from 'three'

/** Clean stainless; the colour comes from `stain`. */
export const stainless = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.34, metalness: 0.88 })
export const shieldMat = new THREE.MeshStandardMaterial({ color: '#a6abae', roughness: 0.4, metalness: 0.85, side: THREE.DoubleSide })
export const fillerMat = new THREE.MeshStandardMaterial({ color: '#3b3e41', roughness: 0.7 })
export const orange = new THREE.MeshStandardMaterial({ color: '#f5611a', roughness: 0.42 })
