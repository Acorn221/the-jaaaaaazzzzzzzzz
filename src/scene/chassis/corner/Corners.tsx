/** Suspension, brakes, hubs, rear axle and wheels, all placed by the linkage solver in kin.ts. */
import { Tap } from '../../find/Tap'
import { useFrame } from '@react-three/fiber'
import { use, useMemo, useRef, type ReactNode } from 'react'
import { built, type BuilderName } from '../../../perf/build'
import { useNeed } from '../../../perf/needs'
import { Stage } from '../../../perf/stage'
import { useWiring } from '../../../ui/wiring/state'
import * as THREE from 'three'
import { vehicle } from '../../../sim/vehicle'
import { M } from '../../mats'
import { Part } from '../../Part'
import { Wheel } from '../wheel/Wheel'
import { BOOT_L, buildFront, buildHoseEnd, buildRear, buildSubframe, PAD, HOSE_END, STOP, TUBE_TOP, twistBeam, WEIGHT_TWIST, WEIGHT_Z } from './geo'
import { SHEATH_END } from '../cable'
import { brakeTravel, FULL_PULL, stepBrake } from '../../interior/console/brakeMotion'
import { Hose, HOSE_L, HOSE_OUT, HOSE_R, HOSE_RATIO, LEAD, LEAD_R, UNION, UNION_OUT } from './hose'
import { A0, ARM, BALL, CUSHION, DAMPER_TOP, FOOT_Y, FRONT, PIVOT, rackShift, REAR, ROD, solveFront, solveRear, SPRING_LOW, SPRING_TOP, strutPoint, TOP, W, type V3 } from './kin'

const SIDES = [-1, 1] as const, PI = Math.PI
/** Finishes are judged: the brochure photo is too dark behind the spokes to show more than unpainted metal. */
/** Brown rubber of the front magnetic ring (MANUAL) and the orange of the sensors' plugs (PHOTO) */
const encoderRubber = new THREE.MeshStandardMaterial({ color: '#5b3a26', roughness: 0.8 }), orange = new THREE.MeshStandardMaterial({ color: '#e8791a', roughness: 0.5 })
const cast = new THREE.MeshStandardMaterial({ color: '#73767a', metalness: 0.6, roughness: 0.62 }), lining = new THREE.MeshStandardMaterial({ color: '#4a4541', roughness: 0.95 }), wornDisc = new THREE.MeshStandardMaterial({ color: '#4b4744', metalness: 0.55, roughness: 0.55 }), rustyHat = new THREE.MeshStandardMaterial({ color: '#40352e', metalness: 0.25, roughness: 0.85 }), coated = new THREE.MeshStandardMaterial({ color: '#4a5049', roughness: 0.5, metalness: 0.35 })
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const UP = new THREE.Vector3(0, 1, 0), strutQuat = new THREE.Quaternion().setFromUnitVectors(UP, A0)
const TO_WHEEL = sub(W, BALL), FOOT = sub(strutPoint(FOOT_Y), BALL)
const d = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3()
const refs = <T,>() => ({ current: [] as T[] })
/** Stand an object on one point with its y axis towards another; returns the distance. */
function stand(o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) { d.subVectors(b, a); const l = d.length(); o.position.copy(a); o.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); return l }

/** Rack travel for the current steering angle; Chassis moves the rack rod with it. */
export const rackTravel = () => rackShift(vehicle.steer)

const a0 = new THREE.Vector3(), a1 = new THREE.Vector3(), b0 = new THREE.Vector3(), b1 = new THREE.Vector3()

/** Shapes, for perf/pageBuilders.ts */
export const cornerShapes = () => ({ f: buildFront(), r: buildRear(), s: buildSubframe(), end: buildHoseEnd() })

