import { useFrame } from '@react-three/fiber'
import { use, useRef } from 'react'
import * as THREE from 'three'
import { COUNTER, DIFF, ENGINE_AT } from '../data/layout'
import { GEARBOX } from '../data/spec'
import { meshAngle } from '../geo/gears'
import { built } from '../perf/build'
import { useNeed } from '../perf/needs'
import { Stage } from '../perf/stage'
import { vehicle } from '../sim/vehicle'
import { useUI } from '../store'
import { Bit, pull, Pull, usePull, type Off } from './gearbox/Bit'
import { Casing, ZINC } from './gearbox/Casing'
import * as P from './gearbox/details'
import { Driveshafts } from './gearbox/Driveshafts'
import { GEARBOX_ITEMS, type ItemId } from './gearbox/items'
import * as L from './gearbox/layout'
import { CLAW, LOCK_CAM, MAGNET, PILOT, REV_PIVOT, SLAVE_SPRING, SPRING } from './gearbox/small'
import { DAMPER } from './gearbox/extras'
import { APART } from './gearbox/stack'
import { DETENT_DIR, SWITCH_AXIS } from './gearbox/face'
import { SHIFT_AT, SHIFT_N } from './gearbox/trace'
import { M } from './mats'
import { Part } from './Part'

type G = THREE.Group
const T = GEARBOX.teeth, [RA, RB] = GEARBOX.reverse, [FA, FB] = GEARBOX.final
const EX = { fly: [0, 0, -0.07], clutch: [0, 0, -0.17] } as Record<string, [number, number, number]>
const FORK = M.steel.clone(); FORK.color.set('#b8ab98'); FORK.roughness = 0.5; FORK.metalness = 0.35 // PHOTO: light tan pressed steel, about (163, 151, 135). Only the release fork; the parts inside the gearbox are dark neutral steel
const GREEN = M.rubber.clone(), YELLOW = M.rubber.clone() // PHOTO: plastic oil gutter and speedometer drive gear
GREEN.color.set('#b4cdaa'); YELLOW.color.set('#e2da93'); GREEN.roughness = YELLOW.roughness = 0.4
const HOT = new THREE.Color('#ff9a1c')
/** Each pair owns its materials, so the pair carrying the drive can glow. */
const pairMat = (a: THREE.MeshStandardMaterial, b: THREE.MeshStandardMaterial) => [a, b].map(m => { const c = m.clone(); c.emissive.copy(HOT); c.emissiveIntensity = 0; return c })
const PAIRS = [...T, 0].map(() => pairMat(M.shaftMain, M.shaftCounter)) // index 5 = reverse

type Bits = [THREE.BufferGeometry, THREE.Material][]
/** Parts of the gearbox that count as looked at when chosen, so that they are drawn even behind a closed casing. */
const INNER = new Set<string>([...Object.keys(GEARBOX_ITEMS), 'mainshaft', 'countershaft', 'synchro', 'diff'])
const SLAVE_R = Math.hypot(...P.SLAVE_XY) / 1000, REL_Z = L.REL_Z, REL_TRAVEL = 0.0085
const GATE_OF: Record<number, 'A' | 'B' | 'C'> = { 1: 'A', 2: 'A', 3: 'B', 4: 'B', 5: 'C', [-1]: 'C' }
const PUSH: Record<number, number> = { 1: 1, 2: -1, 3: 1, 4: -1, 5: 1, [-1]: -1 }
const FINGERS = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6)
const SLEEVES = [['A', L.SYNC.a], ['B', L.SYNC.b], ['C', L.SYNC.c]] as const
const DISC_Z = -0.2088, FD: Off = [DAMPER.eye[0] - ENGINE_AT[0], DAMPER.eye[1] - ENGINE_AT[1], DAMPER.eye[2] - ENGINE_AT[2]]
const lerpTo = (g: THREE.Object3D, z: number, k: number) => { g.position.z += (z - g.position.z) * k }

/** Point on the slave cylinder's axis */
const at3 = (z: number): Off => [SLAVE_R * Math.cos(P.FORK_ANG), SLAVE_R * Math.sin(P.FORK_ANG), z]

