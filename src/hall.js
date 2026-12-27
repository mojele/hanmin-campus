import { hallHeight } from './stairs.js'
import { lit } from './finishes.js'
import { PI } from './kit.js'

export function vision({ b, boxes, sign, height }) {
  // Sight lines and row breaks follow the two banks in the detailed 1F drawing.
  for (const k of [-1, 1]) {
    const x = 10.45 + k * 9.78
    boxes.push([x, -35.5, 0.19, 22])
    b.box(x, -0.88, -35.5, 0.2, 9.7, 22, 0x713d2a)
    for (let i = 0; i < 27; i++) {
      const z = -24.95 - i * 0.805,
        y = hallHeight(z)
      b.box(x - k * 0.11, (height + y) / 2, z, 0.069, height - y + 0.5, 0.755, 0xb67b49)
      if (i % 4 === 1) b.box(x - k * 0.154, 1.41 + y, z, 0.06, 0.59, 0.2, lit)
    }
  }
  b.box(10.45, -1, -46.39, 19.7, 10, 0.22, 0x392621)
  b.box(10.45, -5.55, -42.86, 19.7, 0.3, 7.3, 0x96532c)
  b.box(10.45, -5.11, -44.04, 14.9, 0.62, 4.55, 0xbc854f)
  for (let i = -37; i <= 37; i++) {
    const d = 0.25 + 1.02 * (1 - (i / 37) ** 2)
    b.box(10.45 + i * 0.198, -5.11, -41.79 + d / 2, 0.2, 0.62, d, 0xbf8c5e)
  }
  boxes.push([10.45, -43.48, 14.9, 5.86])
  for (const k of [-1, 1]) {
    b.box(10.45 + k * 7.46, -0.8, -44, 1.87, 8.4, 4.15, 0x50252a)
    for (let i = 0; i < 10; i++) b.post(10.45 + k * (6.55 + i * 0.19), -0.82, -41.86, 0.23, 8, 0x782c2c)
  }
  b.box(10.45, -0.54, -45.5, 12.68, 7, 0.22, 0x232025)
  b.box(10.45, -0.54, -45.33, 12.25, 6.55, 0.14, 0xfffaf0)
  b.face(10.45, -0.54, -45.24, 7.81, 1.58, sign('한민고등학교   비전홀', '#263f59', 6))
  for (let i = 0; i < 34; i++) {
    const z = -24.5 - ((i + 0.5) * 14.8) / 34,
      y = hallHeight(z)
    b.box(10.45, y - 0.23, z, 19.7, 0.46, 14.8 / 34 + 0.002, 0x905638)
    b.box(10.45, y, z - 0.18, 19.7, 0.012, 0.038, 0xd6a669)
    if (i % 2 || i === 10 || i === 20) continue
    for (const k of [-1, 1]) {
      boxes.push([10.45 + 4.63 * k, z, 7.56, 0.66])
      for (let j = 0; j < 13; j++) {
        const x = 10.45 + k * (1.13 + j * 0.585)
        b.box(x, y + 0.47, z, 0.49, 0.088, 0.45, 0xbd853a)
        b.box(x, y + 0.72, z + 0.21, 0.524, 0.63, 0.081, 0xe2b35d, 0, 0.1)
        b.box(x, y + 0.28, z, 0.13, 0.67, 0.29, 0x382f2b)
        b.box(x + k * 0.267, y + 0.61, z, 0.054, 0.071, 0.49, 0x54382f)
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    b.box(10.45, height - 0.13, -25.7 - i * 2.15, 19.5, 0.26, 0.42, 0x8c5736)
    for (let j = -3; j <= 3; j++) b.post(10.45 + j * 2.58, height - 0.271, -25.7 - i * 2.15, 0.28, 0.049, lit)
  }
}
export function dining({ b, table, boxes, light }) {
  for (let x = 119; x < 145; x += 3.55) for (let z = -2; z > -24; z -= 3.35) light(x, z)
  // 1F banks on both sides of the two serving counters
  for (const [x0, n, depth, count] of [
    [121.1, 10, 4.1, 2],
    [120.8, 2, 18, 3],
    [127.5, 3, 18.9, 2],
    [136.9, 2, 15.3, 3],
    [141.7, 1, 13, 2],
  ]) {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < count; j++) {
        table(
          x0 + 2.47 * i,
          -depth + (j - (count - 1) / 2) * 2.82,
          2.78,
          0.76,
          0xf7f6ec,
          PI / 2,
          8,
          (j + i) % 3 ? 0x9c684b : 0x849a5c,
        )
      }
  }
  for (const z of [-9.99, -12.58]) {
    b.box(130.27, 0.48, z, 8.86, 0.96, 1.08, 0xc4ceca)
    b.box(130.27, 0.99, z, 9.05, 0.075, 1.16, 0x6b7776)
    boxes.push([130.27, z, 9, 1.13])
    for (let i = -4; i <= 4; i++) {
      b.box(130.27 + i, 1.04, z, 0.85, 0.054, 0.64, 0xe9eaea)
      b.box(130.27 + i, 1.31, z, 0.035, 0.58, 0.036, 0x677574)
    }
    b.box(130.27, 1.65, z, 8.73, 0.11, 0.75, 0x445353)
    b.box(130.27, 1.575, z, 8.71, 0.043, 0.58, lit)
    for (let x = 126.7; x < 135; x += 1.8) {
      b.post(x, 3.32, z, 0.023, 1.16, 0x202328)
      b.post(x, 2.76, z, 0.23, 0.19, 0x25282c)
      b.post(x, 2.643, z, 0.43, 0.106, 0x25282c)
      b.post(x, 2.587, z, 0.38, 0.021, lit)
    }
  }
}
