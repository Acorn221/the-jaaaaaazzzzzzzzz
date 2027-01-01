import { useEffect } from 'react'
import { vehicle } from '../sim/vehicle'
import { useUI } from '../store'
import { close } from './find/actions'
import { focusFind } from './find/Find'
import { held, keys, nextCam, pick, releaseAll, tick, toggleEngine, useLocal } from './controls'

const DRIVE = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight'])

export function useControls() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement, tag = t?.tagName
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (tag === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter')) return
      if (e.key === '/' && useUI.getState().mode === 'workshop') { e.preventDefault(); focusFind(); return }
      if (DRIVE.has(e.code)) {
        keys.add(e.code)
        if (e.code === 'KeyW' || e.code === 'ArrowUp') held.brake = 0
        if (e.code === 'KeyS' || e.code === 'ArrowDown') held.throttle = 0
        if (!e.code.startsWith('Shift')) e.preventDefault()
        return
      }
      if (e.repeat) return
      const u = useUI.getState(), l = useLocal.getState(), step = (d: number) => { if (!u.auto) pick(vehicle.target + d) }
      switch (e.code) {
        case 'KeyE': toggleEngine(); break
        case 'KeyQ': case 'Comma': step(-1); break
        case 'KeyZ': case 'Period': step(1); break
        case 'KeyR': pick(-1); break
        case 'KeyN': pick(0); break
        case 'KeyC': if (u.mode === 'drive') nextCam(); else u.go('car'); break
        case 'KeyL': u.set({ lights: !u.lights }); break
        case 'KeyH': l.set({ help: !l.help }); break
        case 'Escape': l.set({ help: false }); u.set({ specs: false }); close(); break
      }
    }
    const up = (e: KeyboardEvent) => keys.delete(e.code)
    // a mouse click should not leave focus on a control, or Space and the arrows would work it while driving
    const unfocus = () => setTimeout(() => {
      const a = document.activeElement as HTMLElement | null
      if (a && useUI.getState().mode === 'drive' && (a.tagName === 'BUTTON' || (a as HTMLInputElement).type === 'range')) a.blur()
    })
    const hide = () => { if (document.hidden) releaseAll() }
    window.addEventListener('keydown', down); window.addEventListener('keyup', up)
    window.addEventListener('blur', releaseAll); window.addEventListener('pointerup', unfocus)
    document.addEventListener('visibilitychange', hide)
    let id = 0, last = performance.now()
    const loop = (t: number) => { tick(Math.min(0.05, Math.max(0, (t - last) / 1000))); last = t; id = requestAnimationFrame(loop) }
    id = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(id); releaseAll()
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up)
      window.removeEventListener('blur', releaseAll); window.removeEventListener('pointerup', unfocus)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])
}
