import { create } from 'zustand'

/** How much the renderer spends. Phone and low are the plain forward render, phone with fewer passes; the others add post-processing. */
export type Tier = 'phone' | 'low' | 'medium' | 'high'
const ORDER: Tier[] = ['phone', 'low', 'medium', 'high']
/** The tiers that draw straight out, without fine detail or post-processing. */
export const lean = (t: Tier) => t === 'phone' || t === 'low'
// Automated browsers get high unless they ask otherwise, so that pictures taken on a busy machine show the real shapes.
const asked = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('quality') ?? (navigator.webdriver ? 'high' : null)
const known = (t: unknown): t is Tier => ORDER.includes(t as Tier)
/** What the person picked in Options, kept for the next visit. Nothing is kept for 'auto', or where the browser refuses storage. */
const KEY = 'jazz-quality'
const saved = (() => { try { return localStorage.getItem(KEY) } catch { return null } })()
const fixed = known(asked) ? asked : known(saved) ? saved : null
const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
/** A touch device whose screen is under 600 px on its shorter side. */
const phone = touch && Math.min(screen.width, screen.height) < 600
/** One tier up or down. Phones stay between phone and low, so they never switch post effects on; the rest never go below low. */
export const next = (t: Tier, by: 1 | -1, small: boolean): Tier => {
  const [least, most] = small ? [0, 1] : [1, ORDER.length - 1]
  return ORDER[Math.min(most, Math.max(least, ORDER.indexOf(t) + by))]
}

/** Where a step would lead on this device. */
export const after = (t: Tier, by: 1 | -1) => next(t, by, phone)

/** Where a device starts; the measured frame rate moves it from there. Browsers that do not tell the memory (in GB, 8 at most) or the threads count as well equipped. */
export const guess = (d: { phone: boolean; touch: boolean; memory?: number; cores?: number }): Tier =>
  d.phone ? 'phone' : (d.memory ?? 8) <= 2 || (d.cores ?? 8) <= 2 ? 'low' : d.touch || (d.memory ?? 8) <= 4 || (d.cores ?? 8) <= 4 ? 'medium' : 'high'
const device = (): Tier => typeof navigator === 'undefined' ? 'high' : guess({ phone, touch, memory: (navigator as { deviceMemory?: number }).deviceMemory, cores: navigator.hardwareConcurrency })
/** The tier the frame rate settled on, so that a reload starts there. For this visit only: a machine that was busy today must not start low tomorrow. Phones start light in any case: their first tier decides which shapes are fetched. */
const FOUND = 'jazz-quality-found'
export const start = (d: Tier, found: string | null, small: boolean): Tier => !small && known(found) && found !== 'phone' ? found : d
const found = (() => { try { return sessionStorage.getItem(FOUND) } catch { return null } })()
const first = fixed ?? start(device(), found, phone)
/** Whether this page uses the thinned shapes. Settled once, so that a page never mixes the two sets when the frame rate moves the tier. */
export const thinned = first === 'phone'

/** `forced`: the tier was picked by the person or the address, and the frame rate leaves it alone. */
export const useQuality = create<{ tier: Tier; forced: boolean; step: (by: 1 | -1) => void; pick: (t: Tier | 'auto') => void }>((set, get) => ({
  tier: first, forced: !!fixed,
  pick: t => {
    try { if (t === 'auto') { localStorage.removeItem(KEY); sessionStorage.removeItem(FOUND) } else localStorage.setItem(KEY, t) } catch { /* then it lasts until the page is closed */ }
    const tier = t === 'auto' ? device() : t
    // the other set of shapes needs a fresh page, unless the address would bring the old tier back
    if ((tier === 'phone') !== thinned && !known(asked)) { try { if (localStorage.getItem(KEY) === (t === 'auto' ? null : t)) return location.reload() } catch { /* stay */ } }
    set({ tier, forced: t !== 'auto' })
  },
  step: by => {
    if (get().forced) return
    const tier = next(get().tier, by, phone); set({ tier })
    try { sessionStorage.setItem(FOUND, tier) } catch { /* then a reload starts from the device again */ }
  },
}))
/** Judges the speed from pictures drawn while the view rests: -1 too slow, 1 fast, 0 not known yet. A change of tier shows, so it
 * must never come while somebody is turning the car. Moving, or a long gap such as a hidden tab, starts the count again. Times in ms. */
export function meter(rest = 700, ms = 300, windows = 8, share = 0.7, slow = 42, fast = 57) {
  let moved = -Infinity, last = -Infinity, from = 0, n = 0, rates: number[] = []
  return (now: number, moving: boolean): -1 | 0 | 1 => {
    if (moving || now - last > 1000) moved = now
    last = now
    if (now - moved < rest) { from = now; n = 0; rates = []; return 0 }
    n++; if (now - from < ms) return 0
    rates.push(n * 1000 / (now - from)); from = now; n = 0
    if (rates.length < windows) return 0
    const r = rates; rates = []
    return r.filter(x => x < slow).length > windows * share ? -1 : r.filter(x => x >= fast).length > windows * share ? 1 : 0
  }
}
/** Paces the climbs, so that a machine that was busy for a minute recovers and one that is truly slow does not go back and forth:
 * going up takes 30 s of steady speed, and after a climb that did not last a minute there is none for the rest of the visit. Times in ms. */
export function pacer(first = 30e3) {
  let wait = first, since = -1, last = 0, climbed = -Infinity
  return {
    /** Called for each fast stretch, every couple of seconds: is it time to go up? */
    fast(now: number) {
      if (since < 0 || now - last > 10e3) since = now
      last = now
      if (now - since < wait) return false
      since = -1; climbed = now; return true
    },
    slow(now: number) { since = -1; if (now - climbed < 60e3) wait = Infinity; climbed = -Infinity },
  }
}
export const DPR: Record<Tier, [number, number]> = { phone: [0.75, 1.25], low: [0.75, 1], medium: [1, 1.5], high: [1, 2] }
if (typeof window !== 'undefined') (window as any).__quality = useQuality
