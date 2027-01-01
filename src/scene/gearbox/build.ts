import * as THREE from 'three'
import { COUNTER } from '../../data/layout'
import { GEARBOX } from '../../data/spec'
import { bevel, circle, gear, gearOutline, merge, plate, ring, sector, turned, type V2 } from '../../geo/gears'
import * as P from './details'
import { COVER_HOLES, FACE_HOLES, FACE_OUT, toPhoto } from './face'
import { detentOut } from './housing'
import type { ItemId } from './items'
import * as L from './layout'
import { flywheelPins, fluidDamper, twelve } from './extras'
import { bolt, cableClips, cableEnds, detentParts, engineDowels, cutFace, fifthHub, forkPivot, leverParts, lockCam, lowerPlate, magnet, pieceBolt, PILOT, pilot, slaveParts, reverseArm, reverseParts, sensorParts, smallParts } from './small'
import { nose, sleeve, synchroRing, synchroSpring } from './synchro'
import { span, stack, type Piece } from './stack'

/* Every shape inside the gearbox. Runs on the building thread (src/perf/builders.ts), so nothing here may touch the page:
   no materials, React, canvas or textures, and only geometries and plain data are returned. */
const T = GEARBOX.teeth, [RA, RB] = GEARBOX.reverse, [FA, FB] = GEARBOX.final
const HELIX = 0.42 // estimated; the manual only says helical
const REL_Z = L.REL_Z
const COVER_BOLT = 0.105 // seller listing for the Jazz: bolts on a 210 mm circle, cover 223 mm across. Honda's 2008 UK catalogue: 8 mm twelve-point bolts

