import { use } from 'react'
import * as THREE from 'three'
import { built } from '../../../perf/build'
import { SurfaceStandard } from '../../fx/surface'
import { M } from '../../mats'
import { keeper } from '../../../perf/kept'

const keep = keeper()

type Ink = CanvasRenderingContext2D
const print = (w: number, h: number, draw: (c: Ink) => void) => {
  const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')!)
  const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return new SurfaceStandard({ map: t, roughness: 0.45, alphaTest: 0.5, side: THREE.DoubleSide }, { outside: true })
}
const rounded = (c: Ink, x: number, y: number, w: number, h: number, r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill() }
/** Seat and seated figure as a few strokes. */
const figure = (c: Ink, x: number, y: number, k: number, ink: string) => { c.strokeStyle = c.fillStyle = ink; c.lineWidth = 13 * k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 34 * k, y - 42 * k); c.lineTo(x - 18 * k, y + 24 * k); c.lineTo(x + 34 * k, y + 28 * k); c.stroke(); c.beginPath(); c.arc(x + 6 * k, y - 26 * k, 12 * k, 0, 7); c.fill(); c.lineWidth = 11 * k; c.beginPath(); c.moveTo(x + 4 * k, y - 8 * k); c.lineTo(x + 10 * k, y + 8 * k); c.lineTo(x + 34 * k, y + 6 * k); c.stroke() }
/** PHOTO 2008: layout and colours. The small print cannot be read in the photos, so it is drawn as plain lines and not made up. */
function labels() {
  return {
    tyre: print(256, 380, c => { rounded(c, 0, 0, 256, 380, 16, '#d9dcda'); c.strokeStyle = '#6a7075'; c.lineWidth = 3; c.strokeRect(12, 12, 232, 356); c.strokeRect(12, 292, 232, 76); c.beginPath(); c.moveTo(128, 12); c.lineTo(128, 292); c.stroke(); c.fillStyle = '#5c6267'; for (let i = 0; i < 13; i++) { c.fillRect(24, 28 + i * 20, 60 + ((i * 37) % 34), 7); if (i < 5 || i > 10) c.fillRect(142, 28 + i * 20, 54 + ((i * 53) % 36), 7) } c.lineWidth = 5; c.strokeStyle = '#4a5055'; c.beginPath(); c.moveTo(165, 145); c.lineTo(205, 175); c.lineTo(190, 225); c.stroke(); for (const [x, y] of [[165, 145], [190, 225]]) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill() } for (let i = 0; i < 3; i++) c.fillRect(28 + i * 74, 312, 50, 34) }),
    bag: print(256, 256, c => { c.fillStyle = '#c2272d'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#101113'; c.beginPath(); c.arc(128, 128, 92, 0, 7); c.fill(); figure(c, 122, 134, 1.35, '#e8e8e6'); c.strokeStyle = '#c2272d'; c.lineWidth = 22; c.beginPath(); c.moveTo(60, 62); c.lineTo(196, 194); c.stroke() }),
    side: print(220, 280, c => { rounded(c, 0, 0, 220, 280, 14, '#e6e7e3'); rounded(c, 0, 0, 220, 52, 14, '#e3c31c'); c.fillStyle = '#22252a'; c.font = 'bold 27px sans-serif'; c.textAlign = 'center'; c.fillText('SIDE AIRBAG', 110, 36); figure(c, 108, 142, 0.95, '#2a2d31'); c.strokeStyle = '#c2272d'; c.lineWidth = 11; c.beginPath(); c.arc(110, 140, 66, 0, 7); c.moveTo(64, 94); c.lineTo(156, 186); c.stroke(); c.fillStyle = '#777c80'; for (let i = 0; i < 3; i++) c.fillRect(26, 226 + i * 15, 168 - i * 30, 6) }),
    child: print(256, 256, c => { rounded(c, 0, 0, 256, 256, 26, '#e4e5e3'); rounded(c, 7, 7, 242, 242, 21, '#131416'); figure(c, 88, 120, 1.1, '#e4e5e3'); c.lineWidth = 14; c.strokeStyle = '#e4e5e3'; c.beginPath(); c.moveTo(150, 178); c.lineTo(214, 184); c.lineTo(228, 104); c.stroke(); c.strokeStyle = '#d0262c'; c.lineWidth = 12; c.beginPath(); c.moveTo(112, 92); c.lineTo(178, 158); c.moveTo(178, 92); c.lineTo(112, 158); c.stroke() }),
  }
}
/** Stickers, buffers and plugs on the pillars, seen once a door is open. */
export function Marks() {
  const g = use(built('jambMarks')), l = keep('labels', labels)
  return (
    <>
      <mesh name="jamb-label" geometry={g.tyre} material={l.tyre} /><mesh name="jamb-label" geometry={g.childR} material={l.child} />
      <group scale={[1, 1, -1]}><mesh name="jamb-label" geometry={g.bag} material={l.bag} /><mesh name="jamb-label" geometry={g.side} material={l.side} /><mesh name="jamb-label" geometry={g.childL} material={l.child} /></group>
      {[-1, 1].map(s => <group key={s} scale={[1, 1, s]}><mesh name="jamb-buffer" geometry={g.rubber} material={M.rubber} /><mesh name="jamb-plug" geometry={g.blank} material={M.paint} /></group>)}
    </>
  )
}
