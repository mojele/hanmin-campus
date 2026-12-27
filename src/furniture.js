import { PI, frame, rand, pick } from './kit.js'
import { spines, lit } from './finishes.js'
export function furnish({ b, boxes, height, light, wood, sign }) {
  function table(x, z, w, d, col = 0xdeb078, ang = 0, chairs = 0, chair = 0xb67a43) {
    const g = frame(b, x, z, ang)
    g.box(0, 0.745, 0, w, 0.054, d, col)
    g.box(0, 0.68, 0, w - 0.046, 0.08, d - 0.05, 0x647071)
    for (const k of [-1, 1])
      for (const l of [-1, 1])
        g.box(k * (w / 2 - 0.073), 0.33, l * (d / 2 - 0.065), 0.042, 0.66, 0.042, 0x798689)
    const multi = chairs > 1
    const n = multi ? chairs / 2 : chairs
    for (const k of multi ? [-1, 1] : [1])
      for (let i = 0; i < n; i++) {
        const u = w * ((i + 0.5) / n - 0.5),
          v = k * (d / 2 + 0.23)
        g.box(u, 0.435, v, 0.43, 0.052, 0.42, chair)
        g.box(u, 0.728, v + 0.19 * k, 0.43, 0.245, 0.046, chair, 0, k * 0.1)
        for (const l of [-1, 1]) {
          g.box(u + l * 0.16, 0.36, v + 0.15 * k, 0.03, 0.72, 0.03, 0x6e7a7f)
          g.box(u + l * 0.16, 0.21, v - 0.15 * k, 0.03, 0.42, 0.03, 0x6e7a7f)
        }
      }
    const [cx, cz] = g.xy(0, chairs === 1 ? 0.2 : 0)
    const depth = d + (multi ? 0.68 : chairs ? 0.34 : 0)
    b.ao(cx, cz, (ang ? depth : w) * 1.68 + 0.3, (ang ? w : depth) * 1.68 + 0.3, 0.038)
    boxes.push([cx, cz, w - 0.035, depth, ang])
  }
  function classroom(l, r, t, d, kind = '') {
    const x = (l + r) / 2,
      z = -(t + d) / 2,
      w = r - l,
      mirror = t === 0
    const a = mirror ? PI : 0
    const g = frame(b, x, mirror ? -0.36 : -d + 0.16, a)
    const board = Math.min(5.2, w - 1.5)
    if (mirror) g.box(0, 1.48, -0.075, board + 0.59, 2.95, 0.1, 0xeeeade)
    g.box(0, 1.49, 0, board, 1.57, 0.106, 0x647579)
    g.box(0, 1.49, 0.068, board - 0.12, 1.45, 0.043, 0xfffef9)
    g.box(0, 0.72, 0.12, board, 0.052, 0.19, 0x90a2a4)
    for (const k of [-1, 1]) {
      g.box(k * board * 0.32, 1.5, 0.1, 0.023, 1.48, 0.027, 0x89968f)
      g.box(k * 0.52, 0.77, 0.17, 0.18, 0.047, 0.045, k < 0 ? 0x374b80 : 0x994534)
    }
    g.box(0, 2.51, 0.4, 0.11, 0.12, 0.83, 0x677572)
    g.box(0, 2.423, 0.76, 0.46, 0.154, 0.36, 0xe9eae3)
    g.box(0, 2.41, 0.573, 0.12, 0.085, 0.027, 0x2e3536)
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) light(x + i * w * 0.309, z + j * (d - t) * 0.3)
    if (kind === 'lab' || kind === 'art') {
      const art = kind === 'art'
      for (let j = 0; j < 3; j++)
        for (let k of [-1, 1])
          table(
            x + k * w * 0.205,
            z + (j - 1) * 2.26,
            Math.min(3, w * 0.315),
            0.89,
            art ? 0xf8f5ee : 0x334345,
            0,
            6,
            art ? 0x46769d : 0x799e65,
          )
      for (let j = -2; j <= 2; j++) {
        b.box(l + 0.48, 0.421, z + j * 1.21, 0.56, 0.84, 1.2, 0xcda973)
        b.box(l + 0.48, 0.87, z + j * 1.21, 0.62, 0.061, 1.21, 0xe1e3dd)
        b.box(l + 0.77, 0.51, z + j * 1.21, 0.04, 0.24, 0.044, 0x515755)
      }
      boxes.push([l + 0.48, z, 0.56, 6.05])
      if (art)
        for (let j of [-1, 1]) {
          const y = z + j * 1.2
          b.box(l + 0.48, 0.906, y, 0.46, 0.024, 0.79, 0xa7b4b1)
          b.box(l + 0.48, 0.921, y, 0.39, 0.012, 0.68, 0x526367)
          b.post(l + 0.27, 1.02, y, 0.04, 0.32, 0xafb8b7)
          b.box(l + 0.35, 1.17, y, 0.21, 0.043, 0.043, 0xafb8b7)
        }
      return
    }
    const [tx, tz] = g.xy(-1.46, 1.08)
    table(tx, tz, 1.32, 0.56, 0xc19363)
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < 5; i++) {
        const [u, v] = g.xy((i - 2) * Math.min(1.24, (w - 2.9) / 4), 2.15 + row * ((d - t - 3.74) / 4))
        table(u, v, 0.675, 0.465, 0xe3b680, a, 1, 0xb67a49)
        if (rand() < 0.23)
          b.box(u, 0.788, v, 0.23, 0.03, 0.31, pick([0xe7ede5, 0x36577a, 0xaac3bb]), rand() * 0.18)
      }
  }
  function lockers(x, z, n, a = 0) {
    const g = frame(b, x, z, a),
      w = n * 0.455
    g.box(0, 0.91, 0, w, 1.82, 0.86, 0x9c998e)
    for (const k of [-1, 1]) {
      g.box((k * w) / 2, 0.919, 0, 0.049, 1.84, 0.916, 0x9fc6dc)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 2; j++) {
          const u = (i - (n - 1) / 2) * 0.455,
            y = 0.512 + 0.859 * j
          g.box(u, y, k * 0.448, 0.446, 0.847, 0.038, 0xf2e6cc)
          g.box(u + 0.14 * k, y, k * 0.474, 0.071, 0.12, 0.019, 0x304142)
          g.box(u, y + 0.335, k * 0.47, 0.179, 0.052, 0.013, 0xc3c2b9)
        }
    }
    boxes.push([x, z, w, 0.92, a])
  }
  function shelves(x, z, w, a = 0, goods = false) {
    const g = frame(b, x, z, a)
    g.box(0, 1.117, 0, w, 2.23, 0.49, 0x334347)
    for (const k of [-1, 1]) {
      g.box((k * w) / 2, 1.123, 0, 0.075, 2.24, 0.58, 0xe7cb9f)
      if (!goods) g.face(0, 1.135, k * 0.252, w, 2.16, spines, k < 0 ? PI : 0)
      else
        for (let j = 0; j < 5; j++)
          for (let i = 0; i < 11; i++) {
            const h = 0.15 + rand() * 0.21
            g.box(
              ((i + 0.5) / 11 - 0.5) * w,
              j * 0.43 + 0.08 + h / 2,
              k * 0.29,
              w / 12,
              h,
              0.09,
              pick([0xeac260, 0xf5eece, 0x4e849f, 0x956d5e, 0xe47859, 0x8bad87]),
            )
          }
    }
    for (let j = 0; j < 6; j++) g.box(0, 0.051 + j * 0.434, 0, w, 0.043, 0.605, 0x48585d)
    boxes.push([x, z, w, 0.61, a])
  }
  function library(f) {
    wood(104.25, -4.24, 24.15, 8.31)
    for (let x = 93.5; x < 116.5; x += 3.3) for (let z of [-2.1, -4.7]) light(x, z)
    for (const x of [94.17, 97.32, 110.88, 114.3]) for (let z of [-1.53, -3.55, -5.57]) shelves(x, z, 2.17)
    for (const x of [101.5, 105.6]) table(x, -1.98, 2.83, 0.9, 0xe1b983, 0, 6, 0x785342)
    if (f === 1) {
      for (let i = 0; i < 44; i++) b.box(99.68 + 0.147 * i, 1.48, -8.235, 0.126, 2.96, 0.1, 0xc39a65)
      for (let i = 0; i < 5; i++) {
        const x = 100.82 + i * 1.33,
          z = -5.1 + rand() * 0.35,
          col = i % 2 ? 0xd24732 : 0xeab635
        b.add('soft', x, 0.31, z, 1.16, 0.64, 1.15, col)
        b.add('soft', x, 0.57, z - 0.32, 1.09, 0.98, 0.61, col, 0, -0.32)
        boxes.push([x, z, 0.94, 0.95])
      }
    }
  }
  function music() {
    wood(138.7, -19.8, 10, 9.46)
    for (let i = 0; i < 10; i++) {
      const x = 134.35 + 0.95 * i
      b.box(x, 1.29, -23.93, 0.92, 2.58, 0.77, 0xdcb886)
      for (let j = 0; j < 3; j++) b.box(x, 0.5 + 0.82 * j, -23.5, 0.843, 0.756, 0.102, 0xf4ecd8)
    }
    boxes.push([138.6, -23.9, 9.5, 0.89])
    for (let i = 0; i < 4; i++) {
      b.post(142.9, 0.5, -21.8 + i * 1.28, 0.88, 0.92, 0x944629)
      for (const y of [0.13, 0.91]) b.post(142.9, y, -21.8 + i * 1.28, 0.93, 0.09, 0xe3bd8d)
    }
    boxes.push([142.9, -19.88, 1, 4.8])
    for (const x of [136, 139, 142]) for (const z of [-16, -19, -22]) light(x, z)
  }
  function washroom(l, r, t, d, small = false) {
    light((l + r) / 2, -(t + d) / 2)
    const n = small ? 3 : 5,
      step = small ? 0.89 : 0.955,
      start = r - n * step - 0.29
    for (const k of small ? [1] : [1, -1]) {
      const z = k === 1 ? -d + 0.98 : -t - 0.98
      for (let i = 0; i <= n; i++) b.box(start + i * step, 1.04, z, 0.048, 1.91, 1.58, 0xe6e2d6)
      for (let i = 0; i < n; i++) {
        const x = start + (i + 0.5) * step
        b.box(x, 1.04, z + k * 0.77, step - 0.044, 1.87, 0.057, 0xbfd1c7)
        b.box(x + 0.32, 1.045, z + k * 0.814, 0.054, 0.16, 0.05, 0x525e5d)
      }
      boxes.push([start + (n * step) / 2, z, n * step, 1.64])
    }
    const x = small ? r - 1.27 : l + 1.69,
      z = -t - 0.53
    b.box(x, 0.78, z, 2.23, 0.16, 0.66, 0x969e9e)
    b.box(x, 1.65, z + 0.388, 2.23, 1.15, 0.061, 0xb3c7ca)
    for (const i of [-1, 0, 1]) {
      b.post(x + i * 0.71, 0.879, z, 0.47, 0.048, 0xfffef5)
      b.post(x + i * 0.71, 0.99, z + 0.22, 0.044, 0.24, 0xa6adaf)
      b.box(x + i * 0.71, 1.1, z + 0.15, 0.04, 0.037, 0.18, 0xa6adaf)
    }
    boxes.push([x, z, 2.23, 0.66])
  }
  return { classroom, lockers, shelves, table, library, music, washroom }
}