function shapes() {
  {
    const { a: SA, b: SB, c: SC } = L.SYNC
    /** Free gear: teeth, the hollow nose and recessed back of synchro.ts, and dog teeth facing the synchro. Origin at the teeth. */
    const freeGear = (i: number, teeth: (bore: number) => THREE.BufferGeometry, bore: number, dogR: number, hubFace: number) => {
      const n = nose(i, bore); return merge([teeth(n.rim), n.body, P.dogRing(dogR, dogR - 0.0056, n.dir).translate(0, 0, hubFace - L.PLANE[i] - n.dir * (0.0039 + P.DOG))])
    }
    const pairs = T.map(([a, b], i) => {
      const [ra, rb] = L.pitch(i), helix = i % 2 ? HELIX : HELIX * 0.9, w = L.FACE
      const mainBore = i < 2 ? 0.011 : 0.0195, counterBore = i === 0 ? 0.0215 : i === 1 ? 0.0225 : 0.016 // free gear bores from the manual
      const A = (bore: number) => gear(a, ra, w, { bore, helix, solid: true }), B = (bore: number) => gear(b, rb, w, { bore, helix: -helix, solid: true })
      if (i < 2) return { main: A(mainBore), counter: freeGear(i, B, counterBore, SA.r, SA.z + (i ? -1 : 1) * SA.hub / 2) }
      const s = i === 4 ? SC : SB
      // SAHEM0500: a ring-shaped recess round the boss, on the side away from the engine; 4th gear's boss has three oil grooves
      const F = w / 2, [R, r, deep] = i === 2 ? [0.0255, 0.021, 0.0035] : [0.0238, 0.0205, 0.0026], cut = i === 3 ? 0.001 : 0, hole = (z0: number, z1: number) => plate(circle(0.0186), z0, z1, [], gearOutline(24, 0.01572))
      const body = i === 4 ? [] : [B(R), sector([[F, 0.0184], [F, R + 0.0002], [-F, R + 0.0002], [-F, R - 0.0002], [-F + deep, R - 0.0008], [-F + deep, r + 0.0004], [-F + cut, r], [-F + cut, 0.0184]], 0, Math.PI * 2, 48), hole(-F + cut, F), ...(cut ? cutFace(r, 0.0184, -F) : [])]
      return { main: freeGear(i, A, mainBore, s.r, s.z + (i === 3 ? -1 : 1) * s.hub / 2), counter: i === 4 ? merge([B(0.0245), fifthHub()]) : merge(body) }
    })
    const GA = -0.0047 // SIDE VIEWS
    const revTeeth = gear(RB, L.REV_R[2], L.REV_W, { bore: SA.r + 0.0025, solid: true }); revTeeth.translate(0, 0, L.REV_Z - SA.z)
    const rodA = Math.hypot(L.ROD_A[0] - COUNTER[0], L.ROD_A[1] - COUNTER[1]), T0 = L.TRAVEL
    /** The detent sees a notch whenever a gear, or neutral, is in place. */
    const rodOf = (k: 'A' | 'B' | 'C', y: typeof SA, notches: number[]) => P.rod(L.END + 0.0125 - y.z, -0.26 - y.z, L.DETENT_Z[k] - y.z, notches)
    // clutch and flywheel
    const flywheel = merge([ring(0.1235, 0.018, -0.205, -0.186), turned([[-0.186, PILOT.ro], [-0.186, 0.034], [-0.172, 0.034], [-0.172, PILOT.ro], [-0.186, PILOT.ro]])])
    const ringGear = gear(L.FLYWHEEL.teeth, L.FLYWHEEL.ringR, 0.011, { bore: 0.1232, solid: true }); ringGear.translate(0, 0, -0.194)
    const crankBolts = merge(Array.from({ length: 6 }, (_, i) => { const b = twelve(0.0072, -0.205, 0.004, 0.0085); b.translate(0.026 * Math.cos((i * Math.PI) / 3), 0.026 * Math.sin((i * Math.PI) / 3), 0); return b }))
    const disc = P.frictionDisc()
    const pressure = ring(0.0957, 0.063, -0.0085, 0)
    const cover = merge([
      sector([[-0.205, 0.0992], [-0.2065, 0.0992], [-0.2285, 0.0982], [-0.2315, 0.0945], [-0.2315, 0.07], [-0.2295, 0.07], [-0.2295, 0.0935], [-0.2275, 0.0966], [-0.205, 0.0968]], 0, Math.PI * 2, 72),
      ...[0, 1, 2].map(k => P.arc(0.1115, 0.0975, (k * 2 * Math.PI) / 3 - 0.56, (k * 2 * Math.PI) / 3 + 0.56, -0.2075, -0.2051, 24)), // DRAWING SAHEE1800: three ears, each with two bolts and a pin
      ...Array.from({ length: 6 }, (_, i) => { const b = twelve(0.0055, -0.2075, 0.0062, 0.0066); { const a = (Math.floor(i / 2) * 2 * Math.PI) / 3 + (i % 2 ? 0.27 : -0.27); b.translate(COVER_BOLT * Math.cos(a), COVER_BOLT * Math.sin(a), 0) } /* DRAWING: three pairs */; return b }),
    ])
    const fs = new THREE.Shape([[0.017, -0.004], [0, -0.0145], [-0.047, -0.0037], [-0.047, 0.0037], [0, 0.0145], [0.017, 0.0165], [0.017, -0.0165]].map(p => new THREE.Vector2(...(p as V2))).filter((_, i) => i !== 0))
    const finger = merge([new THREE.ExtrudeGeometry(fs, { depth: 0.0022, bevelEnabled: false })])
    // differential: one-piece carrier with a bolting flange, a ring gear held by ten bolts, one 18 mm cross pin
    const BV = L.BEVEL, zR = L.FINAL_Z, body = [-0.2265, zR - 0.0045], DE = L.DIFF_END, DB = L.DIFF_BRG
    const bolt10 = Array.from({ length: 10 }, (_, i) => [0.0605 * Math.cos((i * Math.PI) / 5), 0.0605 * Math.sin((i * Math.PI) / 5)] as V2)
    const ringG = (() => { const g = gear(FB, L.FINAL_R[1], L.FINAL_W, { bore: 0.0715, helix: HELIX, solid: true }); g.translate(0, 0, zR); return merge([g, sector([[zR - 0.005, 0.0725], [zR + 0.005, 0.0725], [zR + 0.005, 0.049], [zR - 0.0028, 0.049], [zR - 0.005, 0.0512]], 0, Math.PI * 2, 64)]) })()
    const ringBolts = merge(bolt10.flatMap(([x, y]) => bolt([x, y, zR + 0.005], [0, 0, 1], 0.005, 0.016))) // DRAWING: from the clutch side, through the gear into the carrier
    const bar = (a: number) => { // two pillars carry the cross pin, leaving wide windows between
      const s = new THREE.Shape(); s.absarc(0, 0, 0.043, a - 0.5, a + 0.5, false); s.absarc(0, 0, 0.0345, a + 0.5, a - 0.5, true)
      const g = new THREE.ExtrudeGeometry(s, { depth: body[0] - body[1], bevelEnabled: false, curveSegments: 16 }); g.translate(0, 0, body[1]); return g
    }
    const pin = new THREE.CylinderGeometry(BV.pin, BV.pin, 0.0865, 28)
    const carrier = merge([ring(0.069, 0.0345, zR - 0.0115, zR - 0.005), ...Array.from({ length: 10 }, (_, i) => { const a = ((i + 0.5) * Math.PI) / 5; return P.arc(0.0555, 0.0335, a - 0.045, a + 0.045, zR - 0.0135, zR - 0.0113, 2) }) /* DRAWING SAHEM0800: ribs between the bolts */, ring(0.043, BV.shaft, zR - 0.0115, zR - 0.0045), ring(0.0335, BV.shaft, body[0], body[0] + 0.006), ...[0, Math.PI].map(a => P.arc(0.0395, 0.0333, a + 0.17, a + Math.PI - 0.17, body[0], body[0] + 0.006, 18)), ring(0.0215, BV.shaft, DB.R - DB.w / 2 - 0.0002, body[0] + 0.006), ring(DB.ri, BV.shaft, body[0] + 0.006, DE.R), ring(DB.ri, BV.shaft, DE.L, zR - 0.0115), ring(0.0215, BV.shaft, DB.L + DB.w / 2 + 0.0002, zR - 0.0115), bar(Math.PI / 2), bar(-Math.PI / 2)])
    const speedo = merge([gear(26, P.VSS.r, 0.0074, { bore: 0.0217, helix: 0.785, solid: true }).translate(0, 0, P.VSS.z), ...[0, Math.PI].map(a => P.arc(0.039, 0.0342, a - 0.13, a + 0.13, P.VSS.z - 0.0071, P.VSS.z - 0.0036, 4))]) // two fingers for the carrier's grooves
    const vssGear = merge([gear(13, P.VSS.r2, 0.014, { bore: 0.002, helix: -0.785, solid: true }), ring(0.0035, 0, 0.007, 0.062, 16)]).rotateX(-Math.PI / 2)
    const side = bevel(BV.nSide, BV.side, BV.spider * (1 - BV.taper), BV.taper, BV.shaft - 0.002), spider = bevel(BV.nSpider, BV.spider, BV.side * (1 - BV.taper), BV.taper, BV.pin - 0.0003)
    const stubShaft = (z0: number, z1: number) => turned([[z0, 0], [z0, BV.shaft], [z1, BV.shaft], [z1, 0]])
    const spur = gear(RA, L.REV_R[0], L.REV_SPUR[0] - L.REV_SPUR[1], { bore: 0.008, solid: true }); spur.translate(0, 0, (L.REV_SPUR[0] + L.REV_SPUR[1]) / 2)
    const shift = P.shiftShaft()
    // SAHEM0400: long boss towards the engine, a wide recess round a short one on the other side
    const idler = (() => { const w = L.IDLER_W / 2; return merge([gear(L.IDLER_N, L.REV_R[1], L.IDLER_W, { bore: 0.0225, solid: true }), sector([[-w, 0.00752], [-w, 0.0115], [-w + 0.0032, 0.0128], [-w + 0.0032, 0.0208], [-w, 0.0222], [-w, 0.0227], [w, 0.0227], [w, 0.0128], [w + 0.0062, 0.0128], [w + 0.0062, 0.00752]], 0, Math.PI * 2, 44), ring(0.0175, 0.0127, w + 0.0043, w + 0.0062)]) })()
    const s = smallParts(), boss = { 2: s.boss3, 3: s.boss4 } as Record<number, THREE.BufferGeometry>
    for (const i of [2, 3]) pairs[i].counter = merge([pairs[i].counter, boss[i].translate(0, 0, -L.PLANE[i])])
    return {
      pairs, s, sleeveA: sleeve('a', GA, L.FORK_W[0]), revTeeth, sleeveB: sleeve('b', 0, L.FORK_W[1]), sleeveC: sleeve('c', 0, L.FORK_W[2]),
      ring1: synchroRing('a', 1), ring2: synchroRing('a', -1), ring3: synchroRing('b', 1), ring4: synchroRing('b', -1), ring5: synchroRing('c', 1), ringR: synchroRing('c', -1),
      wire1: synchroSpring('a', 1), wire2: synchroSpring('a', -1), wire3: synchroSpring('b', 1), wire4: synchroSpring('b', -1), wire5: synchroSpring('c', 1), wireR: synchroSpring('c', -1),
      seal: P.lipSeal(0.013, 0.02, 0.007, -0.2545), sealR: P.lipSeal(0.0177, 0.029, 0.008, L.DIFF_SEAL.R), sealL: P.lipSeal(0.0177, 0.028, 0.008, 0).rotateY(Math.PI).translate(0, 0, L.DIFF_SEAL.L),
      revMain: spur, idler, rev: reverseParts(), lock: lockCam(), magnet: magnet(), idlerShaft: ring(0.0075, 0, L.IDLER_OUT - 0.0125, -0.248, 28), pinion: gear(FA, L.FINAL_R[0], L.FINAL_W, { bore: 0.0165, helix: -HELIX, solid: true }),
      forkA: P.fork(SA, rodA, L.FORK_W[0], GA, true), forkB: P.fork(SB, L.ROD_B, L.FORK_W[1], 0, false), forkC: P.fork(SC, L.ROD_B, L.FORK_W[2], 0, false),
      rodA: rodOf('A', SA, [T0, 0, -T0]), rodB: rodOf('B', SB, [T0, 0, -T0]), rodC: rodOf('C', SC, [T0, 0, -T0]), pieceA: P.shiftPiece('A'), pieceB: P.shiftPiece('B'), pieceC: merge([P.shiftPiece('C'), reverseArm()]), pieceBolt: pieceBolt(),
      shift, interlock: P.interlock(), selectLever: P.selectLever(), lever: leverParts(), sensor: sensorParts(), fluid: fluidDamper(), pins: flywheelPins(COVER_BOLT), detents: { A: detentParts(detentOut('A')), B: detentParts(detentOut('B')) },
      flywheel, ringGear, crankBolts, disc, pressure, cover, finger, release: P.releaseBearing(), pivot: forkPivot(P.PIVOT_R, REL_Z - 0.0095), relFork: P.releaseFork(), slave: P.slaveCylinder(), slaveIn: slaveParts(), pilot: pilot(), lower: lowerPlate(FACE_OUT.map(toPhoto), COVER_HOLES.map(toPhoto)), joint: engineDowels([FACE_HOLES[0].at, FACE_HOLES[4].at]), cable: cableEnds(), clips: cableClips(),
      ringG, ringBolts, carrier, pin, speedo, vssGear, side, spider,
    }
  }
}
/** Order of the parts along each shaft, and how far each one slides. */
export function layOut(g: ReturnType<typeof shapes>) {
  const s = g.s, b = s.brg, of = (id: ItemId, at: number, ...x: THREE.BufferGeometry[]): Piece => [id, span(x, at)], P5 = L.PLANE, Y = L.SYNC
  const main = stack(span([s.shaft]), [of('gbWasher26', 0, s.washer26), of('gbWasher36', 0, s.washer36), of('gbBearingMainFront', 0, b.main.steel), of('gbSealInput', 0, g.seal)], [
    of('gbNeedle3', 0, s.needle3), of('gbGear3', P5[2], g.pairs[2].main), of('gbRing3', 0, g.ring3), of('gbSpring3', 0, g.wire3), of('gbHub34', 0, s.hub34), of('gbSleeve34', Y.b.z, g.sleeveB), of('gbSpring4', 0, g.wire4), of('gbRing4', 0, g.ring4), of('gbGear4', P5[3], g.pairs[3].main), of('gbNeedle4', 0, s.needle4),
    of('gbCollar45', 0, s.collar45), of('gbNeedle5', 0, s.needle5), of('gbGear5', P5[4], g.pairs[4].main), of('gbRing5', 0, g.ring5), of('gbSpring5', 0, g.wire5), of('gbHub5', 0, s.hub5), of('gbSleeve5', Y.c.z, g.sleeveC), of('gbSpringR', 0, g.wireR), of('gbRingR', 0, g.ringR), of('gbCollar5', 0, s.collar5), of('gbConeRing', 0, s.cone),
    of('gbBearingMainRear', 0, b.rear.steel), of('gbShimMain', 0, s.shimMain), of('gbOilGuideM', 0, s.guideM),
  ])
  const counter = stack(span([s.counter]), [of('gbNeedleCounter', 0, b.front.steel), of('gbOilGuideC', 0, s.guideC)], [
    of('gbNeedle1', 0, s.needle1), of('gbGear1', P5[0], g.pairs[0].counter), of('gbDamper1', 0, s.damper1), of('gbRing1', 0, g.ring1), of('gbSpring1', 0, g.wire1), of('gbHub12', 0, s.hub12), of('gbSleeve12', Y.a.z, g.sleeveA, g.revTeeth), of('gbSpring2', 0, g.wire2), of('gbRing2', 0, g.ring2), of('gbDamper2', 0, s.damper2),
    of('gbGear2', P5[1], g.pairs[1].counter), of('gbCollar2', 0, s.collar2), of('gbNeedle2', 0, s.needle2), of('gbGear3c', P5[2], g.pairs[2].counter), of('gbGear4c', P5[3], g.pairs[3].counter), of('gbGear5c', P5[4], g.pairs[4].counter), of('gbBearingCounterIn', 0, b.inn.steel), of('gbBearingCounterOut', 0, b.out.steel), of('gbSnapRing', 0, s.snap), of('gbWasher22', 0, s.washer22), of('gbLocknut', 0, s.nut),
  ])
  const diff = stack(span([g.carrier]), [of('gbFinalGear', 0, g.ringG), of('gbFinalBolt', 0, g.ringBolts), of('gbSpeedoGear', 0, g.speedo), of('gbBearingDiffR', 0, b.dR.steel), of('gbSealDiffR', 0, g.sealR)], [of('gbBearingDiffL', 0, b.dL.steel), of('gbShimDiff', 0, s.shimDiff), of('gbSealDiffL', 0, g.sealL)], 0.014)
  return { off: { ...main.off, ...counter.off, ...diff.off }, main: main.seen, counter: counter.seen }
}
/** The shapes, and how far each part slides along its shaft when pulled apart. */
export function buildGearbox() { const g = shapes(); return { ...g, at: layOut(g).off } }
