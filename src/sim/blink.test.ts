import { describe, expect, it } from 'vitest'
import { useUI } from '../store'
import { FLASH_HZ, flashing, type Signals } from './blink'

const ON = 0.1 / FLASH_HZ, OFF = 0.6 / FLASH_HZ
const both = (u: Signals, t: number) => [flashing(u, -1, t), flashing(u, 1, t)]
describe('indicators and hazard lights', () => {
  it('start with everything off', () => { expect(useUI.getState().hazard).toBe(false); expect(both(useUI.getState(), ON)).toEqual([false, false]) })
  it('follow the stalk on one side only', () => {
    expect(both({ indicator: -1, hazard: false }, ON)).toEqual([true, false])
    expect(both({ indicator: 1, hazard: false }, ON)).toEqual([false, true])
    expect(both({ indicator: 1, hazard: false }, OFF)).toEqual([false, false])
  })
  it('flash both sides together with the hazard switch, wherever the stalk is', () => {
    for (const indicator of [-1, 0, 1] as const) {
      expect(both({ indicator, hazard: true }, ON)).toEqual([true, true])
      expect(both({ indicator, hazard: true }, OFF)).toEqual([false, false])
    }
  })
  it('go back to the stalk when the hazard switch is released', () => {
    const { set } = useUI.getState()
    set({ indicator: -1 }); set({ hazard: true }); expect(both(useUI.getState(), ON)).toEqual([true, true])
    set({ hazard: false }); expect(both(useUI.getState(), ON)).toEqual([true, false]); set({ indicator: 0 })
  })
  it('flash at a legal rate', () => { expect(FLASH_HZ * 60).toBeGreaterThanOrEqual(60); expect(FLASH_HZ * 60).toBeLessThanOrEqual(120) })
})
