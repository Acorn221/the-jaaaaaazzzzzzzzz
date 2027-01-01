/** The wiring inside a door. It sits in the door's own group (body/doors/Door.tsx), so it swings with it, and is fetched only once a door's inside or the wiring can be seen. */
import { use } from 'react'
import { built } from '../../../perf/build'
import { useNeed } from '../../../perf/needs'
import { Stage } from '../../../perf/stage'
import { useWiring } from '../../../ui/wiring/state'
import { plastic } from '../kit'

const SHAPE = { F: 'doorWires', R: 'rearDoorWires' } as const
function Wires({ w }: { w: 'F' | 'R' }) { return <mesh name="door-wires" geometry={use(built(SHAPE[w])).s} material={plastic} raycast={() => {}} /> }
export function DoorWires({ w }: { w: 'F' | 'R' }) { const doors = useNeed('doors'), wiring = useWiring(q => q.on); return <Stage step={Infinity} need={doors || wiring} shapes={[SHAPE[w]]}><Wires w={w} /></Stage> }
function InMirror() { return <mesh name="mirror-wires" geometry={use(built('doorWires')).m} material={plastic} raycast={() => {}} /> }
/** The indicator repeater's lead: in the mirror's own group, so it comes off with it. */
export function MirrorWires() { const doors = useNeed('doors'), wiring = useWiring(q => q.on); return <Stage step={Infinity} need={doors || wiring} shapes={['doorWires']}><InMirror /></Stage> }
