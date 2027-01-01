import { describe, expect, it } from 'vitest'
import { GEARBOX_ITEMS } from '../scene/gearbox/items'
import { CONFLICTS, CONSUMABLES, DIFFERENTIAL_SHIMS, DIRECTIONS, FASTENERS, FAULTS, GROUPS, ITEM_COUNT, LIMITS, MAINSHAFT_SHIMS, REPLACE_PARTS, SHAFTS, SHIM_INFO, SITS_ON, SOURCES, STEPS, TOOLS, UNKNOWNS, differentialShim, mainshaftShim } from './rebuild'
import type { Fastener, Figure, GroupId, KnownFigure, Tool } from './rebuild'

const IDS = new Set([...Object.keys(GEARBOX_ITEMS), 'clutchHousing', 'transmissionHousing'])
const fasteners = Object.entries(FASTENERS) as [string, Fastener][]
const badIds = (ids: readonly (string | null)[]) => ids.filter((i) => i !== null && !IDS.has(i))
const known = (f: Figure): f is KnownFigure => f.known

/** Every figure in the file, with a name for the failure message. */
const FIGURES: [string, Figure][] = [
  ...LIMITS.flatMap((l): [string, Figure][] => [[`${l.id} standard`, l.standard], ...(l.limit ? [[`${l.id} limit`, l.limit] as [string, Figure]] : [])]),
  ...fasteners.flatMap(([id, f]): [string, Figure][] => [[`${id} torque`, f.torque], ...(f.length ? [[`${id} length`, f.length] as [string, Figure]] : [])]),
  ...STEPS.flatMap((s) => (s.figures ?? []).map((f): [string, Figure] => [`${s.id} ${f.label}`, f.figure])),
  ['spring washer', SHIM_INFO.mainshaft.springWasher], ['mainshaft clearance', SHIM_INFO.mainshaft.clearance], ['differential clearance', SHIM_INFO.differential.clearance],
]

describe('rebuild data', () => {
  it('names only parts that exist', () => {
    const all = [
      ...STEPS.flatMap((s) => [...s.items, ...(s.removes ?? []), ...(s.fits ?? []), ...(s.replace ?? [])]), ...fasteners.map(([, f]) => f.item), ...LIMITS.flatMap((l) => l.parts), ...DIRECTIONS.map((d) => d.part),
      ...Object.values(GROUPS).flatMap((g) => g.items), ...SHAFTS.flatMap((s) => s.items), ...Object.keys(ITEM_COUNT), ...REPLACE_PARTS.map((p) => p.part), ...FAULTS.flatMap((f) => f.parts), ...UNKNOWNS.flatMap((u) => u.parts), ...SITS_ON.flat().filter((x) => !(x in GROUPS)),
    ]
    expect(badIds(all)).toEqual([])
  })

  it('uses each id once and links only to rows that exist', () => {
    for (const list of [STEPS, LIMITS, DIRECTIONS, FAULTS, CONFLICTS, UNKNOWNS]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length)
    const limits = new Set(LIMITS.map((l) => l.id)), directions = new Set(DIRECTIONS.map((d) => d.id))
    for (const s of STEPS) {
      expect((s.limits ?? []).filter((l) => !limits.has(l)), s.id).toEqual([])
      expect((s.directions ?? []).filter((d) => !directions.has(d)), s.id).toEqual([])
      for (const d of s.directions ?? []) expect(s.items, `${s.id} ${d}`).toContain(DIRECTIONS.find((x) => x.id === d)!.part)
    }
    const used = <K extends 'limits' | 'directions' | 'fasteners' | 'tools' | 'uses'>(k: K) => new Set<string>(STEPS.flatMap((s) => (s[k] ?? []) as string[]))
    expect([...limits].filter((l) => !used('limits').has(l))).toEqual([])
    expect([...directions].filter((d) => !used('directions').has(d))).toEqual([])
    // the gear lever in the cabin and the master cylinder stay in the car, and the studs stay in the housing
    expect(fasteners.map(([id]) => id).filter((f) => !used('fasteners').has(f)).sort()).toEqual(['cableGrommet', 'leverHousing', 'masterNuts', 'mountStud', 'releaseForkBolt'])
  })

  it('gives every figure a source, and unknown figures no number', () => {
    for (const [name, f] of FIGURES) {
      if (known(f)) {
        expect(f.sources.length, name).toBeGreaterThan(0)
        expect([f.value, f.min, f.max].some((v) => Number.isFinite(v)), name).toBe(true)
        if (f.min !== undefined && f.max !== undefined) expect(f.max, name).toBeGreaterThan(f.min)
      } else {
        expect(Object.values(f).some((v) => typeof v === 'number'), name).toBe(false)
        expect(f.why && f.settle, name).toBeTruthy()
        if (/\d N·m/.test(f.why)) expect(f.says, name).toBe('Two figures') // a figure in the reason must not look like the answer
      }
    }
    for (const row of [...STEPS, ...LIMITS, ...DIRECTIONS, ...FAULTS, ...REPLACE_PARTS, ...SHAFTS, ...fasteners.map(([, f]) => f), ...Object.values(TOOLS) as Tool[], ...Object.values(CONSUMABLES)]) {
      expect(row.sources.length, JSON.stringify(row).slice(0, 80)).toBeGreaterThan(0)
      for (const s of row.sources) expect(s in SOURCES, s).toBe(true)
    }
  })

  it('links each manual page by its full page code', () => {
    for (const [id, s] of Object.entries(SOURCES)) if (s.level === 'honda-earlier' && /^SAA2/.test(s.page)) expect(s.url, id).toMatch(new RegExp(`/${s.page.split(',')[0]}\\.HTML$`))
  })

  it('never calls a figure from the earlier manual a 2008 figure', () => {
    for (const [name, f] of FIGURES) if (known(f)) {
      expect(f.sources.some((s) => SOURCES[s].level === f.level), name).toBe(true)
      if (f.level === 'honda-earlier') expect(f.support, name).not.toBe('read-for-2008')
    }
  })

  it('puts each service limit on the worn side of the standard', () => {
    for (const l of LIMITS) {
      expect(l.limit === null, l.id).toBe(l.limitIs === null)
      if (!l.limit || !known(l.limit) || !known(l.standard)) continue
      if (l.limitIs === 'max') expect(l.limit.value!, l.id).toBeGreaterThan(l.standard.max!)
      else expect(l.limit.value!, l.id).toBeLessThan(l.standard.min!)
    }
  })

  it('sends each unknown direction to the owner, not to a guess', () => {
    for (const d of DIRECTIONS.filter((x) => x.points === 'unknown')) expect(UNKNOWNS.find((u) => u.id === 'faces')!.parts, d.id).toContain(d.part)
  })

  it('ties every conflict to steps that exist', () => {
    const ids = new Set(STEPS.map((x) => x.id))
    for (const c of CONFLICTS) { expect(c.steps.length, c.id).toBeGreaterThan(0); expect(c.steps.filter((x) => !ids.has(x)), c.id).toEqual([]) }
  })

  it('mentions every gearbox part in at least one step', () => {
    const used = new Set(STEPS.flatMap((s) => s.items as string[]))
    expect(Object.keys(GEARBOX_ITEMS).filter((id) => !used.has(id))).toEqual([])
  })
})

