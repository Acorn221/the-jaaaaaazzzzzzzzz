import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { useUI, type Opening } from '../../store'
import { goBack } from '../find/actions'
import { TARGETS } from '../find/targets'
import { CARDS } from '../wiring/cards'
import { pickWire, useWiring } from '../wiring/state'
import { BoxMap } from './BoxMap'
import { BOX, SLOT, SLOTS, type BoxId } from './boxes'
import { DATA } from './load'
import { AREAS, amps, buy, called, cards, CHEWED, colour, COVER, drawn, FAN, fansOwn, guessed, beside, both, NOT_HOME, OLDER, mend, order, PLACE, plain, question, redLines, SAME, slotLines, shared, unsure, wanted, WIRES, type Cover, type Step } from './model'
import { circuitOf } from './problems'
import { goTo, leave, show, useCover, useFault } from './state'
import { Worn, WornStop } from '../wrong/Worn'
import './fault.css'

const D = DATA, cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const Est = ({ of = 'Estimated' }: { of?: string }) => <span className="mark estimated">{of}</span>
/** Slots without a fuse, and relay places nobody could name */
const UNUSED = new Set(SLOTS.filter(s => (s.kind === 'fuse' ? !D.fuses[s.key] : !Object.values(D.relays).some(r => r.slot === s.key))).map(s => s.key))
const Show = ({ children = 'Show me', go }: { children?: ReactNode; go: () => void }) => {
  const before = useUI(u => u.before)
  return <div className="acts"><button type="button" className="btn main" onClick={go}>{children}</button>{before && <button type="button" className="btn" onClick={goBack}>Go back</button>}</div>
}
const opens = (id: string): Opening[] => { const p = TARGETS.get(id)!.place; return id === 'headlightBulb' || id === 'frontIndicatorBulb' || id === 'sidelightBulb' || p.area === 'bay' ? ['bonnet'] : p.open ?? [] }
const doors = (box: BoxId): Opening[] => [box === 'bonnet' ? 'bonnet' : 'FR']
function How({ src, notes, extra }: { src: string[]; notes: string[]; extra?: string }) {
  const l = [...new Set(src)].map(k => D.sources[k] ?? k)
  return <details><summary>How we know</summary>{notes.map(n => <p key={n}>{n}</p>)}{extra && <p>{extra}</p>}<ul>{l.map(s => <li key={s}>{s}</li>)}</ul></details>
}
function Frame({ title, count, onBack, onClose, children, at }: { title: string; count?: string; onBack: () => void; onClose: () => void; children: ReactNode; at: string }) {
  const box = useRef<HTMLElement>(null)
  useEffect(() => { box.current?.scrollTo(0, 0) }, [at])
  return <aside ref={box} className="panel part fault" aria-label={title} data-pane="auto">
    <div className="head"><button type="button" className="btn" onClick={onBack}>Back</button><h2 aria-live="polite">{title}</h2><button type="button" className="btn" onClick={onClose}>Close</button></div>
    {count && <p className="count">{count}</p>}{children}
  </aside>
}
/** Asked once, before the first number in the cabin box is shown. */
function Ask() {
  const set = (cover: Cover) => useCover.setState({ cover })
  return <><p className="answer">What is the highest number on your fuse cover?</p><p>{BOX.cabin.look} {BOX.cabin.open}</p>
    <div className="list"><button type="button" className="btn" onClick={() => set(29)}>29<small>{D.identify.box29.replace(/^.*?: /, '')}</small></button><button type="button" className="btn" onClick={() => set(23)}>23<small>{D.identify.box23.replace(/^.*?: /, '')}</small></button><button type="button" className="btn" onClick={() => set(0)}>I can’t see it</button></div>
    <Show go={() => goTo({ box: 'cabin' }, ['FR'])}>Show me the box</Show>
    <How src={D.identify.src} notes={[D.identify.test]} /></>
}
/** Place, warning and picture of one fuse: all of it in sight on a phone. */
function FuseBlock({ s: { fuse, either }, care }: { s: Step; care?: string }) {
  const p = fuse!, s = SLOT.get(p.key), b = BOX[p.box]
  return <>
    <p className="big">{cap(b.name.replace('the fuse box ', ''))}{s && `, ${either ? `${p.no}: ` : ''}${s.where}`}.{either && ` ${either.no}: ${SLOT.get(either.key)!.where}.`}</p>
    {care && <p className="care">{care}</p>}
    {!s ? <p>{OLDER}</p> : <BoxMap box={p.box} on={p.key} unused={UNUSED} small />}
    {unsure(p) && <p>{unsure(p)}</p>}
    {s && <p className="count">{b.view} {b.open}{p.box === 'cabin' && ` ${SAME}`}</p>}
  </>
}
const still = (name: string) => { const n = name[0].toLowerCase() + name.slice(1); return /s$/.test(n) ? `Do the ${n} still work?` : `Does the ${n.replace(', ', '’s ')} still work?` }
function Walk({ id, onBack, onClose }: Props) {
  const c = D.circuits.find(x => x.id === id)!, cover = useCover(s => s.cover), [n, setN] = useState(0), [dead, setDead] = useState<boolean | null>(null), [other, setOther] = useState<string | null>(null), before = useUI(u => u.before)
  const others = question(c, D, cover ?? 29), first = !!others && dead === null, list = order(c, D, cover ?? 29, !!dead), s: Step = list[n], next = list[n + 1], red = redLines(s, c, D), asks = !first && cover === null && !!(s.fuse?.box === 'cabin' || s.fuses?.some(f => f.box === 'cabin'))
  const lit = asks || first ? null : other ?? s.slot ?? null, box = asks || !first && s.fuse?.box === 'cabin' ? 'cabin' as const : lit ? SLOT.get(lit)?.box ?? null : null, runs = first ? '' : (s.runs ?? []).join('|'), part = first || box ? null : s.part ?? null, side = part?.side, pid = part?.id, name = part?.name, at = part?.at
  useEffect(() => { show({ lit, box, runs: runs ? runs.split('|') : null, part: pid ? { id: pid, side, name, at } : null }) }, [lit, box, runs, pid, side, name, at])
  const to = (k: number) => { setOther(null); setN(k) }, back = () => { if (n) to(n - 1); else if (dead !== null) setDead(null); else onBack() }
  const see = box ? () => goTo({ box }, doors(box)) : s.runs?.length ? () => goTo({ runs: s.runs!, plug: s.plug }, under(s.runs!)) : part ? () => goTo({ part }, opens(part.id)) : null
  if (others && first) return <Frame title={c.name} at={id} onBack={onBack} onClose={onClose}>
    <p className="answer">{others.length > 1 ? 'Does any of these still work?' : still(others[0])}</p>
    {others.length > 1 && <ul>{others.map(o => <li key={o}>{o}</li>)}</ul>}
    <div className="list"><button type="button" className="btn" onClick={() => setDead(false)}><b>Yes</b><small>The fuse is good. Look at the bulb.</small></button><button type="button" className="btn" onClick={() => setDead(true)}><b>No</b><small>Look at the fuse.</small></button></div>
    {list[0].care && list[0].id === 'fuse' ? <p className="care">{list[0].care}</p> : c.warning && <p className="care">{c.warning.replace('until at least', 'until')}</p>}
  </Frame>
  return <Frame title={c.name} count={list.length > 1 ? `Check ${n + 1} of ${list.length}` : undefined} at={`${id}${n}${dead}`} onBack={back} onClose={onClose}>
    {asks ? <Ask /> : <>
    {!n && <WornStop circuit={id} />}
    <p className="answer">{s.title}{s.tag && <Est of={s.tag} />}</p>
    {red.top && <p className="care">{red.top}</p>}
    {s.fuse && <FuseBlock s={s} care={red.fuse} />}
    {red.care && <p className="care">{red.care}</p>}
    {s.say.filter(t => !(others && s.fuse && t.startsWith('This fuse is good'))).map(t => <p key={t}>{t}</p>)}
    {s.fuse && buy(s.fuse, D) && !D.fuses[s.fuse.key]?.warning && <p>{buy(s.fuse, D)}</p>}
    {c.checkLid && s.fuse && !s.say.some(t => t.includes(COVER)) && <p>{COVER}</p>}
    {s.fuses && <div className="list">{s.fuses.map(f => <button key={f.key} type="button" className="btn" aria-pressed={other === f.key} onClick={() => setOther(f.key)}><b>{called(f)}{amps(f) && `, ${amps(f)}`}</b> {guessed(f.box, f.level) && <Est of="Number estimated" />}<small>{cap(BOX[f.box].name.replace('the fuse box ', ''))}{SLOT.has(f.key) && `, ${SLOT.get(f.key)!.where}`}. {f.job} {unsure(f)}</small></button>)}</div>}
    {s.id === 'relay' && lit && box && <BoxMap box={box} on={lit} unused={UNUSED} small />}
    {s.plugs?.map(p => <Fragment key={p.at}><h3>{p.at}{p.ways ? `, ${p.ways} ${p.ways === 1 ? 'wire' : 'wires'}` : ''}</h3>{p.wires.length > 0 && <ul>{p.wires.map(w => <li key={w.colour + w.job}><b>{cap(colour(w.colour))}</b>: {plain(w.job)}</li>)}</ul>}{p.wires.length ? p.moreWires && <p>More wires than these run here.</p> : <p>Colours not known.</p>}</Fragment>)}
    {!see && (s.id === 'plug' || s.id === 'earth' && s.tag) && <p className="soft">Not drawn on the car.</p>}
    {!n && <Worn circuit={id} />}
    <How src={s.src} notes={s.notes} />
    <div className="nav">{see && <button type="button" className={next ? 'btn' : 'btn main'} onClick={see}>Show me</button>}{see && before && <button type="button" className="btn" onClick={goBack}>Go back</button>}{next && <button type="button" className="btn main" onClick={() => to(n + 1)}>Next: {next.go}</button>}</div>
    </>}
  </Frame>
}

