import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import { built } from '../../perf/build'
import { M } from '../mats'
import { pickPart } from '../find/pick'
import { Part } from '../Part'
import { SideAirbag } from './dash/Airbags'
import { cloth } from './geo'
import { DIM, HANDLE, SEAT, SLIM, WIDE } from './seats/build'
import { insertCloth, plainCloth } from './seats/fabric'
import { BACK_UP, ease, GUIDE, HINGE, LEAN, LEG_AT, RISE, solve, STRIKE_AT } from './seats/linkage'
import { advance, slideOf } from './seats/motion'
import { BAG_AT, FRONT_HEAD, FRONT_LEAN, frontLean, HEAD_AT, HEAD_UP, LOOSE, PULL, squash, WALK_AT } from './seats/pose'
import { SeatFeet } from '../missing/Small'
import { live, useSeats } from './seats/state'
import type { P2 } from './seats/upholstery'

/** Seats of the UK 1.4 SE: how they are put together and move. The shapes and their sources are in seats/build.ts. */
const PI = Math.PI, SIDES = [-1, 1] as const
const std = (color: string, roughness: number) => new THREE.MeshStandardMaterial({ color, roughness })
const thread = std('#3b3d42', 1), release = std('#b3202b', 0.5), board = cloth('carpet')

export function FrontSeats() {
  const G = use(built('seats')).front, backs = useRef<(THREE.Group | null)[]>([]), slides = useRef<(THREE.Group | null)[]>([]), last = useRef(-1)
  useFrame((_, dt) => {
    // each front seat runs forward on its rails while the rear head restraints swing past, then back: see seats/motion.ts
    SIDES.forEach((s, i) => { const g = slides.current[i]; if (g) g.position.x = slideOf(live[s < 0 ? 'L' : 'R']) })
    // the passenger seat reclines only over a folded rear seat
    const go = useSeats.getState().long && live.L.dive === 1 && live.L.run === 0 ? 1 : 0, d = Math.min(dt, 0.05) / 1.4
    live.long += Math.max(-d, Math.min(d, go - live.long))
    if (live.long !== last.current && backs.current[0]) { last.current = live.long; backs.current[0].rotation.z = frontLean(live.long) }
  })
  const lay = (e: ThreeEvent<MouseEvent>) => { if (e.delta <= 4) { e.stopPropagation(); pickPart('seats', e.object, e.point); useSeats.getState().set({ long: !useSeats.getState().long }) } }
  return (
    <Part id="seats" explode={[0, 0.5, 0]} label={[0, 1.35, DIM.z]}>
      {SIDES.map((s, i) => (
        <group key={s} position={[DIM.front[0], 0, s * DIM.z]}>
          <mesh geometry={G.rails} material={M.steelDark} /><SeatFeet s={s} />
          <group ref={g => { slides.current[i] = g }}>
          <mesh geometry={G.bar} material={M.blackPart} />
          <group position={[0, DIM.front[1], s * 0.262]} scale={[1, 1, s]}>
            <mesh geometry={G.shield} material={M.trim} /><mesh geometry={G.lever} material={M.blackPart} onClick={s < 0 ? lay : undefined} />
            {s > 0 && <mesh geometry={G.knob} material={M.blackPart} />}
          </group>
          <group position={[DIM.baseAt[0], DIM.baseAt[1], 0]} rotation={[0, 0, 0.1]}>
            <mesh geometry={G.base} material={plainCloth} castShadow receiveShadow /><mesh geometry={G.baseIn} material={insertCloth} receiveShadow /><mesh geometry={G.baseSeam} material={thread} />
          </group>
          <group ref={g => { backs.current[i] = g }} position={[DIM.pivotAt[0], DIM.pivotAt[1], 0]} rotation={[0, 0, FRONT_LEAN]}>
            <group scale={[DIM.tall, 1, 1]}>
            <mesh geometry={G.back} material={plainCloth} castShadow receiveShadow /><mesh geometry={G.backIn} material={insertCloth} receiveShadow /><mesh geometry={G.backSeam} material={thread} />
            <mesh geometry={G.panel} material={plainCloth} />
            {/* the 1.4 SE has a pocket behind the passenger only (brochure equipment list and image 13) */}
            {s < 0 && <><mesh geometry={G.pocket} material={plainCloth} /><mesh geometry={G.hem} material={plainCloth} /></>}
            </group>
            <mesh geometry={G.posts} material={M.steel} position={[-0.055, 0, 0]} />
            <group position={[FRONT_HEAD[0], FRONT_HEAD[1], 0]} rotation={[0, 0, FRONT_HEAD[2]]}><mesh geometry={G.rest} material={plainCloth} castShadow /><mesh geometry={G.restSeam} material={thread} /></group>
            <group position={BAG_AT(s)} rotation={[s * 0.1, 0, 0]} scale={[1, 1, s]}><mesh geometry={G.bag} material={M.trim} /></group>
            <group position={[-0.025, 0, 0]}><SideAirbag side={s} /></group>
            <group position={WALK_AT(s)} rotation={[0, s * 0.14, 0]} scale={[1, 1, s]}><mesh geometry={G.walk} material={M.trim} /><mesh geometry={G.walkLever} material={M.blackPart} /></group>
          </group>
          <group position={[0.0915, 0.5385, -s * 0.255]} rotation={[0, 0, -0.3]} scale={[1, 1, s]}><mesh geometry={G.stalk} material={M.steelDark} /><mesh geometry={G.buckle} material={M.blackPart} /><mesh geometry={G.slot} material={M.dark} /><mesh geometry={G.button} material={release} /></group>
          </group>
        </group>
      ))}
    </Part>
  )
}

