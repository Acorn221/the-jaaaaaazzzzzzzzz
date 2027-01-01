/**
 * Runs and plugs of the wiring view, in car axes and metres. Nothing is placed here: the shapes themselves are built once more and
 * say where their runs bend (`note` in ../kit.ts). Runs on the building thread, or once when the site is built.
 */
import { ENGINE_AT } from '../../../data/layout'
import type { V3 } from '../../../geo/mech'
import { buildBodyElectrics } from '../bodyShapes'
import { buildDoorWires, buildRearDoorWires } from '../doorShapes'
import { buildFloorWires } from '../floorShapes'
import { noting, type Note } from '../kit'
import { buildGateWires, buildRearWires, buildTankWires } from '../rearShapes'
import { buildLoom } from '../loomShapes'
import { buildRoofWires } from '../roofShapes'

/** `p`: bend points, one after the other. `at`: where the plug or eyelet is. `w`: wires in the plug, by colour code. `lid`: turns with the tailgate or that door. */
export interface Line { [k: string]: string | number[] | string[] | undefined; id: string; p: number[]; at?: number[]; w?: string[]; lid?: 'boot' | 'FR' | 'FL' | 'RR' | 'RL' }
const mm = (v: V3, o: readonly number[]) => v.map((x, i) => Math.round(x + o[i] * 1000) / 1000)
const line = (o: readonly number[]) => ({ id, p, at, wires }: Note): Line => ({ id, p: p.flatMap(v => mm(v, o)), ...(at && { at: mm(at, o) }), ...(wires && { w: wires }) })
/** The doors' wiring is shaped for the right-hand door; the left one is its mirror image. */
const DOOR = (id: string, k: 'FR' | 'FL' | 'RR' | 'RL') => { const side = k[1] === 'R' ? 'right' : 'left'; return k[0] === 'R' ? (id === 'door loom' ? 'x-door-rear-' + side : id.replace('door', 'rear door') + ' ' + side) : id === 'door loom' ? (k === 'FR' ? 'x-door-driver' : 'x-door-passenger') : `${id} ${side}` }
const flip = (p: number[]) => p.map((v, i) => (i % 3 === 2 ? -v : v))
const doors = (build: () => unknown, R: 'FR' | 'RR', L: 'FL' | 'RL') => { const l = noting(build).map(line([0, 0, 0])); return [...l.map(x => ({ ...x, id: DOOR(x.id, R), lid: R })), ...l.map(x => ({ ...x, id: DOOR(x.id, L), p: flip(x.p), ...(x.at && { at: flip(x.at) }), lid: L }))] }
export const buildLines = (): Line[] => [...noting(buildLoom).map(line(ENGINE_AT)), ...[...noting(buildBodyElectrics), ...noting(buildFloorWires), ...noting(buildRearWires), ...noting(buildTankWires), ...noting(buildRoofWires)].map(line([0, 0, 0])),
  ...noting(buildGateWires).map(line([0, 0, 0])).map(l => ({ ...l, lid: 'boot' as const })), ...doors(buildDoorWires, 'FR', 'FL'), ...doors(buildRearDoorWires, 'RR', 'RL')]
