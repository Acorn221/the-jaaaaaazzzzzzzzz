import { careOf, TARGETS } from '../find/targets'
import { dashed, numbers, torqueText } from '../numbers/lookup'
import { bring, fixesOf, route, SOURCES, tally, takePart, YARD, type Stop, type TakePart, type Way } from '../../data/takeoff'

/** Everything the job page and the saved page say, worked out from the data. No drawing here, so it can be tested. */
const MORE = { clip: 'clips', screw: 'screws', bolt: 'bolts', nut: 'nuts', stud: 'studs', plug: 'plugs' }
export const count = (n: number, k: keyof typeof MORE) => `${n} ${n === 1 ? k : MORE[k]}`
export const plain = (n: string) => n.replace(/,? \(?(left|right)\)?$/, '')
export const list = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`)
/** Honda's numbers for the part itself. */
export const numbersOf = (p: TakePart) => (numbers.get(p.card) ?? []).filter(r => p.num?.some(n => r.name.startsWith(n))).map(r => `${r.name.replace('Headlamp', 'Headlight').replace('Lamp', 'Rear light')}: ${dashed(r.number)}`)
export const VIN = 'Check a number by VIN before ordering, and compare it with your old part.'
/** The marks of a step, alike ones together. */
export function groups(s: Pick<Stop, 'fix' | 'quiet'>) {
  const m = new Map<string, ReturnType<typeof fixesOf>>()
  for (const f of fixesOf([s])) { const k = f.kind + (s.quiet ? f.tool ?? '' : plain(f.name)) + f.evidence.level; m.set(k, [...(m.get(k) ?? []), f]) }
  return [...m.values()]
}
export function summary(id: string, way: Way) {
  const p = takePart(id)!, all = route(id, way), before = [...new Set(route(id, 'off').map(s => s.of))].filter(x => x !== p && (!x.helper || x.why))
  return {
    p, all, before: before.map(x => (x.why ? `${x.name} (${x.why})` : x.name)), tools: bring(id), fixings: tally(all).map(([k, n]) => count(n, k)), under: all.some(s => s.under), reach: all.some(s => s.warnings?.some(w => /^Reach in/.test(w))), hands: all.some(s => s.hands), drain: [...new Set(all.map(s => s.of.drain).filter((d): d is string => !!d))],
    keep: [...new Set([...before, p].flatMap(x => x.keep.map(k => (before.some(b => !b.helper) ? `${x.name}: ${k[0].toLowerCase() + k.slice(1)}` : k))))], check: [p, ...before.reverse()].flatMap(x => x.check), unknown: [...new Set(all.flatMap(s => s.of.unknown))], flat: [...new Set(all.map(s => s.of.flat).filter((d): d is string => !!d))],
  }
}
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const ul = (l: string[]) => `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
/** "3 × screw in the arch edge"; in a quiet step only "4 screws". */
export const label = (g: ReturnType<typeof fixesOf>, s: Pick<Stop, 'quiet'>) => (s.quiet ? count(g.length, g[0].kind) : `${g.length} × ${plain(g[0].name).replace(/^[^,]*, /, '')}`)
export const howOf = (g: ReturnType<typeof fixesOf>, s: Pick<Stop, 'quiet'>) => (s.quiet ? '' : g[0].how ?? '')
/** The notices on the cards of a part and of what the job goes past. The same words as in the finder. */
export const care = (p: TakePart) => (p.helper ? [] : [...new Set([p.card, ...(p.near ?? [])].map(id => careOf(TARGETS.get(id)!)).filter(Boolean))])
/** What a step warns of: its own lines, and at the first step of a part that part's notices. */
export function warnings(s: Stop, way: Way) {
  const l = s.of.steps, first = (way === 'off' ? l[0] : l[l.length - 1]).id === s.id
  return [...new Set([...(first ? care(s.of) : []), ...(s.warnings ?? []), ...(way === 'off' ? s.warnOff ?? [] : [])])]
}
export const low = (t: string) => t[0].toLowerCase() + t.slice(1)
export const tips = (s: Stop, way: Way) => [s.tip, way === 'off' ? s.tipOff : undefined].filter((t): t is string => !!t)
/** Each source once, with all its pages. */
export function sources(stops: Stop[]) {
  const m = new Map<string, string[]>(); for (const k of new Set(stops.flatMap(s => s.sources))) { const x = SOURCES[k], id = `${x.name}|${x.car.replace(/\.$/, '')}`; m.set(id, [...(m.get(id) ?? []), ...(x.page ? [x.page] : [])]) }
  return [...m].map(([k, pages]) => { const [name, car] = k.split('|'); return `${name} (${car})${pages.length ? `: ${pages.join('; ')}` : ''}` })
}
/** One line for a source. */
export const source = (k: string) => { const x = SOURCES[k]; return `${x.name}${x.page ? `, ${x.page}` : ''} (${x.car.replace(/\.$/, '')})` }
/** The fixings of a step in words: how many, where, with what. How to undo a kind of clip or screw is said the first time only. */
function fixings(way: Way) {
  const told = new Set<string>()
  return (x: Stop) => {
    const by = new Map<string, ReturnType<typeof fixesOf>>(); for (const f of fixesOf([x])) { const k = f.kind + (f.tool ?? '') + (way === 'on' ? torqueText(f) ?? '' : ''); by.set(k, [...(by.get(k) ?? []), f]) }
    const rows = [...by.values()].map(g => { const how = way === 'off' && !x.quiet ? g[0].how ?? '' : '', say = how && !told.has(how) ? ` ${how}` : ''; told.add(how)
      return `${count(g.length, g[0].kind)}${!x.where && g.some(f => f.evidence.level === 'estimated') ? ' (position estimated)' : ''}.${g[0].tool ? ` ${g[0].tool}.` : ''}${say}${way === 'on' && torqueText(g[0]) ? ` Torque: ${torqueText(g[0])}.` : ''}` })
    return [...rows, ...(x.where ? [x.where] : [])].map(l => `<small>${esc(l)}</small>`).join('')
  }
}
/** The whole job as a page of its own: it opens without a connection, and prints. */
export function asPage(id: string, way: Way): string {
  const rows = fixings(way), s = summary(id, way), title = `${way === 'off' ? 'Take off' : 'Fit'}: ${s.p.name}`
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>body{font:18px/1.45 system-ui,sans-serif;color:#000;background:#fff;max-width:44em;margin:0 auto;padding:16px}h1{font-size:1.5em}h2{font-size:1.2em;margin:1.4em 0 .3em}ol{padding-left:1.6em}ol>li{padding:.7em 0;border-top:1px solid #777;break-inside:avoid}small{display:block;font-size:.85em}ul{margin:.3em 0;padding-left:1.2em}.w{font-weight:700}label{display:block;font-size:1.1em}input{width:1.3em;height:1.3em;vertical-align:-.2em;margin-right:.5em}</style>
<h1>${esc(title)}</h1><p>UK Honda Jazz 2008, 1.4 i-DSI SE, manual, right-hand drive. Left and right are the car's own.</p>
<h2>In a scrapyard</h2>${ul(YARD)}<h2>Bring</h2>${ul([...s.tools, 'Gloves', 'Safety glasses'])}<p>Fixings: ${esc(list(s.fixings))}.${s.hands ? ' You need a second person.' : ''}</p>
${s.before.length ? `<p>${way === 'off' ? 'Off first' : 'Goes back on after it'}: ${esc(list(s.before.map(low)))}.</p>` : ''}${s.flat.map(f => `<p>Flat battery: ${esc(f)}</p>`).join('')}
<h2>Steps</h2><ol>${s.all.map(x => `<li><label><input type="checkbox">${esc(way === 'off' ? x.text : x.fit)}</label>${warnings(x, way).map(w => `<p class="w">${esc(w)}</p>`).join('')}${rows(x)}${(x.more ?? []).map(m => `<small>${esc(`${m.n}${x.fix?.length ? ' more' : ''} ${m.what} not marked.`)}</small>`).join('')}${x.plugs ? `<small>Plugs and leads: ${esc(x.plugs.join('; '))}.</small>` : ''}${tips(x, way).map(t => `<p>${esc(t)}</p>`).join('')}${x.level === 'estimated' ? '<small>Estimated</small>' : ''}</li>`).join('')}</ol>
${s.keep.length ? `<h2>Keep</h2>${ul(s.keep)}` : ''}${way === 'off' ? `<h2>Before you pay</h2>${ul([...s.p.buy, ...numbersOf(s.p), VIN])}` : `<h2>Check at the end</h2>${ul(s.check)}`}<h2>Not known</h2>${ul(s.unknown)}<h2>How we know</h2>${ul(sources(s.all))}</html>`
}