const under = (runs: string[]): Opening[] => (runs.some(r => /headlamp|front run bay|fan|G201|G202|G301|battery|x-wing|front wiper|compressor/.test(r)) ? ['bonnet'] : [])
/** Runs that bring the supply to the cabin box: not what one of its fuses feeds, but for the two circuits that go back out through them */
const SUPPLY = new Set(['x-wing-right', 'x-bulkhead-right'])
function Boxes({ q, onBack, onClose }: Props) {
  const first = wanted(q, D), two = !!shared(q, D), [box, setBox] = useState<BoxId>(first.box), [asked, setKey] = useState<string | null>(first.key ?? null), cover = useCover(s => s.cover), asks = box === 'cabin' && cover === null, older = box === 'cabin' && cover === 23, key = older ? asked?.replace('cabin29', 'cabin23') ?? null : asked // the number that was typed, in one's own box
  useEffect(() => { useFault.setState({ tap: k => { if (useCover.getState().cover) setKey(k); else if (k.startsWith('bonnet') || k.includes(':bonnet:') || useCover.getState().cover === 0) setKey(k) } }); return () => useFault.setState({ tap: null }) }, [])
  const s = key ? SLOT.get(key) ?? { key, no: key.split(':')[1], kind: 'fuse' as const, where: '' } : undefined, f = key ? D.fuses[key] : undefined, relays = Object.values(D.relays).filter(r => r.slot === key && key), circuits = D.circuits.filter(c => (key && f?.circuits.includes(c.id)) || relays.length && c.relays.some(r => relays.some(x => D.relays[r.id] === x)))
  const wires = key ? drawn([...new Set(circuits.flatMap(c => c.route.runs.filter(r => box === 'bonnet' || !SUPPLY.has(r) || c.id === 'wiper-front' || c.id === 'washers')))]).join('|') : '', [wired, setWired] = useState<string | null>(null), on = !!key && wired === key
  useEffect(() => { show({ lit: asks || older ? null : key, box, runs: on && wires ? wires.split('|') : null }) }, [key, box, asks, older, on, wires])
  const head = box === 'bonnet' ? 'bonnet:' : older ? 'cabin23:' : 'cabin29:', numbers = (older ? Object.keys(D.fuses) : SLOTS.filter(x => x.kind === 'fuse').map(x => x.key)).filter(k => k.startsWith(head)).sort((a, b) => +a.split(':')[1] - +b.split(':')[1])
  const change = (b: BoxId) => { setBox(b); setKey(null) }
  return <Frame title="Fuses and relays" at={key ?? box} onBack={key ? () => setKey(null) : onBack} onClose={onClose}>
    <div className="seg" role="group" aria-label="Which box" style={{ marginTop: 8 }}>{(['bonnet', 'cabin'] as const).map(b => <button key={b} type="button" aria-pressed={b === box} onClick={() => change(b)}>{BOX[b].short}</button>)}</div>
    {asks ? <Ask /> : <>
    {box === 'cabin' && <p>{older ? OLDER : SAME} {!key && <Est of="Numbers estimated" />}</p>}
    {!older && <BoxMap box={box} on={key} unused={UNUSED} pick={setKey} small={!!key} />}
    {!s && <>
      <p>{older ? 'Pick its number.' : 'Tap a fuse or relay here or on the car, or pick its number.'}</p>
      <div className="numbers">{numbers.map(k => <button key={k} type="button" className="btn" onClick={() => setKey(k)}>{k.split(':')[1]}</button>)}</div>
      <p className="count">{BOX[box].view} {BOX[box].look}</p>
      <Show go={() => goTo({ box }, doors(box))}>Show me the box</Show>
    </>}
    {s && <>
      <p className="answer">{s.kind === 'fuse' ? `${called({ box, no: s.no })}${f && amps(f) ? `, ${amps(f)}` : ''}` : relays.length ? relays.map(r => r.name).join(', ') : 'Relay place'}{(box === 'cabin' || (f ?? relays[0])?.level !== 'certain') && <Est of={s.kind === 'fuse' ? 'Number estimated' : 'Position estimated'} />}</p>
      {two && key === first.key && both(q, key!, D) && <p>{both(q, key!, D)}</p>}
      {s.where && <p className="big">{cap(s.where)}.</p>}
      <Show go={() => (on ? goTo({ runs: wires.split('|') }, under(wires.split('|'))) : goTo({ box }, doors(box)))}>{on ? 'Show me the wires' : undefined}</Show>
      {wires && <button type="button" className="btn wires" aria-pressed={on} onClick={() => setWired(on ? null : key)}>{on ? 'Hide its wires' : 'Show its wires'}</button>}
      {on && <><Est of="Route estimated" /><p className="care">{WIRES} {cards(wires.split('|'))}</p></>}
      {fansOwn(s.key) && <p className="care">{FAN}</p>}
      {slotLines(s.kind, s.key, f?.warning, circuits).map(t => <p key={t} className="care">{t}</p>)}
      {f && <><p><b>Feeds</b></p><ul>{f.feeds.map(x => <li key={x}>{x}</li>)}</ul></>}
      {f ? <>{unsure(f) && <p>{unsure(f)}</p>}{!f.warning && buy({ ...f, key: key! }, D) && <p>{buy({ ...f, key: key! }, D)}</p>}{f.lid && <p>On the cover: “{f.lid}”.</p>}</> : s.kind === 'fuse' ? <p>Not known what it feeds. {COVER}</p> : null}
      {relays.map(r => <Fragment key={r.name}>{!r.name.toLowerCase().includes(r.does.toLowerCase().replace(/\.$/, '')) && <p>{r.does}</p>}<p>{r.part ? `Part number ${r.part}.` : 'Part number not known.'}</p>{r.sameAs.length > 0 && <p>{D.swapTest.text}</p>}</Fragment>)}
      {s.kind === 'relay' && !relays.length && <p>We do not know what sits here. {COVER}</p>}
      <How src={[...(f?.src ?? []), ...relays.flatMap(r => r.src)]} notes={[f, ...relays].flatMap(x => (x?.note ? [x.note] : []))} />
    </>}
    </>}
  </Frame>
}