describe('strip-down against assembly', () => {
  /** Runs the whole procedure and keeps what is off the car. Returns every place where the order cannot work. */
  const run = (steps = STEPS) => {
    const off = new Set<string>(), faults: string[] = [], touched = new Set<string>()
    const groupOf = (id: string) => (Object.keys(GROUPS) as GroupId[]).filter((g) => (GROUPS[g].items as readonly string[]).includes(id))
    for (const s of steps) {
      for (const p of [...(s.removes ?? []), ...(s.groupsOff ?? [])] as string[]) {
        if (off.has(p)) faults.push(`${s.id}: ${p} is already off`)
        for (const [top, under] of SITS_ON) if (under === p && !off.has(top)) faults.push(`${s.id}: ${top} still sits on ${p}`)
        for (const g of groupOf(p)) if (!off.has(g)) faults.push(`${s.id}: ${p} comes off while its ${g} is still in`)
        off.add(p); touched.add(p)
      }
      for (const p of [...(s.fits ?? []), ...(s.groupsOn ?? [])] as string[]) {
        if (!off.has(p)) faults.push(`${s.id}: ${p} is already on`)
        for (const [top, under] of SITS_ON) if (top === p && off.has(under)) faults.push(`${s.id}: ${p} goes on before ${under}`)
        if (p in GROUPS) for (const m of GROUPS[p as GroupId].items) if (off.has(m)) faults.push(`${s.id}: ${p} goes in without ${m}`)
        off.delete(p)
      }
    }
    return { faults, left: [...off], touched }
  }

  it('takes nothing off from under another part, and refits nothing before what sits under it', () => {
    const { faults, left } = run()
    expect(faults).toEqual([])
    expect(left).toEqual([])
  })

  it('moves every part named in the sitting order, apart from the two shafts and castings left whole', () => {
    const { touched } = run()
    expect([...new Set(SITS_ON.flat())].filter((p) => !touched.has(p)).sort()).toEqual(['gbShiftCover'])
  })

  it('notices a wrong order', () => {
    const swap = [...STEPS], a = swap.findIndex((s) => s.id === 'counter-on-3'), b = swap.findIndex((s) => s.id === 'counter-on-45')
    ;[swap[a], swap[b]] = [swap[b], swap[a]]
    expect(run(swap).faults).toContain('counter-on-45: gbGear4c goes on before gbGear3c')
    expect(run(STEPS.filter((s) => s.id !== 'case-washers')).left).toContain('gbWasher36')
  })

  it('opens and closes the same fasteners in the casing', () => {
    const both = (['joint', 'sealingScrew', 'setScrew', 'shiftCover', 'reverseFork', 'lockCam', 'drain', 'filler', 'speedSensor', 'piece5R', 'shiftArm', 'roller', 'locknut', 'finalGear'] as const)
    for (const f of both) {
      const at = STEPS.map((s, i) => (s.fasteners?.includes(f) ? i : -1)).filter((i) => i >= 0)
      const off = STEPS.findIndex((s) => s.removes?.includes(FASTENERS[f].item)), on = STEPS.findIndex((s) => s.fits?.includes(FASTENERS[f].item))
      expect(at, f).toContain(off); if (f !== 'filler') expect(at, f).toContain(on); expect(on, f).toBeGreaterThan(off)
    }
  })

  it('takes the trial shaft apart before the final build', () => {
    const at = (id: string) => STEPS.findIndex((x) => x.id === id)
    expect(at('shim-main-apart')).toBeGreaterThan(at('shim-main-measure')); expect(at('shim-main-apart')).toBeLessThan(at('main-on-3'))
  })

  it('lifts the car first, lowers it after the hoist is off, and gives the filler torque only with the oil in', () => {
    const at = (id: string) => STEPS.findIndex((x) => x.id === id), last = (f: string) => STEPS.map((x) => (x.fasteners as string[] | undefined)?.includes(f) ?? false).lastIndexOf(true)
    expect(at('rem-lift')).toBe(0); expect(at('refit-wheels')).toBeGreaterThan(at('refit-top')); expect(last('wheel')).toBe(at('refit-wheels'))
    expect(STEPS.filter((x) => x.fits?.length && x.fasteners?.includes('filler'))).toEqual([]); expect(last('filler')).toBe(at('fluid-fill'))
  })

  it('measures the mainshaft for its shim before the final build, and proves it before the sealant', () => {
    const at = (id: string) => STEPS.findIndex((s) => s.id === id)
    expect(at('shim-main-measure')).toBeGreaterThan(at('seal-on-input'))
    expect(at('shim-main-measure')).toBeLessThan(at('main-on-3'))
    expect(at('case-endplay')).toBeGreaterThan(at('case-washers'))
    expect(at('case-endplay')).toBeLessThan(at('case-shafts'))
    expect(at('shim-diff-measure')).toBeLessThan(at('case-diff'))
  })
})

