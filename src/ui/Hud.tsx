import { Quality } from './Quality'
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from 'react'
import { ENGINE, SPEC_TABLE, type Confidence, type SpecRow } from '../data/spec'
import { cycleOf, pistonY, PIN_TOP, strokeOf } from '../sim/kinematics'
import { input, vehicle } from '../sim/vehicle'
import { deploy, reset, SRS } from '../scene/interior/dash/srs'
import { useSeats } from '../scene/interior/seats/state'
import { windows } from '../scene/body/doors/windows'
import { useUI, type Opening, type UI, type View } from '../store'
import { Card, Trail } from './find/Card'
import { showMe } from './find/actions'
import { Find, openFind } from './find/Find'
import { Legend } from './find/Legend'
import { startLinks } from './find/link'
import { SlicePanel, startSlice } from './Slice'
import { openRebuild, RebuildPanel } from './rebuild/Entry'
import { openTake, TakePanel } from './takeoff/Entry'
import { WiringCard, WiringKey } from './wiring/Entry'
import { showWiring, useWiring } from './wiring/state'
import { WrongPage } from './wrong/Entry'
import { flipAgeing, useAgeing, useWrong } from './wrong/state'
import { held, nextCam, pick, setAuto, setMode, toggleEngine, touch, turnTo, useLocal } from './controls'

function useLive(fn: () => void) {
  const f = useRef(fn); f.current = fn
  useEffect(() => { let id = 0; const go = () => { f.current(); id = requestAnimationFrame(go) }; go(); return () => cancelAnimationFrame(id) }, [])
}
const text = (e: Element | null, s: string) => { if (e && e.textContent !== s) e.textContent = s }

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="field">
      <span className="name">{label}</span>
      <div className="seg" role="group" aria-label={label}>
        {options.map(([v, t]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{t}</button>)}
      </div>
    </div>
  )
}
const Toggle = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) => (
  <button type="button" className="btn" aria-pressed={on} onClick={onClick}>{children}</button>
)

// ---------- top ----------
const VIEWS: [string, [View, string][]][] = [['The car', [['car', 'Outside'], ['cabin', 'Cabin'], ['rear', 'Boot'], ['under', 'Underneath']]], ['Inside it', [['engine', 'Engine'], ['valves', 'Valves'], ['gearbox', 'Gearbox'], ['chassis', 'Chassis']]]]
const CAMS = { chase: 'Behind', bonnet: 'Bonnet', cabin: 'Driver' }
const narrow = () => window.innerWidth <= 900
const LOW = '(max-height:500px)', WIDE = '(min-width:901px)'
/** Draws again when the window is turned or crosses one of the two sizes. True on a low window, such as a phone held sideways, which has no room for the start panel. */
const useLow = () => useSyncExternalStore(f => { const m = [LOW, WIDE].map(q => window.matchMedia(q)); m.forEach(x => x.addEventListener('change', f)); return () => m.forEach(x => x.removeEventListener('change', f)) }, () => `${window.matchMedia(LOW).matches}${window.matchMedia(WIDE).matches}`).startsWith('true')
/** Folds the start panel once the person turns the car, picks something or opens something that needs its place. */
function useFold() {
  useEffect(() => {
    const fold = () => { if (useLocal.getState().home) useLocal.getState().set({ home: false }) }
    let from: [number, number] | null = null
    const down = (e: globalThis.PointerEvent) => { from = (e.target as HTMLElement).tagName === 'CANVAS' ? [e.clientX, e.clientY] : null }
    const move = (e: globalThis.PointerEvent) => { if (from && e.buttons && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) { from = null; fold() } }
    const wheel = (e: WheelEvent) => { if ((e.target as HTMLElement).tagName === 'CANVAS') fold() }
    window.addEventListener('pointerdown', down, true); window.addEventListener('pointermove', move, true); window.addEventListener('wheel', wheel, { passive: true })
    const a = useUI.subscribe((u, was) => { if ((u.selected && !was.selected) || u.specs || u.viewTick !== was.viewTick || u.mode !== was.mode) fold() })
    const x = useWrong.subscribe(s => { if (s.open || s.small) fold() }), w = useWiring.subscribe(s => { if (s.picked || (s.on && narrow())) fold() })
    const b = useLocal.subscribe(l => { if (l.home && (l.help || (l.panel && narrow()) || l.dock)) fold() })
    return () => { a(); b(); w(); x(); window.removeEventListener('pointerdown', down, true); window.removeEventListener('pointermove', move, true); window.removeEventListener('wheel', wheel) }
  }, [])
}
function Top() {
  useFold()
  const low = useLow(), u = useUI(), l = useLocal(), drive = u.mode === 'drive', home = l.home && !drive && !low
  return (
    <header className={'top' + (home ? ' home' : '')} data-pane={!drive && narrow() ? 'bottom' : undefined}>
      <div className="begin" data-pane={home && !narrow() ? 'left' : undefined}>
        <h1>What are you looking for on your Jazz?</h1>
        <Find />
        {home && <>
          <div className="pair">
            <button type="button" className="btn" onClick={() => showMe('headlightBulb')}>Headlight bulb</button>
            <button type="button" className="btn" onClick={() => openFind('fuse box')}>Fuse boxes</button>
            <button type="button" className="btn" onClick={() => openFind('fluid levels')}>Fluid levels</button>
            <button type="button" className="btn" onClick={() => openFind()}>All parts</button>
          </div>
          <div className="pair">
            <button type="button" className="btn" onClick={() => openFind('', true)}>Something's wrong</button>
            <button type="button" className="btn" onClick={() => openTake()}>Take a part off</button>
          </div>
          <button type="button" className="btn wide" onClick={openRebuild}>Rebuild gearbox</button>
          <p className="soft">2008 1.4 i-DSI, 5-speed manual, right-hand drive</p>
        </>}
      </div>
      <div className="right">
        {drive
          ? <><button type="button" className="btn" onClick={() => setMode('workshop')}>Stop driving</button><button type="button" className="btn cam" onClick={nextCam}>Camera: {CAMS[l.cam]}</button></>
          : <select className="btn look" aria-label="Look round" value="" onChange={e => u.go(e.target.value as View)}><option value="" disabled hidden>Look round</option>{VIEWS.map(([g, list]) => <optgroup key={g} label={g}>{list.map(([v, t]) => <option key={v} value={v}>{t}{u.view === v && !u.before ? ' ✓' : ''}</option>)}</optgroup>)}</select>}
        <button type="button" className="btn" aria-expanded={l.panel} onClick={() => l.set({ panel: !l.panel })}>More</button>
      </div>
    </header>
  )
}

