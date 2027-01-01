/** Numbers over the picture that never lie on top of each other: each is pushed away from its neighbours and keeps a thin line to its place. */
const SIZE = 30
export function spread<T>(host: HTMLElement, pins: { n: number; name: string; tap: () => void }[], of: readonly T[]) {
  const box = document.createElement('div'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); box.className = 'pins'; box.append(svg)
  const at = pins.map(p => { const b = document.createElement('button'), l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); b.type = 'button'; b.className = 'num pin'; b.tabIndex = -1; b.textContent = String(p.n); b.setAttribute('aria-label', `${p.n}: ${p.name}`); b.onclick = p.tap; svg.append(l); box.append(b); return { b, l, x: 0, y: 0, ax: 0, ay: 0, on: false } })
  host.append(box)
  return {
    place(where: (t: T) => [number, number] | null, w: number, h: number) {
      at.forEach((p, i) => { const q = where(of[i]); p.on = !!q && q[0] > -20 && q[0] < w + 20 && q[1] > -20 && q[1] < h + 20; if (q) { p.ax = q[0]; p.ay = q[1]; p.x = q[0] + Math.cos(i * 2.4) * 0.5; p.y = q[1] + Math.sin(i * 2.4) * 0.5 } })
      const on = at.filter(p => p.on)
      for (let k = 0; k < 40; k++) { let moved = false
        for (let i = 0; i < on.length; i++) for (let j = 0; j < i; j++) { const a = on[i], b = on[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 0.01; if (d < SIZE) { const s = (SIZE - d) / 2 / d; a.x += dx * s; a.y += dy * s; b.x -= dx * s; b.y -= dy * s; moved = true } }
        if (!moved) break }
      for (const p of at) {
        const far = p.on && Math.hypot(p.x - p.ax, p.y - p.ay) > 9; p.b.style.display = p.on ? '' : 'none'; p.l.style.display = far ? '' : 'none'
        if (p.on) p.b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`
        if (far) { p.l.setAttribute('x1', p.ax.toFixed(1)); p.l.setAttribute('y1', p.ay.toFixed(1)); p.l.setAttribute('x2', p.x.toFixed(1)); p.l.setAttribute('y2', p.y.toFixed(1)) }
      }
    },
    end() { box.remove() },
  }
}
