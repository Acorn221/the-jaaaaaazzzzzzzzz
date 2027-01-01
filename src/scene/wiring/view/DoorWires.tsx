/** The wiring inside a front door. It sits in the door's own group (body/doors/Door.tsx), so it swings with it, and is fetched only once a door's inside or the wiring can be seen. */
import { use } from 'react'
import { built } from '../../../perf/build'
import { useNeed } from '../../../perf/needs'
import { Stage } from '../../../perf/stage'
import { useWiring } from '../../../ui/wiring/state'
import { plastic } from '../kit'

function Wires() { return <mesh name="door-wires" geometry={use(built('doorWires')).s} material={plastic} raycast={() => {}} /> }
export function DoorWires() { const doors = useNeed('doors'), wiring = useWiring(w => w.on); return <Stage step={Infinity} need={doors || wiring} shapes={['doorWires']}><Wires /></Stage> }