function RearSeat({ k, w, z, out }: { k: 'L' | 'R'; w: number; z: number; out: 1 | -1 }) {
  const wide = k === 'L', G = use(built('seats'))[k]
  const base = useRef<THREE.Group>(null!), back = useRef<THREE.Group>(null!), leg = useRef<THREE.Group>(null!), rest = useRef<THREE.Group>(null!), flap = useRef<THREE.Mesh>(null!), pull = useRef<THREE.Mesh>(null!), clips = useRef<THREE.Group>(null!), spare = useRef<THREE.Group>(null!), foam = useRef<THREE.Group>(null!), last = useRef(-1)
  useFrame((_, dt) => {
    const s = live[k]
    // wait for the reclined front seat to come up before moving out from under it
    const u = useSeats.getState(), mode = u[k]; if (k !== 'L' || live.long === 0 || mode === 'flat') advance(s, mode, u.front[k], u.heads[k], Math.min(dt, 0.05))
    const now = s.dive * 2 + s.tip + s.up * 8 + s.off * 64; if (now === last.current) return
    last.current = now
    const p = solve(ease(s.dive), ease(s.tip))
    back.current.rotation.z = flap.current.rotation.z = p.back; base.current.position.set(p.pivot[0], p.pivot[1], 0); base.current.rotation.z = p.cushion
    leg.current.rotation.z = p.leg - p.cushion; foam.current.scale.y = squash(s.dive)
    // head restraint: up on its posts, then out of them; once out it lies in the boot until it is clicked again
    const out = Math.min(1, s.off * 2), boot = s.off > 0.5
    rest.current.visible = !boot; spare.current.visible = boot; rest.current.position.x = HEAD_AT[0] + HEAD_UP * s.up + PULL[k] * ease(out)
    pull.current.rotation.z = -0.5 * Math.sin(Math.PI * Math.min(1, s.dive * 3)) // handle lifts to free the side latch
    clips.current.position.y = -0.034 * Math.min(1, s.dive * 4) // the buckles are pushed down into the cushion before the back comes over them
  })
  const next = (e: ThreeEvent<MouseEvent>) => { if (e.delta <= 4) useSeats.getState().next(k) }
  const lift = (e: ThreeEvent<MouseEvent>) => { if (e.delta <= 4 && live[k].dive === 0) { e.stopPropagation(); pickPart('magic', e.object, e.point); useSeats.getState().head(k) } }
  const o = w / 2, head = <><mesh geometry={G.posts} material={M.steel} /><mesh geometry={G.rest} material={plainCloth} castShadow /><mesh geometry={G.restSeam} material={thread} /></>
  return (
    <group position={[0, 0, z]} scale={[1, 1, out]} onClick={next}>
      <group ref={base}>
        <mesh geometry={G.arms} material={M.blackPart} />
        <group position={[SEAT[0], SEAT[1], 0]}>
          <mesh geometry={G.base} material={plainCloth} castShadow receiveShadow /><mesh geometry={G.baseIn} material={insertCloth} receiveShadow /><mesh geometry={G.baseSeam} material={thread} /><mesh geometry={G.tray} material={M.blackPart} /><mesh geometry={G.cover} material={M.blackPart} receiveShadow /><mesh geometry={G.rim} material={M.steelDark} />
          <mesh geometry={G.latchBox} material={M.steelDark} /><mesh geometry={G.cable} material={M.rubber} />
          <group ref={clips}>{(wide ? [-0.03, -0.2, 0.28] : [-0.15]).map(b => <group key={b} position={[0.005, 0.052, b]} rotation={[0, 0, 0.16]}><mesh geometry={G.buckle} material={M.blackPart} /><mesh geometry={G.button} material={release} position={[0.033, 0, 0]} /></group>)}</group>
        </group>
        <group ref={leg} position={[LEG_AT[0], LEG_AT[1], G.m]}><mesh geometry={G.leg} material={M.blackPart} /><mesh geometry={G.legEnd} material={M.steelDark} /></group>
      </group>
      <group ref={back} position={[HINGE[0], HINGE[1], 0]} rotation={[0, 0, BACK_UP]}>
        <mesh geometry={G.feet} material={M.blackPart} />
        <group position={[RISE, 0, 0]}>
        <group ref={foam}><mesh geometry={G.back} material={plainCloth} castShadow receiveShadow /><mesh geometry={G.backIn} material={insertCloth} receiveShadow /><mesh geometry={G.backSeam} material={thread} /><mesh geometry={G.skirt} material={board} /></group><mesh geometry={G.latchCover} material={M.trim} /><mesh geometry={G.board} material={board} receiveShadow />
        <mesh geometry={G.latch} material={M.steelDark} /><mesh geometry={G.latchPlate} material={M.blackPart} /><mesh geometry={G.iso} material={M.steel} />
        <group position={[0.574, -0.006, HANDLE(w)]}><mesh geometry={G.bezel} material={M.trim} /><mesh ref={pull} geometry={G.pull} material={M.blackPart} position={[0.006, 0, 0]} /></group>
        <mesh geometry={G.caps} material={M.blackPart} position={[0.577, -0.024, G.m]} />
        <group ref={rest} position={[HEAD_AT[0] + HEAD_UP, HEAD_AT[1], G.m]} onClick={lift}>{head}</group>
        </group>
      </group>
      <group position={[HINGE[0], HINGE[1], 0]}><mesh geometry={G.brackets} material={M.blackPart} /><mesh geometry={G.pins} material={M.steelDark} /></group>
      <mesh geometry={G.guides} material={M.trim} position={[GUIDE[0], GUIDE[1], G.m]} />
      <mesh ref={flap} geometry={G.flap} material={board} position={[HINGE[0] - 0.055, HINGE[1] + 0.0235, 0]} receiveShadow />
      <group ref={spare} visible={false} position={[LOOSE[0], LOOSE[1], 0]} rotation={[0, 0, LOOSE[2]]} onClick={lift}>{head}</group>
      <Striker at={STRIKE_AT} z={o} />
    </group>
  )
}
/** U-shaped bar bolted to the body that the seatback latch closes on (DRAWING, Seat-back Striker page). */
function Striker({ at: [x, y], z }: { at: P2; z: number }) {
  const G = use(built('seats'))
  return <group position={[x, y, z]} rotation={[0, 0, LEAN]}><mesh geometry={G.striker} material={M.steelDark} /></group>
}

export function RearSeats() {
  const G = use(built('seats')).belt, e = DIM.rearW / 2
  return (
    <Part id="magic" explode={[0, 0.5, 0]} label={[-0.7, 1.3, 0]}>
      <RearSeat k="L" w={WIDE} z={WIDE / 2 - e} out={-1} /><RearSeat k="R" w={SLIM} z={e - SLIM / 2} out={1} />
      <mesh geometry={G.reel} material={M.trim} /><mesh geometry={G.web} material={M.dark} /><mesh geometry={G.tongue} material={M.steel} />
    </Part>
  )
}
