import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { useUI, type UI } from '../store'
import { covered } from './hidden'

/** Parts at a wheel. Picking one of them brings the ABS sensors and leads beside it. */
const AT_WHEEL = new Set<string>(['wheel', 'brakeF', 'brakeR', 'strut', 'lowerArm', 'rearBeam', 'rearSpring', 'driveshaft'])

/** Set by Perf once the eye has been low or close enough to see past the shut bonnet's edges, up through the engine bay. */
export const useEye = create<{ under: boolean }>(() => ({ under: false }))

/* When each group of hidden parts can first be seen. Anything opened, cut, glazed, pulled apart or picked counts. */
const NEEDS = {
  /** Inside the engine and gearbox: covered by the bonnet, bay and casings. */
  powertrain: (u: UI, under: boolean) => !!u.slice || !covered(u) || u.casing !== 'solid' || under,
  /** Behind the cabin's trim: airbags and their wiring. Asked for with the cabin, so that they are there before they fire. */
  cabin: (u: UI) => !!u.slice || u.body !== 'solid' || u.explode > 0 || u.view === 'cabin' || u.mode === 'drive' || u.selected !== null || Object.values(u.open).some(Boolean),
  /** Handbrake's works under the console, down to its cables: with the cabin or the eye under the car, and for a picked part only when it is the handbrake. */
  handbrake: (u: UI, under: boolean) => !!u.slice || under || u.body !== 'solid' || u.explode > 0 || u.view === 'cabin' || u.mode === 'drive' || u.selected === 'handbrake' || u.hidden.includes('console') || Object.values(u.open).some(Boolean),
  /** ABS sensors, rings and leads, behind the wheels and discs; the front leads end beside the strut tower. */
  wheelSensors: (u: UI, under: boolean) => !!u.slice || under || u.body !== 'solid' || u.explode > 0 || u.fixings || u.open.bonnet || u.hidden.includes('wheel') || AT_WHEEL.has(u.selected ?? '') || !!u.focus?.startsWith('abs'),
  /** Inside the doors, behind the cards. */
  doors: (u: UI) => !!u.slice || u.body !== 'solid' || u.explode > 0 || u.selected !== null || Object.values(u.open).some(Boolean),
}
export type Need = keyof typeof NEEDS
export const needed = (n: Need, u: UI, under = false) => NEEDS[n](u, under)

/** False until a group is first needed, then true for good. For <Stage step={Infinity} need={useNeed('powertrain')}>. */
export function useNeed(n: Need) {
  const now = useUI(u => needed(n, u)), under = useEye(e => (n === 'powertrain' || n === 'handbrake' || n === 'wheelSensors') && e.under), [was, set] = useState(false)
  useEffect(() => { if (now || under) set(true) }, [now, under])
  return was || now || under
}
