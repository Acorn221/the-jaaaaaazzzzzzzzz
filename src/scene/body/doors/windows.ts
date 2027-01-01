export type Pane = 'FL' | 'FR' | 'RL' | 'RR'
export const PANES: Pane[] = ['FL', 'FR', 'RL', 'RR']
/** 0 is shut, 1 is fully down. `now` follows `want` at the speed of the motor. */
export const windows = {
  want: { FL: 0, FR: 0, RL: 0, RR: 0 } as Record<Pane, number>,
  now: { FL: 0, FR: 0, RL: 0, RR: 0 } as Record<Pane, number>,
  set(p: Pane, v: number) { this.want[p] = Math.min(1, Math.max(0, v)) },
  toggle(p: Pane) { this.want[p] = this.want[p] > 0.5 ? 0 : 1 },
  all(v: number) { for (const p of PANES) this.set(p, v) },
}
if (typeof window !== 'undefined') (window as any).__windows = windows
