import { useEffect, useState } from 'react'

export type Sheet = typeof import('./lookup')
let got: Sheet | null = null, asked: Promise<Sheet> | null = null
/** The part numbers and torques come only when a card or a number search needs them. */
export const loadSheet = () => (asked ??= import('./lookup').then(m => (got = m), e => { asked = null; throw e }))
/** The numbers and torques, null while they load, 'failed' if they did not arrive. Pass false to not ask for them. */
export function useSheet(want = true): Sheet | null | 'failed' {
  const [s, set] = useState<Sheet | null | 'failed'>(got)
  useEffect(() => { if (!want || got) { if (got) set(got); return } let on = true; loadSheet().then(m => on && set(m), () => on && set('failed')); return () => { on = false } }, [want])
  return got ?? s
}
/** The Honda number in what was typed, in capitals without dashes or spaces, or null. All but two of them start with five digits. */
export const numberIn = (q: string) => q.toUpperCase().replace(/[\s.–-]/g, '').match(/(\d{5}|Y766).*/)?.[0] ?? null