/** Everything but the casing and the driveshafts. Mounted once something can show it. */
function Internals() {
  const g = use(built('gearbox')), at = g.at, inner = useRef<(G | null)[]>([]), refs = useRef<Record<string, G | null>>({}).current, tilt = useRef<(G | null)[]>([])
  const r = (k: string) => (o: G | null) => { refs[k] = o }
  const rev = useRef({ off: 0, slide: 0, gate: 0 })
  useFrame((_, dt) => {
    const ui = useUI.getState(), show = ui.casing !== 'solid' || !!ui.slice || ui.explode > 0 || pull.e > 0 || (ui.selected !== null && INNER.has(ui.selected))
    for (const o of inner.current) if (o) o.visible = show
    const v = vehicle, R = refs as Record<string, G>, k = 1 - Math.exp(-dt * 16), gearNo = v.gear, S = rev.current
    // ---- clutch ----
    const p = v.clutchPedal
    R.fly.rotation.z = R.press.rotation.z = -v.vCrank
    R.disc.rotation.z = -v.vMain
    R.disc.position.z = DISC_Z - 0.0028 * p; R.plate.position.z = -0.2125 - 0.006 * p
    R.release.position.z = REL_Z + REL_TRAVEL * p
    const push = REL_TRAVEL * p, tip = (push * (SLAVE_R - P.PIVOT_R)) / P.PIVOT_R
    R.relFork.rotation.y = push / P.PIVOT_R; R.rodSl.position.z = -tip; { const from = 0.0522 - tip, l = SLAVE_SPRING.end - from; R.slSpring.position.z = from; R.slSpring.scale.z = l / SLAVE_SPRING.rest }
    for (const f of tilt.current) if (f) f.rotation.y = 0.05 - 0.24 * p
    // ---- shafts: everything in mesh is derived from the two shaft angles, so teeth stay in step ----
    const tm = -v.vMain, idl = meshAngle(tm, RA, L.IDLER_N, L.BETA_MI), turn = (2 * Math.PI) / RB // the idler turns with the mainshaft only while its teeth are in it
    // In reverse the countershaft, with everything splined to it, takes up the last fraction of a tooth so that the idler can slide in
    let gap = gearNo === -1 ? meshAngle(idl, L.IDLER_N, RB, L.BETA_IC) - v.vCounter - S.off : -S.off; if (gearNo === -1) gap -= turn * Math.round(gap / turn)
    S.off += gap * (gearNo === -1 && S.slide > 0.6 ? 1 : k)
    const tc = v.vCounter + S.off
    R.main.rotation.z = tm; R.counter.rotation.z = tc
    for (let i = 0; i < 5; i++) {
      const [a, b] = T[i]
      if (i < 2) R['free' + i].rotation.z = meshAngle(tm, a, b, L.BETA)
      else R['free' + i].rotation.z = meshAngle(tc, b, a, L.BETA + Math.PI)
      const hot = gearNo === i + 1 ? 0.5 : 0
      for (const m of PAIRS[i]) m.emissiveIntensity += (hot - m.emissiveIntensity) * k
    }
    // ---- reverse: the idler slides in between the mainshaft's straight teeth and those on the 1st/2nd sleeve ----
    S.slide += ((gearNo === -1 ? 1 : 0) - S.slide) * k
    if (L.IDLER_OUT + (L.REV_Z - L.IDLER_OUT) * S.slide + L.IDLER_W / 2 > L.REV_SPUR[1]) R.idler.rotation.z = idl
    R.idler.position.z = L.IDLER_OUT + (L.REV_Z - L.IDLER_OUT) * S.slide; R.revFork.rotation.y = Math.asin((R.idler.position.z + CLAW - REV_PIVOT.z) / REV_PIVOT.reach)
    for (const m of PAIRS[5]) m.emissiveIntensity += ((gearNo === -1 ? 0.5 : 0) - m.emissiveIntensity) * k
    // ---- synchro sleeves ----
    const Y = L.SYNC, D = L.TRAVEL
    lerpTo(R.slA, Y.a.z + (gearNo === 1 ? D : gearNo === 2 ? -D : 0), k); lerpTo(R.slB, Y.b.z + (gearNo === 3 ? D : gearNo === 4 ? -D : 0), k); lerpTo(R.slC, Y.c.z + (gearNo === 5 ? D : gearNo === -1 ? -D : 0), k)
    for (const [n, y] of SLEEVES) { R['rd' + n].position.z = R['sl' + n].position.z; R['pc' + n].position.z = L.SHIFT_Z + R['sl' + n].position.z - y.z }
    // the lever slides along its shaft to choose a rod, then turns to push it
    const n = GATE_OF[gearNo], want = n ? L.GATE[n] : S.gate
    if (n) S.gate = want
    const moved = R.shift.rotation.y; R.shift.position.y += (want - R.shift.position.y) * Math.min(1, k * 2)
    R.shift.rotation.y = moved + (-(PUSH[gearNo] ?? 0) * D / L.ARM_R - moved) * k; R.lock.position.y = R.shift.position.y; R.arm.position.y = R.shift.position.y; R.arm.rotation.y = R.shift.rotation.y
    R.spring.scale.y = (SPRING.rest - 0.0018 - R.shift.position.y) / (SPRING.rest - 0.0018); R.spring.position.y = SPRING.top - (SPRING.rest - R.shift.position.y) / 2
    R.turret.visible = R.clips.visible = ui.casing !== 'off' // it pivots on the cover, which goes with the casing
    R.select.rotation.x = -(R.shift.position.y / 0.032)
    R.vss.rotation.y = (v.vWheel[0] + v.vWheel[1]) / 2 * 2
    R.spA.rotation.z = tc; R.spB.rotation.z = R.spC.rotation.z = tm
    // ---- differential ----
    const ringA = meshAngle(tc, FA, FB, L.BETA_D), split = (v.vWheel[0] - v.vWheel[1]) / 2
    R.diff.rotation.z = ringA
    R.sideL.rotation.z = -split; R.sideR.rotation.z = split // relative to the carrier
    const sp = (split * L.BEVEL.nSide) / L.BEVEL.nSpider
    R.spU.rotation.y = sp; R.spD.rotation.y = -sp
  })
  const pm = (i: number, s: 0 | 1) => PAIRS[i][s]
  /** One part: its meshes, and its place in the pulled-apart stack. */
  const bit = (id: ItemId, m: Bits, off: Off = [0, 0, (at as Partial<Record<ItemId, number>>)[id] ?? 0], label: Off = [0, 0, 0], tag = true) => (
    <Bit key={id} id={id} off={off} label={label} tag={tag}>{m.map(([geo, mat], i) => <mesh key={i} geometry={geo} material={mat} castShadow receiveShadow />)}</Bit>
  )
  const free = (id: ItemId, i: number, main: boolean) => <group key={i} ref={r('free' + i)} position={[0, 0, L.PLANE[i]]}>{bit(id, [[main ? g.pairs[i].main : g.pairs[i].counter, pm(i, main ? 0 : 1)]])}</group>
  const fixed = (id: ItemId, i: number) => <group key={i} position={[0, 0, L.PLANE[i]]}>{bit(id, [[g.pairs[i].counter, pm(i, 1)]])}</group>
  const onMain = (i: number) => <mesh position={[0, 0, L.PLANE[i]]} geometry={g.pairs[i].main} material={pm(i, 0)} castShadow receiveShadow />
  const sleeve = (n: 'A' | 'B' | 'C', z: number, id: ItemId) => (
    <group ref={r('sl' + n)} position={[0, 0, z]}><group ref={r('sp' + n)}>{bit(id, n === 'A' ? [[g.sleeveA, M.sync], [g.revTeeth, pm(5, 1)]] : [[g[`sleeve${n}`], M.sync]])}</group></group>
  )
  /** Rod, fork and shift piece slide together, and with their sleeve. */
  const rail = (n: 'A' | 'B' | 'C', z: number, c: [number, number], ang: number, id: ItemId, off: Off) => {
    const body = <><group ref={r('rd' + n)} position={[0, 0, z]}><group position={[c[0], c[1], 0]} rotation={[0, 0, ang]}><mesh geometry={g[`fork${n}`]} material={M.iron} castShadow /></group><mesh geometry={g[`rod${n}`]} material={M.steel} position={[L.ROD_XY[n][0], L.ROD_XY[n][1], 0]} castShadow /></group></>
    const label: Off = [L.ROD_XY[n][0], L.ROD_XY[n][1], z]
    return n === 'C' ? <Bit id={id} off={off} label={label}>{body}</Bit> : <Bit id={id} off={off} label={label}>{body}<group ref={r('pc' + n)}><mesh geometry={g[`piece${n}`]} material={M.iron} castShadow /></group></Bit>
  }
  const s = g.s, br = s.brg, cage = (b: { steel: THREE.BufferGeometry; cage: THREE.BufferGeometry; seal?: THREE.BufferGeometry }): Bits => [[b.steel, M.steel], [b.cage, M.steelDark], ...(b.seal ? [[b.seal, M.rubber] as Bits[number]] : [])], hide = (i: number) => (o: G | null) => { inner.current[i] = o }
  const OUT_C: Off = [0.075, 0.03, 0], lift = (y: number): Off => [0, y, 0], sen = (k: number): Off => [SWITCH_AXIS[0] * k, SWITCH_AXIS[1] * k, 0]
  return (
    <>
      <Part id="flywheel" explode={EX.fly} label={[0, 0.15, -0.195]}>
        <group ref={r('fly')}>
          <mesh geometry={g.flywheel} material={M.iron} castShadow receiveShadow /><mesh geometry={g.ringGear} material={M.steelDark} castShadow /><mesh geometry={g.crankBolts} material={M.steel} />
          {bit('gbFlywheelPin', [[g.pins, M.steel]], [0, 0, -0.02], [0.105, 0, -0.205])}
          {bit('gbPilotBearing', cage({ steel: g.pilot.steel, cage: g.pilot.cage }), [0, 0, 0.055], [0, 0, PILOT.z])}
        </group>
      </Part>
      <Part id="clutch" explode={EX.clutch} label={[0, 0.12, -0.22]}>
        <group ref={r('disc')}>
          <mesh geometry={g.disc.lining} material={M.rust} castShadow receiveShadow /><mesh geometry={g.disc.rivets} material={M.brass} /><mesh geometry={g.disc.steel} material={M.steelDark} castShadow /><mesh geometry={g.disc.springs} material={M.steel} />
        </group>
        <group ref={r('press')}>
          <group ref={r('plate')}><mesh geometry={g.pressure} material={M.iron} castShadow /></group>
          <mesh geometry={g.cover} material={M.steelDark} castShadow />
          {FINGERS.map((a, i) => (
            <group key={i} rotation={[0, 0, a]}><group ref={o => { tilt.current[i] = o }} position={[0.071, 0, -0.2285]}><mesh geometry={g.finger} material={M.steel} /></group></group>
          ))}
        </group>
        <group ref={r('release')}>{bit('gbReleaseBearing', [[g.release.steel, M.steelDark], [g.release.dark, M.rubber], [g.release.sleeve, M.rust]], [0, 0, -0.02])}</group>
        <group rotation={[0, 0, P.FORK_ANG]}>
          <group position={[P.PIVOT_R, 0, REL_Z - 0.0095]} ref={r('relFork')}>{bit('gbReleaseFork', [[g.relFork, FORK]], [0, 0, -0.04])}{bit('gbReleaseSpring', [[g.pivot.spring, M.steel]], [0, 0, -0.055])}</group>
          {bit('gbReleaseForkBolt', [[g.pivot.bolt, M.steelDark]], [0, 0, -0.07], [P.PIVOT_R, 0, REL_Z])}
          <group position={[SLAVE_R, 0, REL_Z - 0.0072]}>
            <group ref={r('rodSl')}>
              {bit('gbSlaveCup', [[g.slaveIn.cup, M.rubber]], [0, 0, -0.079], [0, 0, 0.05])}{bit('gbSlavePiston', [[g.slaveIn.piston, M.alu]], [0, 0, -0.083], [0, 0, 0.04])}{bit('gbPushRod', [[g.slaveIn.rod, M.steel]], [0, 0, -0.107], [0, 0, 0.02])}
            </group>
            {bit('gbSlaveBoot', [[g.slaveIn.boot, M.rubber]], [0, 0, -0.077], [0, 0, 0.012])}
            <Bit id="gbSlaveSpring" off={[0, 0, -0.075]} label={[0, 0, 0.07]}><group ref={r('slSpring')}><mesh geometry={g.slaveIn.spring} material={M.steel} /></group></Bit>
          </group>
        </group>
        {bit('gbSlaveBody', [[g.slave.body, M.alu], [g.slave.fittings, M.cap]], [0, 0, 0], [...at3(-0.17)])}{bit('gbForkBoot', [[g.slave.boot, M.rubber]], [0, 0, -0.02], [...at3(-0.28)])}
        {bit('gbSlaveUnion', [[g.slave.union, M.cap]], [0, 0, 0.05], [...at3(-0.13)])}{bit('gbSlaveORing', [[g.slave.oring, M.rubber]], [0, 0, 0.03], [...at3(-0.146)])}{bit('gbRollPin', [[g.slave.pins, M.steel]], [0, -0.05, 0], [...at3(-0.149)])}
        {bit('gbBleeder', [[g.slave.bleeder, M.cap]], [0, 0.03, 0], [...at3(-0.156)])}{bit('gbBleederCap', [[g.slave.cap, M.rubber]], [0, 0.05, 0], [...at3(-0.156)])}
        {bit('gbLowerPlate', [[g.lower.plate, M.steelDark]], [0, -0.05, 0.02], [0, -0.12, -0.17])}{bit('gbLowerPlateBolt', [[g.lower.bolts, M.steel]], [0, -0.05, 0.05], [0, -0.12, -0.17])}{bit('gbDowelEngine', [[g.joint, M.steelDark]], [0, 0, 0.02], [0, 0.12, -0.17])}
      </Part>

      <Part id="mainshaft" explode={[...APART.main]} label={[0, 0.05, -0.42]}>
        <group ref={hide(0)}>
          <group ref={r('main')}>
            <Bit id="gbMainshaft" label={[0, 0, -0.3]}><mesh geometry={s.shaft} material={M.steel} castShadow receiveShadow />{onMain(0)}{onMain(1)}<mesh geometry={g.revMain} material={pm(5, 0)} castShadow /></Bit>
            {bit('gbNeedle3', [[s.needle3, M.steel]])}{bit('gbRing3', [[g.ring3, M.brass]])}{bit('gbSpring3', [[g.wire3, M.steel]])}{bit('gbHub34', [[s.hub34, M.steel]])}{bit('gbSpring4', [[g.wire4, M.steel]])}{bit('gbRing4', [[g.ring4, M.brass]])}
            {bit('gbNeedle4', [[s.needle4, M.steel]])}{bit('gbCollar45', [[s.collar45, M.steelDark]])}{bit('gbNeedle5', [[s.needle5, M.steel]])}{bit('gbRing5', [[g.ring5, M.brass]])}{bit('gbSpring5', [[g.wire5, M.steel]])}{bit('gbHub5', [[s.hub5, M.steel]])}
            {bit('gbSpringR', [[g.wireR, M.steel]])}{bit('gbRingR', [[g.ringR, M.brass]])}{bit('gbCollar5', [[s.collar5, M.steelDark]])}{bit('gbWasher26', [[s.washer26, M.steel]])}{bit('gbWasher36', [[s.washer36, M.steelDark]])}
          </group>
          {free('gbGear3', 2, true)}{free('gbGear4', 3, true)}{free('gbGear5', 4, true)}{sleeve('B', L.SYNC.b.z, 'gbSleeve34')}{sleeve('C', L.SYNC.c.z, 'gbSleeve5')}
          {bit('gbSealInput', [[g.seal, M.rubber]])}{bit('gbBearingMainFront', cage(br.main))}{bit('gbConeRing', [[s.cone, M.steelDark]])}{bit('gbBearingMainRear', cage(br.rear))}{bit('gbShimMain', [[s.shimMain, M.steel]])}{bit('gbOilGuideM', [[s.guideM, ZINC]])}
          {bit('gbGutter', [[s.gutter, GREEN]], [0.05, 0.05, at.gbOilGuideM ?? 0])}
        </group>
      </Part>
      <Pull off={APART.reverse}>
        <group ref={hide(1)}>
          <group position={[L.IDLER[0], L.IDLER[1], 0]}>
            {bit('gbIdlerShaft', [[g.idlerShaft, M.steel]], [0, 0, -0.13], [0, 0, -0.3])}
            <group ref={r('idler')}>{bit('gbIdler', [[g.idler, pm(5, 0)]], [0, 0, -0.03])}</group>
          </group>
          <group position={[REV_PIVOT.x, REV_PIVOT.y, REV_PIVOT.z]} rotation={[0, 0, REV_PIVOT.angle]}>
            <Bit id="gbReverseFork" off={[0.05, 0, 0]}><group ref={r('revFork')}><mesh geometry={g.rev.arm} material={M.iron} castShadow /></group><mesh geometry={g.rev.bracket} material={M.steelDark} castShadow /></Bit>
            {bit('gbReverseForkBolt', [[g.rev.bolts, M.steel]], [0.05, 0, -0.045], [0, 0.0125, 0.05])}
          </group>
          <group position={[LOCK_CAM.x, LOCK_CAM.y, LOCK_CAM.z]} rotation={[0, 0, LOCK_CAM.angle]}>
            {bit('gbLockCam', [[g.lock.plate, M.steelDark]], [0, 0.03, 0])}{bit('gbLockCamBolt', [[g.lock.bolts, M.steel]], [0, 0.03, -0.075])}
          </group>
          <group position={[MAGNET.x, MAGNET.y, MAGNET.z]}>{bit('gbMagnet', [[g.magnet, M.iron]], [0, -0.03, 0])}</group>
        </group>
      </Pull>
      <Part id="countershaft" explode={[...APART.counter]} label={[COUNTER[0], COUNTER[1] - 0.06, -0.4]}>
        <group ref={hide(2)} position={[COUNTER[0], COUNTER[1], 0]}>
          <group ref={r('counter')}>
            <Bit id="gbCountershaft" label={[0, 0, -0.3]}><mesh geometry={s.counter} material={M.steel} castShadow receiveShadow /><mesh geometry={g.pinion} material={M.final} position={[0, 0, L.FINAL_Z]} castShadow /></Bit>
            {bit('gbNeedle1', [[s.needle1, M.steel]])}{bit('gbDamper1', [[s.damper1, M.steelDark]])}{bit('gbRing1', [[g.ring1, M.brass]])}{bit('gbSpring1', [[g.wire1, M.steel]])}{bit('gbHub12', [[s.hub12, M.steel]])}{bit('gbSpring2', [[g.wire2, M.steel]])}{bit('gbRing2', [[g.ring2, M.brass]])}{bit('gbDamper2', [[s.damper2, M.steelDark]])}
            {bit('gbCollar2', [[s.collar2, M.steelDark]])}{bit('gbNeedle2', [[s.needle2, M.steel]])}{fixed('gbGear3c', 2)}{fixed('gbGear4c', 3)}{fixed('gbGear5c', 4)}{bit('gbWasher22', [[s.washer22, M.steelDark]])}{bit('gbLocknut', [[s.nut, M.steelDark]])}
          </group>
          {free('gbGear1', 0, false)}{free('gbGear2', 1, false)}{sleeve('A', L.SYNC.a.z, 'gbSleeve12')}
          {bit('gbOilGuideC', [[s.guideC, ZINC]])}{bit('gbNeedleCounter', cage(br.front))}{bit('gbBearingCounterIn', cage(br.inn))}{bit('gbBearingCounterOut', cage(br.out))}{bit('gbSnapRing', [[s.snap, M.steel]])}
        </group>
      </Part>
      <Part id="synchro" explode={[...APART.rods]} label={[0, 0.07, -0.43]}>
        <group ref={hide(3)}>
          {rail('A', L.SYNC.a.z, COUNTER, Math.atan2(L.ROD_A[1] - COUNTER[1], L.ROD_A[0] - COUNTER[0]), 'gbFork12', [-0.09, -0.02, 0])}{rail('B', L.SYNC.b.z, [0, 0], L.ANG_B, 'gbFork34', [0, 0, 0])}{rail('C', L.SYNC.c.z, [0, 0], L.ANG_C, 'gbFork5', OUT_C)}
          <group ref={r('pcC')}>
            {bit('gbPiece5R', [[g.pieceC, M.iron]], [OUT_C[0], OUT_C[1] + 0.06, 0], [L.ROD_XY.C[0], L.ROD_XY.C[1], 0])}
            <group position={[L.ROD_XY.C[0], L.ROD_XY.C[1], 0]}>{bit('gbWasher8', [[g.pieceBolt.washer, M.steelDark]], [OUT_C[0] + 0.025, OUT_C[1] + 0.06, 0])}{bit('gbBolt8', [[g.pieceBolt.bolt, M.steel]], [OUT_C[0] + 0.045, OUT_C[1] + 0.06, 0])}</group>
          </group>
          {(['A', 'B'] as const).map((k, i) => { const d = g.detents[k], far = i ? 0 : 0.09; return (
            <group key={k} position={[L.ROD_XY[k][0] - 0, L.ROD_XY[k][1], L.DETENT_Z[k]]} rotation={[0, 0, DETENT_DIR]}>
              {bit('gbBall', [[d.ball, M.steel]], [0.015, far, 0], [0, 0, 0], !i)}{bit('gbBallSpring', [[d.spring, M.steel]], [0.03, far, 0], [0, 0, 0], !i)}
            </group>) })}
          <group position={[SHIFT_AT[0], SHIFT_AT[1], L.SHIFT_Z]} rotation={[0, 0, -Math.atan2(SHIFT_N[0], SHIFT_N[1])]}>
            <group ref={r('arm')}>{bit('gbShiftArm', [[g.shift.finger, M.iron]], lift(0.06), [0, L.SHIFT_T0, 0])}{bit('gbWasherArm', [[g.lever.washer, M.steelDark]], [-0.025, 0.06, 0], [0, L.SHIFT_T0, 0])}{bit('gbBoltArm', [[g.lever.bolt, M.steel]], [-0.045, 0.06, 0], [0, L.SHIFT_T0, 0])}</group>
            <group ref={r('lock')}>{bit('gbInterlock', [[g.interlock, M.steelDark]], lift(0.09), [0, L.SHIFT_T0, 0])}{bit('gbSelectSpringPlate', [[g.lever.plate, M.steel]], lift(0.1), [0, L.SHIFT_T0, 0])}</group>
            <Bit id="gbSelectSpring" off={lift(0.125)}><group ref={r('spring')}><mesh geometry={g.lever.spring} material={M.steel} /></group></Bit>
            {bit('gbSelectSpringCollar', [[g.lever.collar, M.steel]], lift(0.145))}
          </group>
        </group>
        {(['A', 'B'] as const).map((k, i) => { const d = g.detents[k], far = i ? 0 : 0.09; return (
          <group key={k} position={[L.ROD_XY[k][0], L.ROD_XY[k][1], L.DETENT_Z[k]]} rotation={[0, 0, DETENT_DIR]}>
            {bit('gbWasher12', [[d.washer, M.alu]], [0.045, far, 0], [0, 0, 0], !i)}{bit('gbSetScrew', [[d.screw, M.steelDark]], [0.065, far, 0], [0, 0, 0], !i)}
          </group>) })}
        <group position={[SHIFT_AT[0], SHIFT_AT[1], L.SHIFT_Z]} rotation={[0, 0, -Math.atan2(SHIFT_N[0], SHIFT_N[1])]}>
          <group ref={r('shift')}>{bit('gbShiftLever', [[g.shift.steel, M.steel], [g.shift.weight, ZINC]], lift(0.33), [0, 0.05, 0])}{bit('gbCableWasher', [[g.cable.shiftWashers, M.steel]], lift(0.35), [0.034, 0.065, 0])}{bit('gbCotterPin', [[g.cable.shiftPin, M.steel]], lift(0.365), [0.034, 0.075, 0])}</group>
          <group ref={r('turret')}>
            <group position={[-0.006, 0.034, -0.03]} ref={r('select')}>{bit('gbSelectLever', [[g.selectLever, ZINC]], [-0.055, 0.17, 0])}{bit('gbCableWasher', [[g.cable.selectWashers, M.steel]], [-0.075, 0.17, 0], [0, 0, 0], false)}{bit('gbCotterPin', [[g.cable.selectPin, M.steel]], [-0.09, 0.17, 0], [0, 0, 0], false)}</group>
            {bit('gbDowel8', [[g.lever.dowels, M.steel]], lift(0.155))}{bit('gbSealShift', [[g.lever.seal, M.rubber]], lift(0.2))}{bit('gbDustSeal', [[g.lever.dustSeal, M.rubber]], [-0.03, 0.17, 0], [-0.02, 0.03, -0.024])}
            {bit('gbShiftLeverCover', [[g.lever.cover, M.steelDark]], [-0.08, 0.17, 0], [-0.034, 0.03, -0.034])}{bit('gbRoller', [[g.lever.roller, M.steel]], lift(0.2), [-0.006, 0.034, -0.0165])}{bit('gbRollerBolt', [[g.lever.rollerBolt, M.steelDark]], lift(0.225), [-0.006, 0.04, -0.027])}
          </group>
        </group>
      </Part>

      <Part id="diff" explode={[...APART.diff]} label={[DIFF[0], DIFF[1] + 0.1, -0.3]}>
        <group position={[DIFF[0], DIFF[1], 0]}>
          <group ref={hide(4)}>
            <group ref={r('diff')}>
              {bit('gbFinalGear', [[g.ringG, M.final]])}{bit('gbFinalBolt', [[g.ringBolts, M.steelDark]])}{bit('gbCarrier', [[g.carrier, M.aluDark]], [0, 0, 0], [0, 0, -0.24])}{bit('gbSpeedoGear', [[g.speedo, YELLOW]])}
              <group position={[0, 0, L.BEVEL.z]}>
                {bit('gbPinionShaft', [[g.pin, M.steel]], [0, 0.1, 0])}
                {/* all four cones meet at the centre of the cross pin; pulled apart, they leave through the carrier's windows */}
                <Bit id="gbSideGear" off={[0.09, 0, 0]}><group ref={r('sideR')}><mesh geometry={g.side} material={M.brass} position={[0, 0, L.BEVEL.spider]} rotation={[Math.PI, 0, 0]} /></group><group ref={r('sideL')}><mesh geometry={g.side} material={M.brass} position={[0, 0, -L.BEVEL.spider]} /></group></Bit>
                <Bit id="gbPinion" off={[-0.09, 0, 0]}><group ref={r('spU')}><mesh geometry={g.spider} material={M.steel} position={[0, L.BEVEL.side, 0]} rotation={[Math.PI / 2, 0, 0]} /></group><group ref={r('spD')}><mesh geometry={g.spider} material={M.steel} position={[0, -L.BEVEL.side, 0]} rotation={[-Math.PI / 2, 0, 0]} /></group></Bit>
              </group>
            </group>
            {bit('gbShimDiff', [[s.shimDiff, M.steel]])}
          </group>
          {bit('gbBearingDiffR', cage(br.dR))}{bit('gbBearingDiffL', cage(br.dL))}{bit('gbSealDiffR', [[g.sealR, M.rubber]])}{bit('gbSealDiffL', [[g.sealL, M.rubber]])}
        </group>
      </Part>
      <Pull off={[APART.bell[0], APART.bell[1] + 0.05, APART.bell[2]]}>
        {bit('gbVssBody', [[g.sensor.body, M.cap]], sen(0.1), [P.VSS.x, P.VSS.y, P.VSS.z])}{bit('gbVssRing', [[g.sensor.ring, M.rubber]], sen(0.075), [P.VSS.x, P.VSS.y, P.VSS.z])}{bit('gbVssBolt', [[g.sensor.bolt, M.steelDark]], sen(0.15), [P.VSS.x, P.VSS.y, P.VSS.z])}
        <group position={[P.VSS.x, P.VSS.y, P.VSS.z]} rotation={[0, 0, P.VSS.turn]}><group ref={r('vss')}>{bit('gbVssGear', [[g.vssGear, M.cap]], lift(0.045))}</group></group>
        {bit('gbVssSpring', [[g.sensor.spring, M.steel]], sen(0.025), [P.VSS.x, P.VSS.y, P.VSS.z])}{bit('gbVssWasher', [[g.sensor.washer, M.steel]], sen(0.01), [P.VSS.x, P.VSS.y, P.VSS.z])}{bit('gbVssERing', [[g.sensor.ering, M.steelDark]], sen(-0.005), [P.VSS.x, P.VSS.y, P.VSS.z])}
        <group ref={r('clips')}>{bit('gbCableClip', [[g.clips, M.steel]], [0, 0.05, 0], [-0.15, 0.13, -0.26])}</group>
        {bit('gbFluidDamper', [[g.fluid.body, M.alu], [g.fluid.eye, M.steel]], [0.05, 0.04, 0], FD)}{bit('gbFluidBracket', [[g.fluid.bracket, M.steelDark]], [0.02, 0.02, 0], FD)}{bit('gbFluidBolt', [[g.fluid.bolts, M.steel]], [0.09, 0.02, 0], FD)}{bit('gbBanjoBolt', [[g.fluid.banjo, M.steelDark]], [0, 0.07, 0], FD)}{bit('gbBanjoWasher', [[g.fluid.washers, M.alu]], [0.02, 0.055, 0], FD)}
      </Pull>
    </>
  )
}

export function Gearbox() {
  usePull()
  return <><Stage step={Infinity} need={useNeed('powertrain')} shapes={['gearbox']}><Internals /></Stage><Casing /><Driveshafts /></>
}
