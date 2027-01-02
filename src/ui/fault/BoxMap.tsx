import type { MouseEvent } from 'react'
import { BOX, SLOTS, type BoxId } from './boxes'

/** The box from above, or from the front, as the person sees it, with one slot lit. A tap picks the nearest slot. */
/** `small`: only to show the lit one, with a big number beside it; of the cabin box the part it is in. */
export function BoxMap({ box, on, unused, pick, small }: { box: BoxId; on: string | null; unused: Set<string>; pick?: (key: string) => void; small?: boolean }) {
  const b = BOX[box], frame = small && box === 'cabin' && on?.startsWith('cabin29') ? [-90, 5.2, 190, 47.8] : b.frame, l = SLOTS.filter(s => s.box === box), at = l.find(s => s.key === on)
  const tip = at ? [Math.max(frame[0] + 11, Math.min(frame[0] + frame[2] - 11, at.x + (at.x > 0 ? -19 : 19))), at.y + (at.y > frame[1] + frame[3] / 2 ? -14 : 14)] : [0, 0]
  const tap = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), k = Math.min(r.width / frame[2], r.height / frame[3]), x = frame[0] + frame[2] / 2 + (e.clientX - r.left - r.width / 2) / k, y = frame[1] + frame[3] / 2 + (e.clientY - r.top - r.height / 2) / k
    const away = (s: (typeof l)[number]) => Math.hypot(Math.max(0, Math.abs(x - s.x) - s.w / 2), Math.max(0, Math.abs(y - s.y) - s.h / 2)), best = l.reduce((a, s) => (away(s) < away(a) ? s : a))
    if (away(best) < 8) pick?.(best.key)
  }
  return <svg className={small ? 'boxmap small' : 'boxmap'} viewBox={frame.join(' ')} role="img" aria-label={at ? `${b.name}: ${at.where}` : b.name} onClick={pick && tap}>
    <path className="edge" d={b.edge} />
    {[...l].sort((a, c) => Number(a.key === on) - Number(c.key === on)).map(s => <g key={s.key} className={[s.kind, s.key === on ? 'on' : '', unused.has(s.key) ? 'empty' : ''].join(' ')}>
      <rect x={s.x - s.w / 2} y={s.y - s.h / 2} width={s.w} height={s.h} rx={0.8} />{s.kind === 'fuse' && !unused.has(s.key) && !small && <text x={s.x} y={s.y} style={s.w < 6 ? { fontSize: 3.7 } : s.h < 6 ? { fontSize: 4.4 } : undefined}>{s.no}</text>}
    </g>)}
    {small && at?.kind === 'fuse' && <g className="big"><path d={`M${at.x} ${at.y}L${tip[0]} ${tip[1]}`} /><circle cx={tip[0]} cy={tip[1]} r={10} /><text x={tip[0]} y={tip[1]}>{at.no}</text></g>}
  </svg>
}
