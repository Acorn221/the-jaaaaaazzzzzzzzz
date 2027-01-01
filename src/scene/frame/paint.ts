import * as THREE from 'three'
import { CAR } from '../../data/spec'
import { SurfaceStandard } from '../fx/surface'

/** Inside of the shell: body colour without the clear coat's shine. EST. */
export const inside = new SurfaceStandard({ color: new THREE.Color(CAR.paint).lerp(new THREE.Color('#8d9296'), 0.35), roughness: 0.62, metalness: 0.2, side: THREE.DoubleSide }, { tile: 0.06, bump: 0.05, rough: 0.05 })
/** Round plastic plugs under the sills. */
export const plug = new THREE.MeshStandardMaterial({ color: '#d9dad6', roughness: 0.7 })
/** The sill's welded lower edge, which shows as a strip under the painted skirt. PHOTO (2007 UK SE): body colour under road dirt and underseal; other cars are darker or paler. How dirty is JUDGED. */
export const skirtEdge = new SurfaceStandard({ color: new THREE.Color(CAR.paint).lerp(new THREE.Color('#2b2925'), 0.62), roughness: 0.92, metalness: 0, side: THREE.DoubleSide }, { tile: 0.05, bump: 0.25, rough: 0.1, outside: true })
/** Lower crossmember behind the bumper's intake. PHOTO (fl_front, m_08, m_16): painted body colour, dull, and only a faint line through the intake. How dull is JUDGED. */
export const dirty = new SurfaceStandard({ color: new THREE.Color(CAR.paint).lerp(new THREE.Color('#2b2925'), 0.6), roughness: 0.95, metalness: 0, side: THREE.DoubleSide }, { tile: 0.05, bump: 0.15, rough: 0.1 })
