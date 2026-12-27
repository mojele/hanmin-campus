import { stairs, guards, point } from './stairs.js'
import { PI, frame } from './kit.js'
import { levels } from './site.js'

export function staircases({ b, boxes, f, h, sign, light, wallX, wallZ }) {
  for (const s of stairs) {
    if (f < s.lo || f > s.hi) continue
    const { w, run, end, straight, rear } = s
    const a = rear ? PI / 2 : 0
    const g = frame(b, s.x, s.z, a)
    const metal = straight ? 0x30373b : 0x69747b,
      cap = straight ? 0x95542f : 0x593726
    boxes.push(...guards(s, f))
    function rail(u, v, length, y, rise = 0) {
      const n = Math.ceil(length / 0.63)
      for (let j = 0; j <= n; j++) {
        const t = j / n
        g.box(u + t * length, y + t * rise + 0.47, v, 0.041, 0.94, 0.041, metal)
      }
      for (const offset of [0.17, 0.45, 0.73, 0.95]) {
        const [x, z] = point(s, u + length / 2, v)
        b.box(
          x,
          y + rise / 2 + offset,
          z,
          Math.hypot(length, rise) + 0.035,
          offset === 0.95 ? 0.072 : 0.027,
          offset === 0.95 ? 0.079 : 0.028,
          offset === 0.95 ? cap : metal,
          a,
          0,
          Math.atan2(rise, length),
        )
      }
    }
    if (straight) {
      if (f === s.lo) {
        for (const k of [-1, 1]) rail(0, k * w, run, 0, h)
        g.box(run, 0.52, 0, 0.09, 1.04, w * 2, cap)
      } else {
        for (const k of [-1, 1]) rail(0, k * w, run, 0)
        g.box(0, 0.51, 0, 0.08, 1.02, w * 2, metal)
      }
    } else {
      const first = f === s.lo,
        last = f === s.hi
      if (first || last) {
        const v = ((first ? -1 : 1) * w) / 2
        for (const h of [0.1, 0.36, 0.65, 0.96]) g.box(0, h, v, 0.07, 0.055, w, metal)
        for (const k of [-1, 1]) g.box(0, 0.5, v + k * (w / 2 - 0.03), 0.06, 1, 0.06, metal)
      }
      for (const k of [-1, 1]) {
        g.box(end / 2, h / 2, k * w, end, h, 0.115, 0xedeadf)
        g.box(end / 2, 1.05, k * (w - 0.063), end, 0.055, 0.019, 0x94b4a5)
      }
      if (rear) {
        wallZ(s.x - w, -s.z - 2.1, -s.z, s.id === 6 && f === 0 ? [] : [-s.z - 1.05], '계단실 ' + s.id, -1)
        wallZ(s.x + w, -s.z - 2.1, -s.z)
        wallX(-s.z - 2.1, s.x - w, s.x + w)
      } else {
        const west = s.id === 2 ? 13.85 : s.id === 1 ? 54.52 : 95.15
        const left = s.x - 2.94
        wallX(16.76, west, s.x)
        wallZ(west, 12.94, 16.76)
        wallZ(left, 12.94, 16.76)
        wallZ(s.x + end, 12.94, 16.76)
        wallX(12.94, west, left)
        wallX(12.94, left, s.x, [s.x - 1.62], '계단실 ' + s.id)
        if (s.id !== 2) {
          const cx = (west + left) / 2
          b.box(cx, 1.14, -12.8, 1.94, 2.28, 0.15, 0x536269)
          for (const k of [-1, 1]) b.box(cx + k * 0.409, 1.065, -12.713, 0.8, 2.13, 0.04, 0xb7bebc)
          b.face(cx, 2.43, -12.78, 0.41, 0.19, sign(String(f + 1) + ' F', '#242e37', 2))
          b.box(cx + 1.13, 1.18, -12.79, 0.14, 0.31, 0.063, metal)
        }
      }
      const [x, z] = point(s, -1.1, 0)
      light(x, z, a)
      g.face(0.55, 1.64, w - 0.069, 0.79, 0.66, sign(f + 1 + 'F', '#20556d', 1.2), PI)
      if (last) continue
      g.box(end - 0.09, h / 2, 0, 0.14, h, 2 * w, 0xcddece)
      g.box((run + end) / 2, h / 2 - 0.1, 0, end - run, 0.2, w * 2, 0xd6cec0)
      g.box((run + end) / 2, h / 2 - 0.215, 0, end - run, 0.03, w * 2, 0xf7f3ed)
      for (const k of [-1, 1])
        g.face(
          end - 0.167,
          h / 2 + 1.54,
          (k * w) / 2,
          1.07,
          0.39,
          sign(k === 1 ? '←   ' + (f + 2) + 'F' : f + 1 + 'F   →', '#255667', 3),
          -PI / 2,
        )
      g.box((run + end) / 2, h / 2 - 0.26, 0, 0.23, 0.06, w, 0xfff9e0)
      if (f + 1 === s.hi) g.box(end - 0.09, h + 1.75, 0, 0.14, 3.5, 2 * w, 0xcddece)
    }
    if (f === s.hi) continue
    for (const dir of straight ? [1] : [1, -1]) {
      const center = straight ? 0 : (dir * w) / 2,
        width = straight ? w * 2 : w - 0.03
      const rise = straight ? h : (dir * h) / 2,
        start = dir === 1 ? 0 : h
      const n = Math.round(Math.abs(rise) / 0.173)
      for (let j = 0; j < n; j++) {
        const y = start + ((dir === 1 ? j + 1 : j) * rise) / n,
          u = ((j + 0.5) * run) / n
        g.box(u, y - 0.115, center, run / n + 0.003, 0.22, width, straight ? metal : 0xc8c3b8)
        g.box(u, y - 0.017, center, run / n + 0.018, 0.034, width, straight ? 0x655147 : 0xe6e2d8)
        g.box(u - dir * (run / n / 2 - 0.042), y + 0.002, center, 0.029, 0.005, width - 0.045, 0x635b54)
      }
      const [x, z] = point(s, run / 2, center)
      b.box(
        x,
        start + rise / 2 - 0.184,
        z,
        Math.hypot(run, rise),
        0.12,
        width,
        straight ? metal : 0xe7e6df,
        a,
        0,
        Math.atan2(rise, run),
      )
      if (!straight) {
        rail(0, dir * 0.055, run, start, rise)
        rail(0, dir * (w - 0.12), run, start, rise)
      }
    }
  }
}
