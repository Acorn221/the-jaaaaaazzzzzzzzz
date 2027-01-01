import { afterEach, beforeEach, expect, test, vi } from 'vitest'

/* A phone that has asked for the thinned file and then wants the full one while the first is still on its way. */
const jobs: { url: string; answer: (m: unknown) => void }[] = []
class FakeWorker { onmessage: ((e: { data: unknown }) => void) | null = null; onerror = null; postMessage(m: { url: string }) { jobs.push({ url: m.url, answer: d => this.onmessage?.({ data: d }) }) } terminate() {} }
vi.mock('./shapes', () => ({ SHAPES: { gearbox: { small: ['thin.bin', 1], full: ['full.bin', 2] } } }))
vi.mock('./pack', () => ({ unpack: (x: unknown) => x }))
vi.mock('../scene/fx/quality', () => ({ thinned: true }))
beforeEach(() => { vi.resetModules(); jobs.length = 0; vi.stubGlobal('Worker', FakeWorker); vi.stubGlobal('document', { baseURI: 'http://x/' }) })
afterEach(() => { vi.unstubAllGlobals() })

for (const first of ['thin', 'full'] as const) test(`both answers reach whoever asked, the ${first} one first`, async () => {
  const { built, building, whole } = await import('./build'), thin = built('gearbox') as Promise<unknown>
  whole.add('gearbox'); const full = built('gearbox') as Promise<unknown>
  expect(full).not.toBe(thin); expect(building()).toBe(2)
  const send = (n: string) => jobs.find(j => j.url.includes(n))!.answer({ out: n })
  if (first === 'full' && jobs.length > 1) { send('full'); send('thin') } else { send('thin'); send('full') }
  expect(await thin).toBe('thin'); expect(await full).toBe('full'); await Promise.resolve(); expect(building()).toBe(0)
  expect(built('gearbox')).toBe(full); expect(building()).toBe(0)
})
