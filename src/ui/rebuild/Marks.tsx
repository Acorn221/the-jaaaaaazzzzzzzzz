import { useEffect, useRef } from 'react'
import { board, useMarks } from '../../scene/rebuild/marks'
import { columns } from '../../scene/rebuild/place'

/** Numbers and words laid over the picture, kept out from under the panel and off each other. */
export function Marks({ done, picked, onPick }: { done: Set<string>; picked: string | null; onPick: (key: string) => void }) {
  const list = useMarks(s => s.list), els = useRef(new Map<string, HTMLElement>()), lines = useRef(new Map<string, SVGLineElement>()), wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let n = 0, box = [0, 0, 0, 0]
    board.put = (at, w, h) => {
      if (n++ % 15 === 0) { const r = document.querySelector('.rebuild')?.getBoundingClientRect(); box = !r ? [0, 0, w, h] : r.width > w * 0.8 ? [0, 0, w, r.top] : [r.right, 0, w, h] }
      const pts = [...at].filter(([k, p]) => p && els.current.get(k)?.dataset.kind === 'number').map(([key, p]) => ({ key, x: p![0], y: p![1] }))
      for (const [k, p] of at) if (!p) { const e = els.current.get(k), l = lines.current.get(k); if (e) e.style.visibility = 'hidden'; if (l) l.style.visibility = 'hidden' }
      if (pts.length) {
        const step = Math.min(30, (box[3] - box[1] - 36) / Math.max(1, Math.ceil(pts.length / 2) - 1)); wrap.current?.style.setProperty('--num', step < 29 ? '0.8' : '1') // smaller numbers when the picture is low
        const xs = pts.map(p => p.x), lo = Math.max(box[0] + 24, Math.min(...xs) - 90), hi = Math.min(box[2] - 24, Math.max(Math.max(...xs) + 90, ...[...at].filter(([k, p]) => p && els.current.get(k)?.dataset.kind === 'move' && p[0] > Math.max(...xs)).map(([, p]) => p![0] + 50))), cols = columns(pts, lo, hi, box[1] + 18, box[3] - 18, step)
        for (const p of pts) {
          const c = cols.get(p.key)!, el = els.current.get(p.key)!, l = lines.current.get(p.key)
          el.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) translate(-50%,-50%) scale(var(--num, 1))`; el.style.visibility = 'visible'; el.dataset.x = String(c.x); el.dataset.y = String(c.y)
          if (l) { l.style.visibility = 'visible'; l.setAttribute('x1', String(c.x - c.side * 14)); l.setAttribute('y1', String(c.y)); l.setAttribute('x2', String(p.x)); l.setAttribute('y2', String(p.y)) }
        }
      }
      const put: [number, number, number, number][] = []
      for (const [k, el] of els.current) {
        if (el.dataset.kind === 'number' && at.get(k)) { put.push([+el.dataset.x! - 16, +el.dataset.y! - 16, 32, 32]); continue }
        const p = at.get(k); if (!p) { el.style.visibility = 'hidden'; continue }
        const ew = el.offsetWidth, eh = el.offsetHeight, x = Math.min(box[2] - ew - 6, Math.max(box[0] + 6, el.dataset.kind === 'move' ? p[0] - ew / 2 : el.dataset.left ? p[0] - ew - 10 : p[0] + 12)); let y = Math.min(box[3] - eh - 6, Math.max(box[1] + 6, p[1] - eh / 2))
        for (const q of put) if (x < q[0] + q[2] && q[0] < x + ew && y < q[1] + q[3] + 4 && q[1] < y + eh + 4) y = q[1] + q[3] + 4
        put.push([x, y, ew, eh]); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; el.style.visibility = 'visible'
      }
    }
    return () => { board.put = null }
  }, [list])
  const numbers = list.some(m => m.kind === 'number')
  return (
    <div className="marks" ref={wrap}>
      {numbers && <svg aria-hidden="true">{list.map(m => <line key={m.key} ref={e => { if (e) lines.current.set(m.key, e); else lines.current.delete(m.key) }} className={m.key === picked ? 'on' : ''} />)}</svg>}
      {list.map(m => {
        const ref = (e: HTMLElement | null) => { if (e) els.current.set(m.key, e); else els.current.delete(m.key) }
        return m.kind === 'number'
          ? <button key={m.key} type="button" tabIndex={-1} data-kind="number" ref={ref} className={'num' + (done.has(m.key) ? ' done' : '') + (m.key === picked ? ' on' : '')} onClick={() => onPick(m.key)}>{m.text}</button>
          : <span key={m.key} data-kind={m.kind} data-left={m.left ? 1 : undefined} ref={ref} className={'flag ' + m.kind + (m.weak ? ' weak' : '')}>{m.text}</span>
      })}
    </div>
  )
}
