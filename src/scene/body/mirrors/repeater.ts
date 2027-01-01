/**
 * Outline and pattern of the indicator in the mirror head, metres. `s` runs along the head at lens height from the inner tip, round the outer end, to
 * the rear edge. FIT: Honda's close-up through a solved camera, laid flat on the shell (about 0.5 mm; tip 9 mm further out than before). Behind the outer end
 * (s over 0.14) from two photos taken from behind, about 3 mm.
 */
type P2 = [number, number]
export const END = 0.1795, LOW = 1.0222, HIGH = 1.0505
const TIP_Y = 1.0263
const UP: P2[] = [[0, TIP_Y], [0.0006, 1.0284], [0.0017, 1.0305], [0.0036, 1.033], [0.0068, 1.0363], [0.0103, 1.0388], [0.0142, 1.0407], [0.0181, 1.0421], [0.0223, 1.0432], [0.0313, 1.0447], [0.0408, 1.0454], [0.0605, 1.0461], [0.09, 1.0464], [0.115, 1.0466], [0.14, 1.0478], [END, 1.0498]]
const DOWN: P2[] = [[0, TIP_Y], [0.0005, 1.025], [0.0017, 1.0241], [0.0033, 1.0236], [0.0088, 1.0232], [0.033, 1.0228], [0.07, 1.0226], [0.1, 1.0227], [0.12, 1.0232], [0.14, 1.0238], [END, 1.0238]]
/** Curve through points with slopes that never overshoot. */
const curve = (p: P2[]) => {
  const d = p.slice(1).map((q, k) => (q[1] - p[k][1]) / (q[0] - p[k][0])), m = p.map((_, k) => (k === 0 ? d[0] : k === d.length ? d[k - 1] : d[k - 1] * d[k] <= 0 ? 0 : (2 * d[k - 1] * d[k]) / (d[k - 1] + d[k])))
  return (s: number) => { let k = 0; while (k < d.length - 1 && s > p[k + 1][0]) k++; const h = p[k + 1][0] - p[k][0], t = Math.min(1, Math.max(0, (s - p[k][0]) / h)); return p[k][1] * (1 + 2 * t) * (1 - t) ** 2 + p[k + 1][1] * t * t * (3 - 2 * t) + h * (m[k] * t * (1 - t) ** 2 - m[k + 1] * t * t * (1 - t)) }
}
export const upper = curve(UP), lower = curve(DOWN)
