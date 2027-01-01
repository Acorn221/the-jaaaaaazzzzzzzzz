import { useEffect, useState } from 'react'

/** Asks the browser not to dim the screen while a step screen is open. */
export function useAwake() {
  const [state, set] = useState<'on' | 'off' | 'cannot'>('off')
  useEffect(() => {
    let lock: WakeLockSentinel | null = null, live = true
    const ask = async () => {
      if (!('wakeLock' in navigator)) { set('cannot'); return }
      if (document.hidden) return
      try { const l = await navigator.wakeLock.request('screen'); if (!live) { void l.release(); return } lock = l; set('on'); l.addEventListener('release', () => live && set('off')) } catch { if (live) set('cannot') }
    }
    void ask(); const again = () => { if (!document.hidden) void ask() }
    document.addEventListener('visibilitychange', again)
    return () => { live = false; document.removeEventListener('visibilitychange', again); void lock?.release() }
  }, [])
  return state
}