describe('shims', () => {
  it("matches Honda's worked example", () => {
    const r = mainshaftShim(2.41, 0.22)
    expect(r).toMatchObject({ known: true, max: 1.77, min: 1.7, shim: { thickness: 1.74, partNumber: '23969-P21-000', chartLetter: 'AM' } })
  })

  it("holds Honda's charts", () => {
    expect(MAINSHAFT_SHIMS).toHaveLength(41); expect(DIFFERENTIAL_SHIMS).toHaveLength(17)
    expect(MAINSHAFT_SHIMS[0]).toEqual({ chartLetter: 'A', thickness: 0.6, partNumber: '23931-P21-000' })
    expect(MAINSHAFT_SHIMS[25]).toEqual({ chartLetter: 'Z', thickness: 1.35, partNumber: '23956-P21-000' })
    expect(MAINSHAFT_SHIMS[40]).toEqual({ chartLetter: 'AO', thickness: 1.8, partNumber: '23971-P21-000' })
    expect(DIFFERENTIAL_SHIMS[8]).toEqual({ chartLetter: 'J', thickness: 1.8, partNumber: '41449-PL3-A000' })
    expect(DIFFERENTIAL_SHIMS[9]).toEqual({ chartLetter: 'K', thickness: 1.05, partNumber: '41450-PL3-A000' })
    expect(DIFFERENTIAL_SHIMS[16]).toEqual({ chartLetter: 'S', thickness: 1.75, partNumber: '41457-PL3-A000' })
  })

  it('always leaves the end play inside the standard, or says that it cannot answer', () => {
    for (let sum = 1000; sum <= 3200; sum += 5) {
      const r = mainshaftShim(sum / 1000, 0)
      if (r.known) { expect(r.clearance).toBeGreaterThanOrEqual(0.11); expect(r.clearance).toBeLessThanOrEqual(0.18) } else expect(sum < 1460 || sum > 2730, String(sum)).toBe(true)
    }
  })

  it('says not known outside the chart or without a reading', () => {
    for (const [a, b] of [[NaN, 0.2], [2.4, NaN], [-1, 0.2], [2.4, -0.1], [0.5, 0], [5, 1], [Infinity, 0]]) expect(mainshaftShim(a, b).known).toBe(false)
    for (const [a, b] of [[NaN, 0.1], [1.2, NaN], [1.22, 0.05], [1.2, -0.01], [1.8, 0.3]]) expect(differentialShim(a, b).known).toBe(false)
  })

  it('keeps a differential shim inside the standard and offers others above it', () => {
    expect(differentialShim(1.2, 0.05)).toMatchObject({ known: true, keep: true })
    const r = differentialShim(1.2, 0.15)
    expect(r.known && !r.keep && r.choices.map((c) => [c.shim.thickness, c.clearance])).toEqual([[1.3, 0.05], [1.25, 0.1], [1.35, 0]])
  })
})
