/** Where the battery and fuse boxes sit, in car axes (metres). The engine bay layout may edit these: the wiring follows. */
import type { V3 } from '../../geo/mech'
import { BAY } from '../bay/layout'
/** Battery case centre comes from the bay layout; terminal posts are at its rear edge, positive inboard under a red cover [PHOTO, Gd3engine.jpg]. */
export const BATTERY = { at: BAY.battery, pos: [-0.035, BAY.batterySize[1] / 2 + 0.013, 0.07] as V3, neg: [-0.035, BAY.batterySize[1] / 2 + 0.013, -0.07] as V3 }
/** Under-bonnet fuse box: right of the car on RHD, long axis across the car, wide end inboard [MANUAL drawing]; height EST. */
export const FUSEBOX = { at: [1.37, 0.8, 0.517] as V3, size: [0.094, 0.07, 0.16] as V3 }
/** Under-dash fuse box, by the driver's right knee on RHD [MANUAL drawing]; exact position EST. */
export const DASHBOX = { at: [0.805, 0.692, 0.565] as V3 }
/** Engine control unit: far left end of the dash, upright, lower bracket level with the bottom of the dash shelf. POSITION LIKELY, not proven (research/docs-ecu.md, section 4):
    video of a right-hand-drive facelift car, Haynes as quoted by an owner and a RHD drawing agree; one older Honda drawing puts a unit beside the centre stack.
    x is EST, between the end of the shelf and the footwell trim. */
export const ECU = { at: [0.801, 0.735, -0.576] as V3 }
/** Where the engine loom goes through the bulkhead. EST */
export const GROMMET: V3 = [1.118, 0.8, -0.11]
