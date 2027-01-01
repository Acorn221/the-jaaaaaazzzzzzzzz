import * as THREE from 'three'
import { M } from '../../mats'
/** PHOTO: neutral graphite, sampled from a 2008 1.4 SE against the radio's silver in the same light. Keep these greys free of blue: the tone mapping turns a slightly blue dark grey navy. */
const grain = (m: THREE.MeshStandardMaterial, color: string, roughness: number) => { const c = m.clone(); c.color.set(color); c.roughness = roughness; c.side = THREE.DoubleSide; return c }
/** The dash top. */
export const PAD = grain(M.dash, '#484848', 0.8)
/** The glovebox handle */
export const PADDLE = new THREE.MeshStandardMaterial({ color: '#4c4d4e', roughness: 0.6 })
