import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useUI } from '../../store'
import { M } from '../mats'
import { jackMarks, jackTabs, trolleyMarks } from './jackingShapes'
import { skirtEdge } from './paint'

const mark = new THREE.MeshBasicMaterial({ color: '#ffd21f', side: THREE.DoubleSide, toneMapped: false })
/** The steel always shows. The yellow marks are not on a real car: they show only when switched on under More, or with their own card open. With one of the two cards open, only its own marks show: arrows for the sills, rings for a trolley jack. */
export function Jacking() {
  const g = useMemo(() => ({ tabs: jackTabs(), arrows: jackMarks(), rings: trolleyMarks() }), []), bare = useUI(s => s.body === 'frame'), arrows = useRef<THREE.Mesh>(null!), rings = useRef<THREE.Mesh>(null!)
  useFrame(() => { const u = useUI.getState(); const on = u.mode === 'workshop' && u.explode < 0.02, all = u.jacks, sill = u.selected === 'jackingPoints', trolley = u.selected === 'trolleyPoints'; arrows.current.visible = on && (sill || (all && !trolley)); rings.current.visible = on && (trolley || (all && !sill)) })
  return (
    <group>
      <mesh name="jacking-point" geometry={g.tabs} material={bare ? M.paint : skirtEdge} receiveShadow />
      <mesh ref={arrows} visible={false} name="jacking-mark" geometry={g.arrows} material={mark} /><mesh ref={rings} visible={false} name="trolley-mark" geometry={g.rings} material={mark} />
    </group>
  )
}
