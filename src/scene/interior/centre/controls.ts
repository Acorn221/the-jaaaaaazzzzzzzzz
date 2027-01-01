import { useThree, type ThreeEvent } from '@react-three/fiber'
import { useMemo } from 'react'

/** Everything the driver can set on the centre stack and cluster. What each key does follows its printed legend; stations and step sizes are EST. */
export const SOURCES = ['FM1', 'FM2', 'AM', 'CD', 'AUX'] as const
const SOUND = ['BASS', 'TREB', 'FADE', 'BAL'] as const
const PRESETS = { FM1: [102.2, 88.1, 91.3, 94.4, 97.6, 99.8], FM2: [87.6, 95.8, 100, 103.4, 105.4, 106.9], AM: [198, 693, 909, 1053, 1089, 1215] }
type Band = keyof typeof PRESETS
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export const radio = {
  on: true, source: 'FM1' as (typeof SOURCES)[number], tuned: { FM1: 102.2, FM2: 87.6, AM: 909 } as Record<Band, number>, volume: 12, levels: [0, 0, 0, 0],
  ta: false, news: false, scan: false, message: '', until: 0, sound: -1,
}
export const heat = { demist: false, ac: false, fresh: true, stops: [3, 4, 5] } // PHOTO: all three knobs point up and to the right
export const cluster = { page: 0, bright: 1 }

const now = () => performance.now() / 1000
const say = (t: string, s = 2.5) => { radio.message = t; radio.until = now() + s }
const band = (): Band | null => (radio.source in PRESETS ? (radio.source as Band) : null)
const tune = (f: number) => { const b = band(); if (!b) return; const [lo, hi] = b === 'AM' ? [153, 1602] : [87.5, 108]; radio.tuned[b] = Math.round((f > hi ? lo : f < lo ? hi : f) * 10) / 10 }
const seek = (d: number) => { const b = band(); if (!b) return; const l = [...PRESETS[b]].sort((p, q) => p - q), f = radio.tuned[b]; tune(d > 0 ? l.find(p => p > f + 0.01) ?? l[0] : l.reverse().find(p => p < f - 0.01) ?? l[0]) }

/** What the display reads now. The brochure's station name stands for the first preset. */
export function reading() {
  if (radio.message && now() < radio.until) return radio.message
  radio.message = ''; radio.sound = -1
  const b = band(); if (!b) return radio.source === 'CD' ? 'NO DISC' : 'AUX'
  const f = radio.tuned[b]; return b === 'FM1' && f === 102.2 ? 'JAZZFM' : b === 'AM' ? `AM  ${String(f).padStart(4)}` : `${b} ${f.toFixed(1).padStart(5)}`
}
let nextScan = 0
export function runScan() { if (radio.scan && radio.on && now() > nextScan) { nextScan = now() + 2; seek(1) } }

export type Key = 'eject' | 'scan' | 'asel' | 'fmam' | 'cdaux' | 'ta' | 'pty' | 'sound' | 'tune+' | 'tune-' | 'seek+' | 'seek-' | `p${number}`
export function press(k: Key) {
  if (!radio.on) return
  if (k !== 'scan') radio.scan = false
  if (k !== 'sound') { radio.message = ''; radio.sound = -1 }
  if (k === 'eject') say('NO DISC')
  else if (k === 'scan') { radio.scan = !radio.scan && !!band(); nextScan = 0 }
  else if (k === 'asel') say('A.SEL')
  else if (k === 'fmam') radio.source = radio.source === 'FM1' ? 'FM2' : radio.source === 'FM2' ? 'AM' : 'FM1'
  else if (k === 'cdaux') radio.source = radio.source === 'CD' ? 'AUX' : 'CD'
  else if (k === 'ta') radio.ta = !radio.ta
  else if (k === 'pty') radio.news = !radio.news
  else if (k === 'sound') { radio.sound = radio.sound >= 3 ? -1 : radio.sound + 1; if (radio.sound < 0) radio.message = ''; else showLevel() }
  else if (k[0] === 'p') { const b = band(); if (b) radio.tuned[b] = PRESETS[b][+k[1] - 1] }
  else { const d = k.endsWith('+') ? 1 : -1, b = band(); if (b) { if (k[0] === 't') tune(radio.tuned[b] + d * (b === 'AM' ? 9 : 0.1)); else seek(d) } }
}
const showLevel = () => { const v = radio.levels[radio.sound]; say(SOUND[radio.sound].padEnd(5) + (v > 0 ? `+${v}` : v < 0 ? String(v) : ' 0'), 5) }
/** The large knob: volume, or the level being set after the sound key. Pressing it switches the radio off and on. */
export function turnVolume(n: number) {
  if (!radio.on) return
  if (radio.sound >= 0 && now() < radio.until) { radio.levels[radio.sound] = clamp(radio.levels[radio.sound] + n, -6, 6); showLevel(); return }
  radio.volume = clamp(radio.volume + n, 0, 40); say(`VOL  ${String(radio.volume).padStart(2)}`)
}
if (typeof window !== 'undefined') (window as unknown as { __centre: unknown }).__centre = { radio, heat, cluster, reading }

/**
 * Pointer handlers for something turned or slid: `step` gets whole steps as the pointer moves right or up, `tap` runs if it never moved.
 * The camera is held for as long as the control is.
 */
export function useDrag(px: number, step: (n: number) => void, tap: () => void) {
  const get = useThree(s => s.get)
  return useMemo(() => {
    let id = -1, x = 0, y = 0, sent = 0, far = 0, was = true
    const held = () => get().controls as unknown as { enabled: boolean } | null
    const end = (e: ThreeEvent<PointerEvent>, ok: boolean) => {
      if (e.pointerId !== id) return
      e.stopPropagation(); id = -1; (e.target as Element).releasePointerCapture(e.pointerId)
      const c = held(); if (c) c.enabled = was
      if (ok && far < (e.pointerType === 'touch' ? 10 : 5)) tap()
    }
    return {
      onPointerDown: (e: ThreeEvent<PointerEvent>) => {
        if (id >= 0 || e.button > 0 || e.intersections[0]?.object !== e.object) return // something in front, such as the steering wheel, has it
        e.stopPropagation(); id = e.pointerId; x = e.clientX; y = e.clientY; sent = far = 0; (e.target as Element).setPointerCapture(e.pointerId)
        const c = held(); if (c) { was = c.enabled; c.enabled = false }
      },
      onPointerMove: (e: ThreeEvent<PointerEvent>) => {
        if (e.pointerId !== id) return
        e.stopPropagation(); const dx = e.clientX - x, dy = y - e.clientY; far = Math.max(far, Math.hypot(dx, dy))
        const n = Math.trunc((dx + dy) / px); if (n !== sent) { step(n - sent); sent = n }
      },
      onPointerUp: (e: ThreeEvent<PointerEvent>) => end(e, true),
      onPointerCancel: (e: ThreeEvent<PointerEvent>) => end(e, false),
      onClick: (e: ThreeEvent<MouseEvent>) => e.stopPropagation(), // keeps the name card from opening
    }
  }, [get, px]) // eslint-disable-line react-hooks/exhaustive-deps
}
