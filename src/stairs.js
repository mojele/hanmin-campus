import { groundY } from './terrain.js'
import { levels, blocked } from './site.js'

// Local u follows the first flight. Positive v is the ascending side.
// The two drawings at the back of the English wing disagree below 2F.
export const stairs = [
  { id: 1, x: 61, z: -14.85, run: 3.1, end: 4.82, w: 1.91 },
  { id: 2, x: 17.25, z: -14.85, run: 3.1, end: 4.82, w: 1.91 },
  { id: 3, x: 101.35, z: -14.85, run: 3.1, end: 4.82, w: 1.91 },
  { id: 4, x: 15.97, z: -45.3, run: 3.15, end: 5.6, w: 2.04, rear: true, lo: 1 },
  { id: 5, x: 56.78, z: -54, run: 3.15, end: 5.6, w: 2.04, rear: true },
  { id: 6, x: 97.5, z: -54, run: 3.15, end: 5.6, w: 2.04, rear: true },
  { id: '규장각', x: 99.65, z: -6.93, run: 6.45, end: 6.45, w: 0.91, straight: true, lo: 1, hi: 2 },
].map((s) => ({ lo: 0, hi: 3, ...s }))

export function point(s, u, v) {
  return s.rear ? [s.x + v, s.z - u] : [s.x + u, s.z + v]
}
export function bounds(s, u, v, l, d) {
  const [x, z] = point(s, u, v)
  return [x, z, s.rear ? d : l, s.rear ? l : d]
}
export function guards(s, f) {
  const list = []
  const add = (...args) => list.push(bounds(s, ...args))
  for (const k of [-1, 1]) add(s.end / 2, k * s.w, s.end, 0.1)
  if (!s.straight) {
    add(s.end, 0, 0.12, s.w * 2)
    add(s.run / 2, 0, s.run, 0.09)
    if (f === s.hi || f === s.lo) add(0, ((f === s.hi ? 1 : -1) * s.w) / 2, 0.08, s.w)
  }
  return list
}
// Boxes in world XZ, used by both the structure and floor finishes.
export const hallPit = [10.45, -35.5, 19.7, 22]
export function openings(f) {
  if (!f) return [hallPit]
  return stairs.filter((s) => f > s.lo && f <= s.hi).map((s) => bounds(s, s.end / 2, 0, s.end, 2 * s.w))
}
export function panels(rect, holes) {
  let parts = [rect]
  for (const [a, b, w, d] of holes) {
    parts = parts.flatMap(([x, z, W, D]) => {
      const l = x - W / 2,
        r = x + W / 2,
        t = z - D / 2,
        h = z + D / 2
      const x0 = Math.max(l, a - w / 2),
        x1 = Math.min(r, a + w / 2),
        z0 = Math.max(t, b - d / 2),
        z1 = Math.min(h, b + d / 2)
      if (x0 >= x1 || z0 >= z1) return [[x, z, W, D]]
      return [
        [(l + x0) / 2, z, x0 - l, D],
        [(r + x1) / 2, z, r - x1, D],
        [(x0 + x1) / 2, (t + z0) / 2, x1 - x0, z0 - t],
        [(x0 + x1) / 2, (h + z1) / 2, x1 - x0, h - z1],
      ].filter((p) => p[2] > 0.001 && p[3] > 0.001)
    })
  }
  return parts
}
export const hallHeight = (z) => -5.4 * Math.max(0, Math.min(1, (-z - 24.5) / 14.8))

// Remain on the continuous flight nearest the previous foot height.
// A floor number alone cannot distinguish the two landings above and below it.
function step(p, x, z, boxes) {
  if (blocked(x, z, boxes[p.f], 0.31, p.y)) return
  let y = p.f ? levels[p.f] : groundY(x, z, p.y),
    core = null
  if (!p.f && x > 0.6 && x < 20.3 && z < -24.5 && z > -46.5) y = hallHeight(z)
  for (const s of stairs) {
    if (p.f < s.lo || p.f > s.hi) continue
    const u = s.rear ? s.z - z : x - s.x,
      v = s.rear ? x - s.x : z - s.z
    if (u < 0 || u > s.end || Math.abs(v) > s.w) continue
    const t = Math.min(1, u / s.run),
      k = s.straight ? t : v > 0 ? t / 2 : 1 - t / 2
    y = Infinity
    for (let i = s.lo; i < s.hi; i++) {
      const h = levels[i] + (levels[i + 1] - levels[i]) * k
      if (Math.abs(h - p.y) < Math.abs(y - p.y)) {
        y = h
        core = { id: s.id, lower: i, upper: i + 1, t: k }
      }
    }
    break
  }
  if (Math.abs(y - p.y) > 0.24) return
  p.x = x
  p.z = z
  p.y = y
  p.core = core
  if (core) p.f = core.t > 0.5 ? core.upper : core.t < 0.5 ? core.lower : p.f
}
export function walk(p, dx, dz, boxes) {
  p.y ??= p.f ? levels[p.f] : groundY(p.x, p.z)
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.13))
  for (let i = 0; i < n; i++) {
    if (dx) step(p, p.x + dx / n, p.z, boxes)
    if (dz) step(p, p.x, p.z + dz / n, boxes)
  }
}