// ---------- options ----------
const OPEN: [Opening, string][] = [['bonnet', 'Bonnet'], ['boot', 'Boot'], ['FR', 'Driver door'], ['FL', 'Passenger door'], ['RR', 'Rear right'], ['RL', 'Rear left'], ['flap', 'Fuel flap']]
const slowName = (s: number) => (s > 0.93 ? 'Real time' : `1/${Math.round(1 / s)} speed`)
function HandCrank() {
  const r = useRef<HTMLInputElement>(null), o = useRef<HTMLOutputElement>(null)
  useLive(() => {
    const d = (vehicle.vCrank * 180) / Math.PI
    if (r.current && document.activeElement !== r.current) r.current.value = String(d)
    text(o.current, `${Math.round(d)}°`)
  })
  return (
    <label className="field">
      <span className="name">Crankshaft angle <output ref={o} /></span>
      <input ref={r} type="range" min={0} max={719} step={1} defaultValue={0} onChange={e => turnTo(+e.target.value)} />
    </label>
  )
}
const SEATS: ['normal' | 'up' | 'flat', string][] = [['normal', 'Up'], ['up', 'Tall'], ['flat', 'Flat']]
function CabinControls() {
  const seats = useSeats(), [state, setState] = useState('')
  // windows and airbags live outside React because the scene moves them, so watch for changes
  useLive(() => { const n = `${Math.max(...Object.values(windows.want)) > 0.5}${SRS.fired}`; if (n !== state) setState(n) })
  const down = Object.values(windows.want).some(v => v > 0.5)
  return (
    <>
      <Choice<'normal' | 'up' | 'flat'> label="Rear seats, left" value={seats.L} options={SEATS} onChange={L => seats.set({ L })} />
      <Choice<'normal' | 'up' | 'flat'> label="Rear seats, right" value={seats.R} options={SEATS} onChange={R => seats.set({ R })} />
      <div className="pair three">
        <Toggle on={seats.long} onClick={() => seats.set({ long: !seats.long })}>Long load</Toggle>
        <Toggle on={down} onClick={() => windows.all(down ? 0 : 1)}>Windows</Toggle>
        <Toggle on={SRS.fired} onClick={() => (SRS.fired ? reset() : deploy())}>Airbags</Toggle>
      </div>
    </>
  )
}
function Options() {
  const u = useUI(), open = useLocal(s => s.panel), dock = useLocal(s => s.dock), wiring = useWiring(s => s.on), ageing = useAgeing(s => s.on), close = () => useLocal.getState().set({ panel: false })
  if (!open) return null
  const w = u.mode === 'workshop'
  return (
    <aside className="panel options" aria-label="More" data-pane="auto">
      <div className="head"><h2>More</h2><button type="button" className="btn" onClick={close}>Close</button></div>
      <div className="pair">
        <button type="button" className="btn specs-in" onClick={() => { close(); useLocal.getState().set({ help: false }); u.set({ specs: true }) }}>Specs</button>
        <button type="button" className="btn keys" onClick={() => { close(); u.set({ specs: false }); useLocal.getState().set({ help: true }) }}>Keys</button>
        {w && <>
          <Toggle on={u.fixings} onClick={() => u.set({ fixings: !u.fixings })}>All fixings</Toggle>
          <Toggle on={wiring} onClick={() => { if (narrow()) close(); showWiring(!wiring) }}>Show wiring</Toggle>
          <Toggle on={dock} onClick={() => { if (narrow()) close(); useLocal.getState().set({ dock: !dock }) }}>Engine controls</Toggle>
          <button type="button" className="btn" onClick={() => setMode('drive')}>Drive the car</button>
        </>}
      </div>
      {w && <div className="pair"><button type="button" className="btn" onClick={() => { close(); openTake() }}>Take a part off</button><button type="button" className="btn" onClick={() => { close(); openRebuild() }}>Rebuild gearbox</button></div>}
      {w && <button type="button" className="btn wide" aria-pressed={ageing} onClick={() => { if (!ageing || narrow()) close(); flipAgeing() }}>Show old rubber and plastic</button>}
      {w && <>
        <h3>See inside</h3>
        <Choice<UI['body']> label="Body" value={u.body} options={[['solid', 'Solid'], ['xray', 'X-ray'], ['frame', 'Frame'], ['off', 'Off']]} onChange={body => u.set({ body })} />
        <Choice<UI['casing']> label="Engine casings" value={u.casing} options={[['solid', 'Solid'], ['cutaway', 'Cut'], ['glass', 'Glass'], ['off', 'Off']]} onChange={casing => u.set({ casing })} />
        <Toggle on={u.jacks} onClick={() => u.set({ jacks: !u.jacks })}>Show jacking points</Toggle>
        {u.jacks && <p className="soft">Look from underneath to see them: arrows for the car's own jack and stands, rings for a trolley jack.</p>}
        <Toggle on={!!u.slice} onClick={() => { if (u.slice) u.set({ slice: null }); else { startSlice(); if (narrow()) close() } }}>Slice through the car</Toggle>
        <label className="field">
          <span className="name">Pull apart <output>{Math.round(u.explode * 100)}%</output></span>
          <input type="range" min={0} max={1} step={0.01} value={u.explode} onChange={e => u.set({ explode: +e.target.value })} />
        </label>
        <label className="field">
          <span className="name">Playback speed <output>{u.hand ? 'Paused' : slowName(u.slow)}</output></span>
          <input type="range" min={0} max={1} step={0.005} disabled={u.hand} value={1 + Math.log(u.slow) / Math.log(200)} onChange={e => u.set({ slow: 200 ** (+e.target.value - 1) })} />
        </label>
        <Toggle on={u.hand} onClick={() => u.set({ hand: !u.hand })}>Turn engine by hand</Toggle>
        {u.hand && <HandCrank />}
      </>}
      <h3>Doors, seats and windows</h3>
      <div className="field"><span className="name">Open</span><div className="pair">{OPEN.map(([k, t]) => <Toggle key={k} on={u.open[k]} onClick={() => u.toggle(k)}>{t}</Toggle>)}</div></div>
      <CabinControls />
      <h3>Lights and sound</h3>
      <Choice<'-1' | '0' | '1'> label="Indicators" value={String(u.indicator) as '0'} options={[['-1', 'Left'], ['0', 'Off'], ['1', 'Right']]} onChange={v => u.set({ indicator: +v as 0 })} />
      <div className="pair">
        <Toggle on={u.lights} onClick={() => u.set({ lights: !u.lights })}>Lights</Toggle>
        <button type="button" className="btn" disabled={!u.lights} aria-pressed={u.lights && u.fog} onClick={() => u.set({ fog: !u.fog })}>Rear fog</button>
        <Toggle on={u.wipers} onClick={() => u.set({ wipers: !u.wipers })}>Wipers</Toggle>
        <Toggle on={u.sound} onClick={() => u.set({ sound: !u.sound })}>Sound</Toggle>
      </div>
      <h3>Picture</h3>
      <Quality />
    </aside>
  )
}

// ---------- dock ----------
const A0 = -130, A1 = 130, RMAX = 7000
const at = (rpm: number, r: number) => { const a = ((A0 + ((A1 - A0) * rpm) / RMAX) * Math.PI) / 180; return [60 + r * Math.sin(a), 60 - r * Math.cos(a)] }
const arc = (a: number, b: number, r: number) => { const [x0, y0] = at(a, r), [x1, y1] = at(b, r); return `M${x0} ${y0}A${r} ${r} 0 ${b - a > (RMAX * 180) / 260 ? 1 : 0} 1 ${x1} ${y1}` }
function Dials() {
  const needle = useRef<SVGGElement>(null), rpm = useRef<HTMLSpanElement>(null), mph = useRef<HTMLSpanElement>(null), gear = useRef<HTMLSpanElement>(null)
  useLive(() => {
    needle.current?.setAttribute('transform', `rotate(${A0 + ((A1 - A0) * Math.min(RMAX, vehicle.rpm)) / RMAX} 60 60)`)
    text(rpm.current, String(Math.round(vehicle.rpm / 10) * 10)); text(mph.current, String(Math.round(Math.abs(vehicle.mph))))
    const g = vehicle.target; text(gear.current, g < 0 ? 'R' : g ? String(g) : 'N')
  })
  return (
    <div className="dials">
      <svg viewBox="0 0 120 100" role="img" aria-label="Rev counter">
        <path d={arc(0, RMAX, 50)} className="track" /><path d={arc(ENGINE.redline, RMAX, 50)} className="track hot" />
        {Array.from({ length: 8 }, (_, i) => { const [a, b] = at(i * 1000, 47), [c, d] = at(i * 1000, 42), [e, f] = at(i * 1000, 34); return <g key={i}><line x1={a} y1={b} x2={c} y2={d} /><text x={e} y={f}>{i}</text></g> })}
        <g ref={needle}><path d="M58.6 66L59.4 17h1.2L61.4 66z" /></g><circle cx="60" cy="60" r="4.5" />
      </svg>
      <dl>
        <div className="big"><dd><span ref={mph}>0</span></dd><dt>mph</dt></div>
        <div><dd><span ref={rpm}>0</span></dd><dt>rpm</dt></div>
        <div><dd><span ref={gear}>N</span></dd><dt>gear</dt></div>
      </dl>
    </div>
  )
}
function Cylinders() {
  const el = useRef<(HTMLLIElement | null)[]>([])
  useLive(() => {
    const u = useUI.getState(), deg = (vehicle.vCrank * 180) / Math.PI, blur = !u.hand && vehicle.rpm * u.slow > 260
    el.current.forEach((li, i) => {
      if (!li) return
      const c = cycleOf(i, deg)
      ;(li.querySelector('i') as HTMLElement).style.transform = `translateY(${((PIN_TOP - pistonY(i, deg)) / ENGINE.stroke) * 22}px)`
      const fire = c < 50 && (vehicle.running || u.hand) && !blur
      if (li.classList.contains('fire') !== fire) li.classList.toggle('fire', fire)
      text(li.querySelector('b'), blur ? '…' : strokeOf(c))
    })
  })
  return (
    <ol className="cyl" aria-label="Cylinders">
      {[0, 1, 2, 3].map(i => <li key={i} ref={e => { el.current[i] = e }}><span className="bore"><i /></span><span>{i + 1}</span><b>Power</b></li>)}
    </ol>
  )
}
function Pedal({ id, label }: { id: 'throttle' | 'brake' | 'clutch'; label: string }) {
  const r = useRef<HTMLInputElement>(null), drag = useRef(false)
  useLive(() => { if (r.current && !drag.current && document.activeElement !== r.current) r.current.value = String(input[id]) })
  return (
    <label className="pedal"><span>{label}</span>
      <input ref={r} type="range" min={0} max={1} step={0.01} defaultValue={0} onPointerDown={() => { drag.current = true }} onPointerUp={() => { drag.current = false }} onPointerCancel={() => { drag.current = false }}
        onChange={e => { held[id] = +e.target.value; if (held[id] > 0.02) { if (id === 'throttle') held.brake = 0; if (id === 'brake') held.throttle = 0 } }} />
    </label>
  )
}
/** Where the engine controls are offered beside the view; everywhere else they are under More. */
const ENGINE_VIEWS: View[] = ['engine', 'valves', 'gearbox']
function Dock() {
  const view = useUI(s => s.view), auto = useUI(s => s.auto), drive = useUI(s => s.mode === 'drive'), l = useLocal()
  const start = useRef<HTMLButtonElement>(null), msg = useRef<HTMLParagraphElement>(null), gears = useRef<HTMLDivElement>(null), hb = useRef<HTMLButtonElement>(null)
  useLive(() => {
    const v = vehicle, on = v.running || v.cranking > 0
    text(start.current, v.cranking > 0 ? 'Starting' : on ? 'Stop engine' : 'Start engine'); start.current?.classList.toggle('go', !on)
    text(msg.current, v.stalled ? 'Stalled. Press Start, or use the clutch.' : v.handbrake && v.gear && input.throttle > 0.1 ? 'The handbrake is on.' : '')
    hb.current?.setAttribute('aria-pressed', String(input.handbrake))
    gears.current?.querySelectorAll('button').forEach(b => {
      const g = +b.dataset.g!, on = auto && g === 1 ? v.target > 0 : v.target === g
      if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', String(on))
    })
  })
  const list: [number, string, string][] = auto ? [[-1, 'R', 'Reverse'], [0, 'N', 'Neutral'], [1, 'D', 'Forward']] : [[-1, 'R', 'Reverse'], [0, 'N', 'Neutral'], ...[1, 2, 3, 4, 5].map(g => [g, String(g), `Gear ${g}`] as [number, string, string])]
  if (!l.dock && !drive) return !ENGINE_VIEWS.includes(view) ? null : <button type="button" className="btn undock" aria-expanded={false} onClick={() => l.set({ dock: true })}>Engine controls</button>
  return (
    <section data-pane="bottom" className={'dock' + (l.dock ? '' : ' small') + (drive ? ' driving' : '')} aria-label="Driving controls">
      <p className="msg" role="status" ref={msg} />
      <Dials />
      {l.dock && <>
        {!drive && <Cylinders />}
        <div className="drive">
          <div className="row">
            <button type="button" ref={start} className="btn start go" onClick={toggleEngine}>Start engine</button>
            <button type="button" ref={hb} className="btn" onClick={() => { held.handbrake = !held.handbrake }}>Handbrake</button>
          </div>
          <div className="row">
            <div className="seg gears" role="group" aria-label="Gear" ref={gears}>{list.map(([g, t, a]) => <button key={g} type="button" data-g={g} aria-label={a} onClick={() => pick(g)}>{t}</button>)}</div>
            <button type="button" className="btn" onClick={() => setAuto(!auto)} aria-label={`Gearbox: ${auto ? 'automatic' : 'manual'}. Switch`}>{auto ? 'Auto' : 'Manual'}</button>
          </div>
        </div>
        <div className="pedals"><Pedal id="throttle" label="Accelerator" /><Pedal id="brake" label="Brake" />{!auto && <Pedal id="clutch" label="Clutch" />}</div>
      </>}
      <button type="button" className="btn fold" aria-expanded={l.dock} onClick={() => l.set({ dock: !l.dock })}>{l.dock ? 'Hide' : 'Show'}</button>
    </section>
  )
}

// ---------- touch ----------
function TouchPads() {
  const drive = useUI(s => s.mode === 'drive'), knob = useRef<HTMLSpanElement>(null)
  useEffect(() => () => { touch.throttle = touch.brake = touch.steer = 0 }, [])
  if (!drive) return null
  const hold = (k: 'throttle' | 'brake') => ({
    onPointerDown: (e: PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); touch[k] = 1 },
    onPointerUp: () => { touch[k] = 0 }, onPointerCancel: () => { touch[k] = 0 }, onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  })
  const steer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), v = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2.4))
    touch.steer = Math.abs(v) < 0.06 ? 0 : v; if (knob.current) knob.current.style.left = `${50 + v * 36}%`
  }
  const centre = () => { touch.steer = 0; if (knob.current) knob.current.style.left = '50%' }
  return (
    <div className="touch">
      <div className="wheel" role="img" aria-label="Drag to steer" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); steer(e) }} onPointerMove={e => { if (e.buttons) steer(e) }} onPointerUp={centre} onPointerCancel={centre}><span>Steer</span><span className="knob" ref={knob} /></div>
      <button type="button" className="pad" {...hold('brake')}>Brake</button>
      <button type="button" className="pad go" {...hold('throttle')}>Go</button>
    </div>
  )
}

