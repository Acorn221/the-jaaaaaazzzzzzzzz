import { useEffect } from 'react'
import { useUI } from '../store'
import { vehicle } from './vehicle'

/** Engine note built from the four-stroke cycle: every partial is a multiple of rpm/120, and firing is the 4th. */
function build() {
  const ctx = new AudioContext(), t = ctx.currentTime
  const master = ctx.createGain(); master.gain.value = 0
  const comp = ctx.createDynamicsCompressor(); master.connect(comp).connect(ctx.destination)

  const amp = [0, 0.05, 0.16, 0.05, 1, 0.07, 0.24, 0.06, 0.62, 0.05, 0.16, 0.04, 0.4, 0.03, 0.1, 0.03, 0.27, 0, 0.07, 0, 0.17, 0, 0, 0, 0.11, 0, 0, 0, 0.07, 0, 0, 0, 0.05]
  const re = new Float32Array(amp.length), im = new Float32Array(amp.length)
  amp.forEach((a, i) => { const p = i * i * 0.37; re[i] = a * Math.sin(p); im[i] = a * Math.cos(p) })
  const osc = ctx.createOscillator(); osc.setPeriodicWave(ctx.createPeriodicWave(re, im)); osc.frequency.value = 6
  const shape = ctx.createWaveShaper(), k = new Float32Array(1024)
  for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; k[i] = Math.tanh(2.6 * x + 0.35) - Math.tanh(0.35) }
  shape.curve = k
  const drive = ctx.createGain(); drive.gain.value = 0.5
  const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.Q.value = 0.5
  const pipe = ctx.createBiquadFilter(); pipe.type = 'peaking'; pipe.frequency.value = 165; pipe.Q.value = 1.1; pipe.gain.value = 7
  const engine = ctx.createGain(); engine.gain.value = 0
  osc.connect(drive).connect(shape).connect(tone).connect(pipe).connect(engine).connect(master)

  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true
  // intake rush pulses with the firing note
  const air = ctx.createBiquadFilter(); air.type = 'bandpass'; air.Q.value = 0.8
  const pulse = ctx.createGain(); pulse.gain.value = 0.6; drive.connect(pulse.gain)
  const intake = ctx.createGain(); intake.gain.value = 0
  noise.connect(air).connect(pulse).connect(intake).connect(master)
  const tyre = ctx.createBiquadFilter(); tyre.type = 'lowpass'; tyre.frequency.value = 260
  const road = ctx.createGain(); road.gain.value = 0
  noise.connect(tyre).connect(road).connect(master)

  const whirr = ctx.createOscillator(); whirr.type = 'sawtooth'
  const whine = ctx.createOscillator(); whine.type = 'triangle'
  const sf = ctx.createBiquadFilter(); sf.type = 'bandpass'; sf.frequency.value = 900; sf.Q.value = 0.9
  const starter = ctx.createGain(); starter.gain.value = 0
  whirr.connect(sf); whine.connect(sf); sf.connect(starter).connect(master)
  ;[osc, noise, whirr, whine].forEach(n => n.start(t))

  return {
    ctx, master,
    update(on: boolean) {
      const now = ctx.currentTime, to = (p: AudioParam, v: number, c = 0.03) => p.setTargetAtTime(v, now, c)
      const v = vehicle, r = v.rpm, load = v.load, rev = Math.min(1, r / 6200), alive = v.running ? 1 : Math.min(1, r / 500) * 0.35
      const cutting = v.limiter > 0 && v.running
      to(master.gain, on ? 0.75 : 0, 0.05)
      to(osc.frequency, Math.max(1, r / 120), 0.015)
      to(tone.frequency, 260 + 1500 * load + 1500 * rev * (0.35 + load), 0.04)
      to(drive.gain, 0.35 + 0.5 * load)
      to(engine.gain, alive * (cutting ? 0.4 : 0.26 + 0.22 * load + 0.16 * rev), cutting ? 0.006 : 0.03)
      to(air.frequency, 500 + 1500 * rev)
      to(intake.gain, alive * (0.012 + 0.16 * load * (0.25 + rev)))
      to(road.gain, v.workshop ? 0 : Math.min(0.3, Math.abs(v.v) * 0.009))
      const c = v.cranking > 0
      to(starter.gain, c ? 0.2 : 0, 0.02)
      to(whirr.frequency, 70 + r * 0.55); to(whine.frequency, 420 + r * 2.1 + Math.sin(v.crank * 2) * 45)
    },
  }
}

export function useSound() {
  const sound = useUI(s => s.sound)
  useEffect(() => {
    if (!sound) return
    let a: ReturnType<typeof build> | null = null, id = 0, dead = false
    // browsers only allow sound after a tap or key press
    const wake = () => { if (dead) return; a ??= build(); if (a.ctx.state === 'suspended' && !document.hidden) void a.ctx.resume() }
    const hide = () => { if (!a) return; if (document.hidden) void a.ctx.suspend(); else void a.ctx.resume() }
    if ((navigator as any).userActivation?.hasBeenActive ?? true) wake()
    window.addEventListener('pointerdown', wake); window.addEventListener('keydown', wake); document.addEventListener('visibilitychange', hide)
    const loop = () => { a?.update(true); id = requestAnimationFrame(loop) }
    loop()
    return () => {
      dead = true; cancelAnimationFrame(id)
      window.removeEventListener('pointerdown', wake); window.removeEventListener('keydown', wake); document.removeEventListener('visibilitychange', hide)
      if (a) { const x = a; x.update(false); setTimeout(() => void x.ctx.close(), 250) }
    }
  }, [sound])
}
