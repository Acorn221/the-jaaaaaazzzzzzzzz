import { expect, it, vi } from 'vitest'

const files = import.meta.glob<string>(['/src/**/*.ts', '/src/**/*.tsx'], { query: '?raw', import: 'default', eager: true }), html = Object.values(import.meta.glob<string>('/index.html', { query: '?raw', import: 'default', eager: true }))[0]
/** '/src/ui/a.ts' and './b' to '/src/ui/b' */
const beside = (f: string, to: string) => new URL(to, `file://${f}`).pathname

it('shows the same first screen before and after the code has loaded', () => {
  const top = /function Top\(\)[\s\S]*?\n}\n/.exec(files['/src/ui/Hud.tsx'])![0], body = html.slice(html.indexOf('<div id="first"'), html.indexOf('<noscript>'))
  const texts = (s: string) => [...s.matchAll(/<(h1|p className="soft"|p class="soft")>([^<{]+)</g)].map(m => m[2])
  const home = top.slice(top.indexOf('{home && <>'), top.indexOf('</>}')), buttons = (s: string) => [...s.matchAll(/<button [^\n]*?>([A-Z][^<{]+)<\/button>/g)].map(m => m[1])
  expect(texts(body)).toEqual(texts(top)); expect(texts(body)).toHaveLength(2)
  expect(buttons(body)).toEqual(['Browse', ...buttons(home), 'More']); expect(buttons(home).length).toBeGreaterThan(3)
})
it('shows a loading screen until the car is up', () => { expect(html).toMatch(/<div id="loading">.*role="status".*Loading the car/); expect(files['/src/ui/start.ts']).toContain("getElementById('loading')") })
it('has the search up before three is loaded', () => {
  const seen = new Set<string>(), queue = ['/src/main.tsx'], far: string[] = []
  while (queue.length) {
    const f = queue.pop()!; if (seen.has(f)) continue; seen.add(f)
    for (const m of files[f].matchAll(/^\s*(?:import|export)\s+(?!type\b)(?:[^'"\n;]*?from\s*)?['"]([^'"]+)['"]/gm)) {
      if (!m[1].startsWith('.')) { if (!/^(react|react-dom\/client|zustand)$/.test(m[1])) far.push(`${f} imports ${m[1]}`); continue }
      const b = beside(f, m[1]), g = [b, `${b}.ts`, `${b}.tsx`, `${b}/index.ts`, `${b}/index.tsx`].find(x => x in files); if (g) queue.push(g); else expect(m[1]).toMatch(/\.css$/)
    }
  }
  expect(far).toEqual([]); expect(seen.size).toBeGreaterThan(20)
})
it('has the background of the room that the car will stand in', async () => {
  const rule = /var phone = (\(function \(\) \{[\s\S]*?\n        \}\)\(\))/.exec(html)![1], seen = new Set<boolean>()
  try {
    for (const search of ['', '?quality=phone', '?quality=high', '?quality=low', '?quality=nonsense', '?quality=', '?part=radio']) for (const saved of [null, 'phone', 'medium', 'nonsense']) for (const coarse of [true, false]) for (const width of [390, 800]) for (const webdriver of [false, true]) for (const found of [null, 'low']) {
      vi.resetModules(); vi.stubGlobal('location', { search }); vi.stubGlobal('localStorage', { getItem: () => saved }); vi.stubGlobal('sessionStorage', { getItem: () => found }); vi.stubGlobal('navigator', { webdriver, hardwareConcurrency: 8 }); vi.stubGlobal('matchMedia', () => ({ matches: coarse })); vi.stubGlobal('screen', { width, height: 900 })
      const { thinned } = await import('../scene/fx/quality'); seen.add(thinned)
      expect(new Function('ask', `return ${rule}`)(search), JSON.stringify({ search, saved, coarse, width, webdriver, found })).toBe(thinned)
    }
  } finally { vi.unstubAllGlobals() }
  expect(seen.size).toBe(2)
})