// ---------- cards ----------
const MARK: Record<Confidence, string> = { sourced: 'Sourced', derived: 'Measured', estimated: 'Estimated' }
const LEVELS = Object.keys(MARK) as Confidence[]
function Specs() {
  const on = useUI(s => s.specs), [only, setOnly] = useState<Confidence | null>(null)
  if (!on) return null
  const rows = SPEC_TABLE.filter(r => !only || r.confidence === only) as (SpecRow & { url?: string })[]
  const count = (c: Confidence) => SPEC_TABLE.filter(r => r.confidence === c).length
  return (
    <aside className="panel sheet" aria-label="Specs and sources">
      <div className="head"><h2>Specs and sources</h2><button type="button" className="btn" onClick={() => useUI.getState().set({ specs: false })}>Close</button></div>
      <div className="seg filter" role="group" aria-label="Filter by evidence">
        <button type="button" aria-pressed={!only} onClick={() => setOnly(null)}>All {SPEC_TABLE.length}</button>
        {LEVELS.map(c => <button key={c} type="button" aria-pressed={only === c} onClick={() => setOnly(only === c ? null : c)}>{MARK[c]} {count(c)}</button>)}
      </div>
      <p>Sourced figures are published. Measured ones come from drawings and photos, or are calculated from published figures. Workshop figures are from Honda’s 2002 to 2005 manual.</p>
      {[...new Set(rows.map(r => r.group))].map(g => (
        <section key={g}><h3>{g}</h3>
          <ul>{rows.filter(r => r.group === g).map(r => (
            <li key={r.name}><span>{r.name}</span><b>{r.value}</b><span className={'mark ' + r.confidence}>{MARK[r.confidence]}</span>
              <small>{r.url ? <a href={r.url} target="_blank" rel="noreferrer">{r.source}</a> : r.source}</small></li>
          ))}</ul>
        </section>
      ))}
    </aside>
  )
}
const KEYS: [string, string][] = [['/', 'Find a part'], ['Esc', 'Close the part'], ['W, S', 'Accelerate, brake'], ['A, D', 'Steer (arrow keys work too)'], ['E', 'Start or stop the engine'], ['Space', 'Handbrake'], ['Q, Z', 'Gear down, up (manual)'], ['Shift', 'Clutch (manual)'], ['R, N', 'Reverse, neutral'], ['C', 'Change camera'], ['L', 'Lights'], ['H', 'Show or hide this list']]
function Help() {
  const l = useLocal(), drive = useUI(s => s.mode === 'drive')
  if (!l.help) return null
  return (
    <aside className="panel sheet help" aria-label="Keys">
      <div className="head"><h2>Keys</h2><button type="button" className="btn" onClick={() => l.set({ help: false })}>Close</button></div>
      <dl>{KEYS.filter(([k]) => k !== '/' || !drive).map(([k, t]) => <div key={k}><dt><kbd>{k}</kbd></dt><dd>{t}</dd></div>)}</dl>
      <p>Drag to look round, scroll to zoom, and click any part to see what it is. Drag up from below the car to look underneath.</p>
    </aside>
  )
}

export function Hud() {
  useEffect(() => startLinks(), [])
  const drive = useUI(s => s.mode === 'drive')
  return <div className={'hud' + (drive ? ' driving' : '')}><Top /><Options /><Card /><WiringCard /><WrongPage /><Specs /><Help /><div className="foot"><SlicePanel /><Trail /><Legend /><WiringKey /><TouchPads /><Dock /></div><RebuildPanel /><TakePanel /></div>
}