/** The wheel speed sensors, their rings and leads (sensors.ts) cannot be seen on the parked car. They have a shape file of their own, fetched once somebody looks where they are: perf/needs.ts, `wheelSensors`, or "Show wiring". */
const useAbs = () => { const need = useNeed('wheelSensors'), wires = useWiring(w => w.on); return need || wires }
type Sensors = ReturnType<typeof import('./sensors').buildSensors>
const Made = ({ draw }: { draw: (n: Sensors) => ReactNode }) => draw(use(built('absSensors')))
const Abs = ({ need, draw }: { need: boolean; draw: (n: Sensors) => ReactNode }) => <Stage step={Infinity} need={need} shapes={ABS}><Made draw={draw} /></Stage>
const ABS: BuilderName[] = ['absSensors']

export function Corners() {
  const made = use(built('corners')), G = useMemo(() => ({ ...made, hoses: SIDES.map(() => new Hose(HOSE_L, HOSE_R, 0.12, HOSE_RATIO)), leads: SIDES.map(() => new Hose(LEAD.length, LEAD.radius, 0.1, LEAD.ratio)), leadsR: SIDES.map(() => new Hose(LEAD_R.length, LEAD_R.radius, 0.06, LEAD_R.ratio)) }), [made]), F = G.f, R = G.r, abs = useAbs()
  const rFront = useRef(refs<Record<string, THREE.Object3D>>().current), rRear = useRef(refs<Record<string, THREE.Object3D>>().current), beam = useRef<THREE.Group>(null!), weight = useRef<THREE.Group>(null!), twist = useRef(Infinity), sprung = useRef<THREE.Group>(null!)
  const spin = useRef(refs<THREE.Object3D[]>().current), feel = useRef({ foot: 0, hand: 0 }), rest = useMemo(() => released(R), [R])
  const flat = useMemo(() => (R.beam.userData.flat ??= (() => { const p = R.beam.attributes.position, o = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) o.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3); return o })()) as Float32Array, [R]) // the beam without twist
  const fr = (i: number, k: string) => (o: THREE.Object3D | null) => { if (o) (rFront.current[i] ??= {})[k] = o }
  const rr = (i: number, k: string) => (o: THREE.Object3D | null) => { if (o) (rRear.current[i] ??= {})[k] = o }
  const turn = (i: number) => (o: THREE.Object3D | null) => { if (o) { const a = (spin.current[i] ??= []); if (!a.includes(o)) a.push(o) } }

  useFrame(({ clock }, dt) => {
    const shift = rackTravel(), B = feel.current
    B.foot += (Math.min(1, vehicle.brake * 4) - B.foot) * Math.min(1, dt * 18); B.hand = stepBrake(clock.elapsedTime).now
    for (let i = 0; i < 4; i++) for (const o of spin.current[i] ?? []) o.rotation.z = -vehicle.vWheel[i]
    sprung.current.position.y = vehicle.heave; sprung.current.rotation.set(vehicle.roll, 0, vehicle.pitch)
    const open = PAD.gap * (1 - B.foot), openR = PAD.gap * (1 - Math.max(B.foot, Math.min(1, B.hand * 1.4)))
    for (let i = 0; i < 2; i++) {
      const s = SIDES[i], p = solveFront(FRONT[i], s, vehicle, shift, 6), g = rFront.current[i]
      for (const k of ['knuckle', 'brake', 'strut', 'tie', 'wheel', 'ball']) { g[k].position.copy(p.ball); g[k].quaternion.copy(p.quat) }
      const L = p.length
      g.rod.position.y = L; g.stop.scale.y = Math.min(1, (L - 0.032 - TUBE_TOP) / STOP); // the tube squeezes it from about 60 mm of bump on
      g.upper.position.y = L; g.coil.scale.y = (L - 0.0335 - F.SEAT - 0.001) / 0.166; g.gaiter.scale.y = L - 0.03 - 0.256; g.gaiter.position.y = L - 0.03
      g.mount.position.copy(p.top); g.mount.quaternion.copy(p.body).multiply(strutQuat)
      g.arm.position.copy(p.arm); g.arm.quaternion.copy(p.armQuat)
      stand(g.rodT, p.rack, p.tie); stand(g.link, p.linkLow, p.linkTop)
      g.bar.position.copy(p.bar); g.bar.quaternion.copy(p.barQuat)
      // front brake hose: from the clip on the strut to the union on the body
      a0.set(...HOSE_END).applyQuaternion(p.quat).add(p.wheel); a1.copy(HOSE_OUT).applyQuaternion(p.quat); b0.copy(UNION).applyQuaternion(p.body); b0.y += vehicle.heave; b1.copy(UNION_OUT).applyQuaternion(p.body); G.hoses[i].update(a0, a1, b0, b1)
      if (abs) { a0.copy(LEAD.start).applyQuaternion(p.quat).add(p.wheel); a1.copy(LEAD.out).applyQuaternion(p.quat); b0.copy(LEAD.end).applyQuaternion(p.body); b0.y += vehicle.heave; b1.copy(LEAD.back).applyQuaternion(p.body); G.leads[i].update(a0, a1, b0, b1) }
      // the piston pushes the inner pad, and the caliper slides on its pins to bring up the outer one
      g.inner.position.z = -open; g.outer.position.z = open; g.body.position.z = open * 0.8
      const r = solveRear(REAR[i], s, vehicle), h = rRear.current[i]
      for (const k of ['arm', 'spring']) { h[k].position.copy(r.pivot); h[k].quaternion.copy(r.quat) }
      h.bracket.position.copy(r.pivot); h.bracket.quaternion.copy(r.body)
      if (abs) { a0.copy(LEAD_R.start).applyQuaternion(r.quat).add(r.pivot); a1.copy(LEAD_R.out).applyQuaternion(r.quat); b0.copy(LEAD_R.end).applyQuaternion(r.body); b0.y += vehicle.heave; b1.copy(LEAD_R.back).applyQuaternion(r.body); G.leadsR[i].update(a0, a1, b0, b1) }
      for (const k of ['wheel', 'brake']) { h[k].position.copy(r.wheel); h[k].quaternion.copy(r.quat).multiply(camber) }
      const len = stand(h.damper, r.damperLow, r.damperTop); h.top.position.y = len
      e.copy(r.springLow); h.coil.scale.y = (stand(h.springUp, e, r.springTop) - 2 * CUSHION) / R.SH; h.cushTop.position.copy(r.springTop); h.cushTop.quaternion.copy(r.body)
      h.inner.position.z = -openR; h.outer.position.z = openR; h.body.position.z = openR * 0.8; h.lever.rotation.z = R.TURN - rest.turn(brakeTravel.pull)
      // the cable's eye on the lever, and the bellows from there to the sheath's ferrule (chassis/cable.ts)
      f.set(...R.CABLE).applyAxisAngle(Zed, h.lever.rotation.z); e.set(...R.LEVER).applyAxisAngle(Zed, R.TURN).add(f); f.set(...SHEATH_END); const l = stand(h.cable, e, f); h.boot.scale.y = l - rest.stiff - R.EYE
    }
    // the cross beam's middle part twists from one arm's angle to the other's; its ends are part of the arms
    const [a, b] = REAR, w = (b.angle - a.angle) / 2 // left, right; both solved as if on the right
    beam.current.position.set((a.pivot.x + b.pivot.x) / 2, (a.pivot.y + b.pivot.y) / 2, 0); beam.current.rotation.set(Math.atan2(a.pivot.y - b.pivot.y, a.pivot.z + b.pivot.z), 0, (a.angle + b.angle) / 2)
    if (Math.abs(w - twist.current) > 1e-5) { twist.current = w; twistBeam(R.beam.attributes.position as THREE.BufferAttribute, flat, w); weight.current.rotation.z = w * WEIGHT_TWIST }
  })
  const wheelAt: V3 = TO_WHEEL
  return (
    <group>
      {SIDES.map((s, i) => (
        <group key={s} scale={[1, 1, s]}>
          {/* ---------- front ---------- */}
          <Part id="brakePipes"><mesh geometry={G.hoses[i].geometry} material={M.rubber} frustumCulled={false} /></Part><Abs need={abs} draw={() => <><Tap id="absFrontLead"><mesh name="abs-front-lead" geometry={G.leads[i].geometry} material={M.blackPart} frustumCulled={false} /></Tap><Part id="rearBeam" explode={[0, -0.12, 0]}><mesh name="abs-rear-lead" geometry={G.leadsR[i].geometry} material={M.blackPart} frustumCulled={false} /></Part></>} />
          <group ref={fr(i, 'wheel')}><Part id="wheel" explode={[0, 0, 0.62]} label={[TO_WHEEL[0], TO_WHEEL[1] + 0.34, TO_WHEEL[2]]}><group position={wheelAt} scale={[1, 1, s]}><group ref={turn(i)}><Wheel side={s} /></group></group></Part></group>
          <group ref={fr(i, 'brake')}><Part id="brakeF" explode={[0, 0, 0.3]} label={[0.1, 0.25, 0.05]}><group position={wheelAt}>
            <group ref={turn(i)}><mesh geometry={F.disc} material={M.steel} castShadow receiveShadow /><mesh geometry={F.hat} material={cast} castShadow /><mesh geometry={F.hub} material={M.steelDark} castShadow /><Abs need={abs} draw={N => <><mesh name="abs-ring" geometry={N.front.ring} material={encoderRubber} /><mesh name="abs-ring" geometry={N.front.carrier} material={M.steel} /></>} /><mesh geometry={F.spindleNut} material={M.steel} /><mesh geometry={F.screws} material={M.steelDark} /></group>
            <mesh geometry={F.shield} material={M.steelDark} receiveShadow /><mesh geometry={F.bracket} material={cast} castShadow /><mesh geometry={F.bracketBolts} material={M.steel} /><mesh geometry={F.clips} material={M.chrome} />
            <group ref={fr(i, 'body')}><mesh geometry={F.body} material={cast} castShadow /><mesh geometry={F.pins} material={M.steel} /><mesh geometry={F.bleed} material={M.steel} /><mesh geometry={F.bleedCap} material={M.rubber} /><mesh geometry={F.banjo} material={M.steelDark} /></group>
            <mesh geometry={F.pinBoots} material={M.rubber} /><mesh geometry={F.dust} material={M.rubber} />
            <group ref={fr(i, 'inner')}><mesh geometry={F.inner.lin} material={lining} /><mesh geometry={F.inner.back} material={M.blackPart} /><mesh geometry={F.inner.shim} material={M.steel} /><mesh geometry={F.wear} material={M.steel} /><mesh geometry={F.piston} material={M.steel} /></group>
            <group ref={fr(i, 'outer')}><mesh geometry={F.outer.lin} material={lining} /><mesh geometry={F.outer.back} material={M.blackPart} /><mesh geometry={F.outer.shim} material={M.steel} /></group>
            <mesh geometry={F.hose} material={M.rubber} castShadow /><mesh geometry={F.hoseClip} material={M.steel} />
          </group></Part></group>
          <Part id="strut" explode={[0, 0.3, 0.14]} label={[1.2, 0.93, 0.56]}>
            <group ref={fr(i, 'knuckle')}><group position={wheelAt}><mesh geometry={F.knuckle} material={cast} castShadow receiveShadow /><mesh geometry={F.bearing} material={M.steel} /><Abs need={abs} draw={N => <><mesh geometry={N.front.boss} material={cast} />
              <mesh name="abs-front" geometry={N.front.body} material={M.blackPart} castShadow /><mesh name="abs-front" geometry={N.front.bush} material={M.brass} /><mesh name="abs-front" geometry={N.front.bolt} material={M.steel} /><mesh name="abs-front" geometry={N.front.lead} material={M.blackPart} castShadow /><mesh name="abs-front" geometry={N.front.grip} material={M.steelDark} /></>} /></group></group>
            <group ref={fr(i, 'strut')}>
              <group position={wheelAt}><mesh geometry={F.ears} material={M.blackPart} castShadow /><mesh geometry={F.linkBracket} material={M.blackPart} /><mesh geometry={F.strutBolts} material={M.steel} /></group>
              <group position={FOOT} quaternion={strutQuat}>
                <mesh geometry={F.strutTube} material={M.dark} castShadow /><mesh ref={fr(i, 'coil')} geometry={F.coil} material={M.blackPart} position={[0, F.SEAT + 0.001, 0]} castShadow />
                <mesh ref={fr(i, 'gaiter')} geometry={F.gaiter} material={M.rubber} />
                <group ref={fr(i, 'rod')}><mesh geometry={F.rod} material={M.chrome} scale={[1, ROD.front, 1]} /><mesh ref={fr(i, 'stop')} geometry={F.stop} material={M.yellow} position={[0, -0.032, 0]} /></group>
                <group ref={fr(i, 'upper')}><mesh geometry={F.upperSeat} material={M.dark} castShadow /><mesh geometry={F.seatRubber} material={M.rubber} /><mesh geometry={F.spindle} material={M.steel} /></group>
              </group>
            </group>
            <group ref={fr(i, 'mount')} position={TOP}><mesh geometry={F.cushion} material={M.rubber} castShadow /><mesh geometry={F.mountBearing} material={M.steelDark} /><mesh geometry={F.mountBase} material={M.blackPart} castShadow /></group>
          </Part>
          <Part id="lowerArm" explode={[0, -0.12, 0.1]} label={[1.22, 0.2, 0.55]}>
            <group ref={fr(i, 'arm')} position={ARM}><mesh geometry={F.armPlate} material={M.blackPart} castShadow receiveShadow /><mesh geometry={F.armRubber} material={M.rubber} /><mesh geometry={F.armSteel} material={M.steel} /></group>
            <group ref={fr(i, 'ball')}><group position={wheelAt}><mesh geometry={F.ballJoint.boot} material={M.rubber} /><mesh geometry={F.ballJoint.nut} material={M.steel} /></group></group>
          </Part>
          <Part id="rack" explode={[-0.05, -0.08, 0]} label={[1.06, 0.36, 0.5]}>
            <group ref={fr(i, 'rodT')}><mesh geometry={F.trackRod} material={M.steel} castShadow /><mesh geometry={F.rodEnd} material={M.blackPart} castShadow /></group>
            <group ref={fr(i, 'tie')}><group position={wheelAt}><mesh geometry={F.tieJoint.boot} material={M.rubber} /><mesh geometry={F.tieJoint.nut} material={M.steel} /></group></group>
          </Part>
          <Part id="subframe" explode={[0, -0.2, 0]} label={[1.05, 0.2, 0.3]}>
            <group ref={fr(i, 'bar')}><mesh geometry={F.barArm} material={M.steelDark} castShadow /></group>
            <group ref={fr(i, 'link')}><mesh geometry={F.link} material={M.steel} castShadow /><mesh geometry={F.linkBoot} material={M.rubber} /></group>
          </Part>
          {/* ---------- rear ---------- */}
          <group ref={rr(i, 'wheel')}><Part id="wheel" explode={[0, 0, 0.62]} label={[0, 0.34, 0]}><group scale={[1, 1, s]}><group ref={turn(i + 2)}><Wheel side={s} /></group></group></Part></group>
          <group ref={rr(i, 'brake')}><Part id="brakeR" explode={[0, 0, 0.3]} label={[0, 0.17, 0]}>
            <group ref={turn(i + 2)}><mesh geometry={R.disc} material={wornDisc} castShadow receiveShadow /><mesh geometry={R.hat} material={rustyHat} castShadow /><mesh geometry={R.hub} material={M.steelDark} castShadow /><mesh geometry={R.cap} material={M.steel} /><mesh geometry={R.screws} material={M.steelDark} /><Abs need={abs} draw={N => <><mesh name="abs-ring-rear" geometry={N.rear.ring} material={M.rubber} /><mesh name="abs-ring-rear" geometry={N.rear.carrier} material={M.steel} /></>} /></group>
            <mesh geometry={R.spindle} material={cast} castShadow /><mesh geometry={R.shield} material={M.steelDark} /><Abs need={abs} draw={N => <><mesh geometry={N.rear.boss} material={cast} /><mesh name="abs-rear" geometry={N.rear.body} material={M.blackPart} castShadow /><mesh name="abs-rear" geometry={N.rear.bush} material={M.brass} /><mesh name="abs-rear" geometry={N.rear.bolt} material={M.steel} /></>} /><mesh geometry={R.carrier} material={cast} castShadow />
            <group ref={rr(i, 'body')}><mesh geometry={R.body} material={cast} castShadow /><mesh geometry={R.pins} material={M.steel} /><mesh geometry={R.bleed} material={M.steel} /><mesh geometry={R.bleedCap} material={M.rubber} /><mesh geometry={R.leverSpring} material={M.steel} /><mesh geometry={R.union} material={M.steel} /></group><mesh geometry={R.pinBoots} material={M.rubber} />
            <group ref={rr(i, 'inner')}><mesh geometry={R.inner.lin} material={lining} /><mesh geometry={R.inner.back} material={M.blackPart} /></group><group ref={rr(i, 'outer')}><mesh geometry={R.outer.lin} material={lining} /><mesh geometry={R.outer.back} material={M.blackPart} /></group>
            <group position={new THREE.Vector3(...R.LEVER).applyAxisAngle(Zed, R.TURN)} ><group ref={rr(i, 'lever')}><mesh geometry={R.lever} material={M.steelDark} /></group></group>
            <Part id="handbrake"><group ref={rr(i, 'cable')}><mesh geometry={R.cableEye} material={M.steel} /><group position={[0, R.EYE, 0]} ref={rr(i, 'boot')}><mesh geometry={R.cableBoot} material={M.rubber} /></group></group>
            <group position={SHEATH_END} quaternion={rest.dir}><mesh geometry={R.cableEnd} material={M.dark} /><mesh geometry={R.cableFerrule} material={M.steel} /></group></Part>
          </Part></group>
          <Part id="rearBeam" explode={[0, -0.12, 0]} label={[-0.95, 0.35, 0.4]}>
            <group ref={rr(i, 'arm')} position={PIVOT}><mesh geometry={R.arm} material={M.blackPart} castShadow receiveShadow /><mesh geometry={R.armBushRubber} material={M.rubber} /><mesh geometry={R.hubBolts} material={M.steel} /><mesh geometry={R.damperBolt} material={M.steel} /><mesh geometry={R.pipe} material={coated} /><mesh geometry={R.lineHose} material={M.rubber} /><mesh geometry={R.lineFit} material={M.steel} /><Abs need={abs} draw={N => <><mesh name="abs-rear-lead" geometry={N.rearArm.lead} material={M.blackPart} castShadow /><mesh name="abs-rear-lead" geometry={N.rearArm.channel} material={M.trim} castShadow /></>} /></group>
            <group ref={rr(i, 'bracket')} position={PIVOT}><mesh geometry={R.bracket} material={M.dark} /><mesh geometry={R.armBushSteel} material={M.steel} /><mesh geometry={R.bracketBolts} material={M.steel} /></group>
          </Part>
          <Part id="rearSpring" explode={[0, 0.14, 0]} label={[-1.12, 0.45, 0.43]}>
            <group ref={rr(i, 'spring')}><mesh geometry={R.cushLow} material={M.rubber} position={sub(SPRING_LOW, PIVOT)} /></group>
            <group ref={rr(i, 'springUp')}><mesh ref={rr(i, 'coil')} geometry={R.coil} material={M.blackPart} position={[0, CUSHION, 0]} castShadow /></group>
            <mesh ref={rr(i, 'cushTop')} geometry={R.cushTop} material={M.rubber} position={SPRING_TOP} />
            <group ref={rr(i, 'damper')}><mesh geometry={R.damperBody} material={M.dark} castShadow /><mesh geometry={R.damperEye} material={M.rubber} />
              <group ref={rr(i, 'top')} position={[0, DAMPER_TOP[1], 0]}><mesh geometry={R.damperRod} material={M.chrome} /><mesh geometry={R.cover} material={M.blackPart} castShadow /><mesh geometry={R.damperCushion} material={M.rubber} /><mesh geometry={R.damperNut} material={M.steel} /></group></group>
          </Part>
        </group>
      ))}
      <Part id="rearBeam" explode={[0, -0.12, 0]} label={[-0.95, 0.35, 0]}><group ref={beam}><mesh geometry={R.beam} material={M.blackPart} castShadow receiveShadow /><group ref={weight} position={[0, 0, WEIGHT_Z]}><mesh geometry={R.massDamper} material={M.iron} castShadow /><mesh geometry={R.massBracket} material={M.blackPart} /></group></group></Part>
      <group ref={sprung}>{SIDES.map(s => <group key={s} scale={[1, 1, s]}><Part id="brakePipes"><mesh geometry={G.end.block} material={M.dark} castShadow /><mesh geometry={G.end.plate} material={M.dark} /><mesh geometry={G.end.bolts} material={M.dark} /><mesh geometry={G.end.bracket} material={M.floor} /></Part>
        <Abs need={abs} draw={N => <><Tap id="absFrontLead"><mesh name="abs-front-lead" geometry={N.frontBody.lead} material={M.rubber} castShadow /><mesh name="abs-front-lead" geometry={N.frontBody.clips} material={M.trim} /><mesh name="abs-front-lead" geometry={N.frontBody.plug} material={orange} castShadow /><mesh name="abs-front-lead" geometry={N.frontBody.clip} material={M.red} /></Tap></>} />
        {/* in the beam's part, so that its card lights the whole lead */}
        <Part id="rearBeam" explode={[0, -0.12, 0]}><Abs need={abs} draw={N => <><mesh name="abs-rear-lead" geometry={N.rearBody.lead} material={M.rubber} castShadow /><mesh name="abs-rear-lead" geometry={N.rearBody.clips} material={M.trim} /><mesh name="abs-rear-lead" geometry={N.rearBody.plug} material={orange} castShadow /><mesh name="abs-rear-lead" geometry={N.rearBody.clip} material={M.red} /></>} /></Part></group>)}
      <Part id="subframe" explode={[0, -0.2, 0]} label={[1, 0.2, 0]}>
        <mesh geometry={G.s.body} material={M.blackPart} castShadow receiveShadow /><mesh geometry={G.s.brace} material={cast} castShadow /><mesh geometry={G.s.bolts} material={M.steel} /><mesh geometry={G.s.bushes} material={M.rubber} /><mesh geometry={G.s.straps} material={M.steelDark} /><mesh geometry={G.s.bar} material={M.steelDark} castShadow /><mesh geometry={G.s.marks} material={M.yellow} />
      </Part></group>
    </group>
  )
}
const Zed = new THREE.Vector3(0, 0, 1), camber = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -PI / 180) // 1 degree negative at the rear (MANUAL)
/** Rear handbrake cable at rest: the direction of its fixed end, that end's length, and how far a pull on the cable turns the caliper's lever */
function released(R: { CABLE: number[]; LEVER: number[]; TURN: number }) {
  const p = new THREE.Vector3(), end = new THREE.Vector3(...SHEATH_END), pivot = new THREE.Vector3(...R.LEVER).applyAxisAngle(Zed, R.TURN), pin = (a: number) => p.set(R.CABLE[0], R.CABLE[1], R.CABLE[2]).applyAxisAngle(Zed, R.TURN - a).add(pivot)
  const L = pin(0).distanceTo(end), dir = new THREE.Quaternion().setFromUnitVectors(UP, p.clone().sub(end).normalize()), N = 32, table = Array.from({ length: N + 1 }, (_, i) => { let a = 0, b = 0.6; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (L - pin(m).distanceTo(end) < (FULL_PULL * i) / N) a = m; else b = m } return a })
  return { dir, stiff: L - BOOT_L, turn: (pull: number) => { const x = Math.min(1, Math.max(0, pull / FULL_PULL)) * N, i = Math.min(N - 1, Math.floor(x)); return table[i] + (table[i + 1] - table[i]) * (x - i) } }
}
