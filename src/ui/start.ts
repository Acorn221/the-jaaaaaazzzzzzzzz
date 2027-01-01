/** Passes on what the person did on the plain first screen of index.html, then takes that screen away. Runs before the browser paints, so nothing jumps. */
export function handOver() {
  const first = document.getElementById('first'), old = document.getElementById('find-first') as HTMLInputElement | null, field = document.getElementById('find-part') as HTMLInputElement | null, before = kept()
  if (!first) return
  if (old && field) {
    const typed = old.value || before
    if (typed) { // as if typed, so that React hears of it
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, typed); field.dispatchEvent(new Event('input', { bubbles: true }))
    }
    // the new field takes the cursor while the old one is still there: a phone keeps its keyboard open that way
    if (document.activeElement === old) { const [a, b] = [old.selectionStart, old.selectionEnd]; field.focus(); field.setSelectionRange(a, b) }
  }
  pressed = first.dataset.pressed; first.remove()
}
let pressed: string | undefined
/** Carries out the button pressed there, once the panels are listening: call it from an effect, after handOver. */
export function press() {
  const t = pressed; pressed = undefined
  if (t) [...document.querySelectorAll<HTMLElement>('.top button')].find(b => b.textContent === t)?.click()
}
/** Takes the loading screen away, softly unless `now`. */
export function lift(now = false) {
  const s = document.getElementById('loading'); if (!s || s.dataset.gone) return
  removeEventListener('resize', (window as unknown as { __place: () => void }).__place)
  s.dataset.gone = '1'; if (now) return s.remove()
  s.classList.add('gone'); setTimeout(() => s.remove(), 400)
}
const KEEP = 'typed before trying again'
function kept() {
  try { const s = sessionStorage.getItem(KEEP); sessionStorage.removeItem(KEEP); return s ?? '' } catch { return '' }
}
/** Loads the page afresh after the car's code failed: a browser may remember a failed import, so asking for it once more is not enough.
    Keeps what is typed and the picked part. Without a connection it stays here, where the search still works, and answers false. */
export async function tryAgain(part: string | null) {
  try { if (!(await fetch(location.pathname, { cache: 'no-store', signal: AbortSignal.timeout(10000) })).ok) return false } catch { return false }
  try { sessionStorage.setItem(KEEP, (document.getElementById('find-part') as HTMLInputElement | null)?.value ?? '') } catch { /* storage is off: only the text is lost */ }
  const p = new URLSearchParams(location.search); if (part) p.set('part', part); else p.delete('part')
  history.replaceState(history.state, '', location.pathname + (p.size ? `?${p}` : '') + location.hash); location.reload()
  return true
}
