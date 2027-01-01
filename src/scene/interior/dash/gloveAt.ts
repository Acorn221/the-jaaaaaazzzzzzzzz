import * as THREE from 'three'
import { face, FACE_ROWS, type V3 } from './form'
/* Where the glovebox's lid turns and its box is laid down: shared by the shapes (glovebox.ts) and the scene (Glovebox.tsx). */
/** Outer end of the opening, and the inner end below the grey panel's foot */
export const OUT = -0.5635, LOW = -0.0715
/** Point `d` behind the face at a row and distance across. */
export const deep = (v: number, z: number, d: number): V3 => {
  const [x, y] = face(v, z), a = face(Math.max(0, v - 0.05), z), b = face(Math.min(FACE_ROWS, v + 0.05), z), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - ((b[1] - a[1]) / l) * d, y + ((b[0] - a[0]) / l) * d, z]
}
/** Hinge line at the foot of the lid, from the inner end to the outer one. The lid's foot runs down towards the door, and so does the line. EST */
export const HINGE = (() => { const a = new THREE.Vector3(...deep(10.7, LOW, 0.006)), b = new THREE.Vector3(...deep(10.7, OUT, 0.006)); return { at: a, axis: b.clone().sub(a).normalize() } })()
/** How far the lid swings, until the stops on its stays meet the dash. EST: about level in the manual's drawings */
export const LID_SWING = 1.78
/** Where the inner box is laid: how far back, how high it is carried over the open lid, and how far down on the passenger's seat. EST */
export const BOX_REST: [number, number, number] = [-0.46, 0.05, -0.118]