function Cable({ onBack, onClose }: Props) {
  const [area, setArea] = useState<string | null>(null), picked = useWiring(w => w.picked), near = useFault(s => s.near), [own, setOwn] = useState<string | null>(null)
  const all = Object.entries(D.runs), areas = AREAS.filter(a => all.some(([, r]) => r.area === a)), id = own ?? picked
  const ids = all.filter(([, r]) => r.area === area).map(([k]) => k), lit = area ? drawn(ids).join('|') : ''
  // with a run picked, all are drawn and that one is red; with only an area picked, its runs are lit
  useEffect(() => { show({ cable: true, runs: !id && lit ? lit.split('|') : null, picked: id && id in CARDS ? id : null }) }, [lit, id])
  const none = !id && near[0] === 'none', back = () => { if (id) { setOwn(null); pickWire(null); useFault.setState({ near: [] }) } else if (area) setArea(null); else onBack() }
  const take = (k: string) => { useFault.setState({ near: [] }); setOwn(k in CARDS ? null : k); pickWire(k in CARDS ? k : null) }
  const name = (k: string) => D.runs[k]?.name ?? CARDS[k]?.name ?? k, others = near.filter(k => k !== id && k !== 'none').slice(0, 5)
  const feeds = (k: string) => { const l = D.runs[k]?.cut ?? [], more = l.length - 3; return !l.length ? '' : `Stops working: ${l.slice(0, 3).map(x => plain(x.replace(/\.$/, ''))).map(x => (/^.[A-Z]/.test(x) ? x : x[0].toLowerCase() + x.slice(1))).join(', ')}${more > 0 ? ` and ${more} more` : ''}.` }
  const button = (k: string) => <button key={k} type="button" className="btn" onClick={() => take(k)}>{name(k)}<small>{feeds(k)}{!(k in CARDS) && ' Not drawn on the car.'}</small>{mend(k, D).stop && <span className="mark garage">{NOT_HOME.slice(0, -1)}</span>}</button>
  const r = id ? D.runs[id] : undefined, c = id ? CARDS[id] : undefined, m = mend(id ?? '', D), stops = id ? [...new Set([...(r?.cut ?? []), ...(r?.cut.length ? [] : D.circuits.filter(x => x.route.runs.includes(id) || r?.passes.includes(x.id)).map(x => x.name))])] : []
  return <Frame title={id ? name(id) : 'Damaged cable'} at={id ?? area ?? ''} onBack={back} onClose={onClose}>
    {!id ? <>
      <p className="care">{WIRES} {CHEWED}</p>
      {!area && <p className="answer">Which area?</p>}
      <p>{area ? 'Pick the cable that is damaged, or tap it on the car.' : 'Tap the place on the car, or pick it here.'}</p>
      {area && lit && <Show go={() => goTo({ runs: lit.split('|') }, /engine/i.test(area) ? ['bonnet'] : [])} />}
      {none && <p role="status">No drawn wires within 15 cm of there. Not all wiring is drawn.</p>}
      <div className="list">{area ? <><h3>{cap(area)}</h3>{ids.map(button)}</> : areas.map(a => <button key={a} type="button" className="btn" onClick={() => setArea(a)}>{cap(a)}</button>)}</div>
    </> : <>
      {(r ? r.level !== 'certain' : c?.level !== 'car') && <p><Est of="Route estimated" /></p>}
      {m.stop ? <p className="care">{m.stop}</p> : <p className="care">{WIRES} {CHEWED}{c && c.level !== 'car' && ` ${PLACE}`}</p>}
      {id in CARDS && <Show go={() => goTo({ runs: [id] }, /engine/i.test(r?.area ?? '') ? ['bonnet'] : [])} />}
      {beside(id, D) && <p className="care">{beside(id, D)}</p>}
      <h3>What stops working</h3>{stops.length ? <ul>{stops.map(x => <li key={x}>{x}</li>)}</ul> : <p>Not known.</p>}
      {c && <><h3>Where it runs</h3><p>{c.way}</p></>}{!m.stop && <p>Look along the whole of it: animals often chew in more than one place.</p>}
      {'wires' in m && <>
        {!!m.plugs.length && <><h3>Plugs at its ends</h3><ul>{m.plugs.map(x => <li key={x}>{x}</li>)}</ul></>}
        <h3>Wire colours</h3><ul>{m.wires.map(x => <li key={x}>{x}</li>)}</ul>
        <h3>To replace it</h3><p>{m.harness}{m.tape && ` Honda’s rodent tape to wrap over a repair: ${m.tape}.`}</p>{m.plug && <p>{m.plug}{m.guess && <> <Est of="Number estimated" /> Compare it with your old plug.</>}</p>}
      </>}
      {others.length > 0 && <><h3>Also close to there</h3><div className="list">{others.map(button)}</div></>}
      <How src={r?.src ?? []} notes={[r?.repairPlug?.note].flatMap(x => x ?? [])} extra={c?.how} />
    </>}
  </Frame>
}

interface Props { id: string; q: string; onBack: () => void; onClose: () => void }
/** The electrical pages of "Something's wrong". */
export function Fault(p: Props) {
  const id = circuitOf(p.id)
  useEffect(() => leave, [])
  return id === 'cable' ? <Cable {...p} /> : id === 'fuses' || !D.circuits.some(c => c.id === id) ? <Boxes key={p.q} {...p} /> : <Walk key={id} {...p} id={id} />
}
