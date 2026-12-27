import * as T from 'three'
import { Batch, PI, material, texture, label } from './kit.js'
import { rearEdge, shopRear, shopPoint, shopAngle, shopY as H, backHeight } from './approach.js'
import { guard } from './maru.js'
import { glass, lit } from './finishes.js'
import { seeded } from './site.js'

const white = 0xf8f7f1,
  silver = 0xbec4c5,
  navy = 0x28364b,
  oak = 0x976747
const bead = new T.MeshPhongMaterial({
  color: 0x60bec0,
  opacity: 0.64,
  transparent: true,
  side: T.DoubleSide,
})
const windows = material(
  texture(768, 384, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 384)
    g.addColorStop(0, '#86a9d5')
    g.addColorStop(0.55, '#426da6')
    g.addColorStop(1, '#172e51')
    c.fillStyle = g
    c.fillRect(0, 0, 768, 384)
    const r = seeded(37)
    for (const [x, y] of [
      [675, 126],
      [577, 298],
      [52, 290],
    ]) {
      for (let j = 0; j < 140; j++) {
        c.fillStyle = '#13284326'
        c.beginPath()
        c.ellipse(x + (r() - 0.5) * 195, y + 160 * r(), r() * 31, r() * 31, r(), 0, 2 * PI)
        c.fill()
      }
    }
    for (let i = 0; i < 7; i++) {
      c.fillStyle = '#ebf7ffac'
      c.fillRect(64 + i * 101, 278, 22, 5)
      c.fillRect(88 + i * 93, 243, 14, 4)
    }
  }),
)
const shield = material(
  texture(256, 300, (c) => {
    c.beginPath()
    c.moveTo(12, 10)
    c.lineTo(244, 10)
    c.lineTo(239, 160)
    c.quadraticCurveTo(238, 224, 128, 290)
    c.quadraticCurveTo(18, 224, 17, 160)
    c.closePath()
    c.fillStyle = '#263e60'
    c.fill()
    c.strokeStyle = '#aeb9c6'
    c.lineWidth = 9
    c.stroke()
    c.textAlign = 'center'
    c.fillStyle = '#fff'
    c.font = 'bold 34px Georgia'
    c.fillText('HANMIN', 128, 54)
    c.font = '110px serif'
    c.fillText('中', 128, 181)
  }),
  { alphaTest: 0.5 },
)
const clock = material(
  texture(256, 256, (c) => {
    c.beginPath()
    c.arc(128, 128, 127, 0, 2 * PI)
    c.fillStyle = '#332f2a'
    c.fill()
    c.beginPath()
    c.arc(128, 128, 115, 0, 2 * PI)
    c.fillStyle = '#fffdf4'
    c.fill()
    c.translate(128, 128)
    c.fillStyle = '#152538'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 21px Arial'
    for (let j = 1; j <= 12; j++) c.fillText(j, 94 * Math.sin((j * PI) / 6), -94 * Math.cos((j * PI) / 6))
    c.rotate(0.93)
    c.fillRect(-5, -61, 10, 76)
    c.rotate(-2.1)
    c.fillRect(-3, -85, 6, 97)
  }),
  { alphaTest: 0.5 },
)
const wood = material(
  texture(256, 512, (c) => {
    const r = seeded(7)
    for (let x = 0; x < 256; x += 32)
      for (let j = -1; j < 4; j++) {
        const z = 128 * j + (x % 96)
        c.fillStyle = ['#ad7955', '#b3845b', '#976a46', '#c69668'][Math.floor(r() * 4)]
        c.fillRect(x, z, 32, 128)
        for (let k = 0; k < 30; k++) {
          c.fillStyle = k % 2 ? '#ffe4a824' : '#55220614'
          c.fillRect(x + 30 * r(), z, 1.5, r() * 128)
        }
      }
  }),
)
function sideApproach(b, boxes) {
  // The shop door faces Areumjae. A second flight climbs beyond its canopy.
  b.box(-9, H / 2, -2.5, 4, H, 5, 0xb9b3a9)
  const paving = material(
    texture(512, 1024, (c) => {
      c.fillStyle = '#715c57'
      c.fillRect(0, 0, 512, 1024)
      const r = seeded(52)
      for (let i = 0; i < 80; i++)
        for (let j = -1; j < 16; j++) {
          c.fillStyle = i % 20 < 3 ? '#c58a76' : r() < 0.45 ? '#96756c' : '#a37c70'
          c.fillRect(j * 32 + (i % 2) * 16, i * 12.8, 31, 12)
        }
      c.fillStyle = '#dcb473'
      c.fillRect(90, 0, 34, 1024)
      for (let j = 0; j < 3; j++) {
        c.fillStyle = '#f8d491'
        c.fillRect(96 + j * 9, 0, 3, 1024)
      }
    }),
  )
  // Short transverse connection from the canopy to the lower covered path.
  for (let i = 0; i < 8; i++) {
    const height = (i + 1) * 0.15
    b.box(-13.25 + i * 0.3, height / 2, -2.85, 0.3, height, 4.3, 0xbab6ad)
    b.box(-13.25 + i * 0.3, height - 0.018, -2.85, 0.313, 0.04, 4.3, 0xd8d5cb)
  }
  const tilt = Math.atan(H / 13)
  b.box(-9, H / 2 - 0.058, 6.5, 4, 0.116, Math.hypot(13, H), 0xa48276, 0, tilt)
  b.face(-9, H / 2 + 0.008, 6.5, 4, Math.hypot(13, H), paving, 0, -PI / 2 + tilt)
  b.flat(-9, 0.018, 16.5, 4, 7, paving)
  for (const u of [-11, -7]) {
    for (let i = 0; i < 26; i++)
      b.box(u, 0.5 * H * (1 - i / 26) - 0.026, 0.25 + 0.5 * i, 0.12, H * (1 - i / 26), 0.505, 0xb2aba2)
    for (const [v, w] of [
      [-5, -8.9],
      [-8.9, -10.3],
      [-10.3, -14.2],
    ])
      guard(b, boxes, [u, backHeight(v), v], [u, backHeight(w), w])
  }
  for (const v of [-5, -10.3])
    for (let j = 0; j < 13; j++) {
      const z = v - j * 0.3,
        y = backHeight(z - 0.3)
      b.box(-9, y / 2, z - 0.15, 4, y, 0.3, 0xb4b2ac)
      b.box(-9, y - 0.026, z - 0.134, 4, 0.051, 0.33, 0xe2dfd7)
      b.box(-9, y + 0.001, z - 0.06, 3.94, 0.004, 0.029, 0x848686)
    }
  b.box(-9, 1.575, -9.6, 4, 3.15, 1.4, 0xc3c0b8)
  const arc = (t) => [-1.92 + 2.48 * Math.sin(t), H + 2.22 + 1.08 * Math.cos(t)]
  for (let j = -6; j < 6; j++) {
    const [z, y] = arc(j * 0.18),
      [Z, Y] = arc((j + 1) * 0.18)
    const len = Math.hypot(Z - z, Y - y),
      a = -Math.atan2(Y - y, Z - z)
    b.box(-9, (y + Y) / 2, (z + Z) / 2, 4, 0.034, len + 0.005, bead, 0, a)
    for (let k = 0; k <= 5; k++)
      b.box(-11 + k * 0.8, (y + Y) / 2, (z + Z) / 2, 0.047, 0.066, len + 0.013, 0x506864, 0, a)
  }
  for (const z of [0.26, -4.1]) {
    b.box(-9, H + 2.73, z, 4.14, 0.095, 0.1, 0x475e5b)
    b.post(-10.91, H + 1.36, z, 0.088, 2.73, 0x495855)
    boxes.push([-10.91, z, 0.1, 0.1])
  }
}
function shell(b, boxes) {
  function slab(front, y, h, color) {
    const ring = [[-7, front], ...rearEdge, [7, front]]
    const g = new T.ExtrudeGeometry(new T.Shape(ring.map(([u, v]) => new T.Vector2(u, -v))), {
      depth: h,
      bevelEnabled: false,
    })
    g.rotateX(-PI / 2)
    const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ color }))
    mesh.position.y = y
    mesh.castShadow = mesh.receiveShadow = true
    b.root.add(mesh)
  }
  slab(2.6, 0, H, 0xbebeb7)
  slab(0, H, 0.012, 0xc4cf97)
  slab(0.12, H + 3.48, 0.1, white)
  slab(0.27, H + 3.58, 0.23, navy)
  for (let i = 1; i < rearEdge.length; i++) {
    const [u, v] = rearEdge[i - 1],
      [x, z] = rearEdge[i]
    b.line(u, v, x, z, H + 1.76, 0.16, 3.52, 0xdcdcdc)
    boxes.push([(u + x) / 2, (v + z) / 2, Math.hypot(x - u, z - v), 0.16, Math.atan2(v - z, x - u)])
  }
  for (let i = 0; i < 8; i++) {
    const y = (H * (i + 1)) / 8
    b.box(0, y / 2, 5.2 - 0.325 * (i + 0.5), 14, y, 0.325, 0xaaa9a4)
    b.box(0, y - 0.024, 5.215 - 0.325 * (i + 0.5), 14, 0.048, 0.35, 0xd4d4cf)
  }
  for (const u of [-4.65, -1.4, 1.85, 5.1]) {
    b.post(u, H + 0.8, 1.21, 1.12, 0.085, 0x253040)
    b.post(u, H + 0.4, 1.21, 0.13, 0.8, navy)
    b.post(u, H + 0.046, 1.21, 0.65, 0.09, navy)
    boxes.push([u, 1.21, 1, 1])
  }
  const end = shopRear(7)
  b.box(7, H + 1.76, end / 2, 0.16, 3.52, -end, 0xd1d0ce)
  b.box(0, H + 1.76, -0.05, 13.9, 3.44, 0.045, glass)
  b.face(0, H + 1.76, 0.03, 13.9, 3.48, windows)
  boxes.push([0, 0, 14, 0.15], [7, end / 2, 0.16, -end])
  for (let u = -6; u <= 6; u += 2) b.box(u, H + 1.76, 0.065, 0.052, 3.52, 0.095, silver)
  for (let y of [0.08, 1.02, 2.44, 3.5]) b.box(0, H + y, 0.072, 14, 0.052, 0.1, silver)
  for (let k of [1, -1]) {
    b.box(k * 6.49, H + 1.78, 0, 0.93, 3.56, 0.27, white)
    b.box(k * 6.96, H + 1.78, 0, 0.48, 3.59, 0.24, silver, 0, 0, -k * 0.12)
  }
  b.face(-6.55, H + 3.01, 0.15, 0.58, 0.69, shield)
  for (const [v, d] of [
    [-0.49, 0.98],
    [-8.53, 11.34],
  ]) {
    b.box(-7, H + 1.115, v, 0.15, 2.23, d, 0xc6cbcb)
    b.box(-7, H + 3.445, v, 0.15, 0.19, d, silver)
    b.box(-7, H + 2.79, v, 0.05, 1.12, d, glass)
    const count = Math.ceil(d / 1.4)
    for (let j = 0; j <= count; j++) b.box(-7, H + 2.79, v + d * (j / count - 0.5), 0.15, 1.14, 0.064, silver)
    boxes.push([-7, v, 0.16, d])
  }
  for (let v of [-3.07, -0.79]) b.box(-6.92, H + 1.74, v, 0.26, 3.48, 0.26, wood)
  b.box(-7, H + 2.96, -1.92, 0.22, 1.17, 1.94, silver)
  b.face(-7.13, H + 2.72, -1.92, 1.24, 0.44, label('매 점', '#21314d', '#fff', 3), -PI / 2)
  for (let v of [-2.89, -0.96]) {
    b.box(-7, H + 1.21, v, 0.19, 2.42, 0.085, navy)
    b.box(-7.18, H + 1.21, v + (v < -2 ? -0.48 : 0.48), 0.07, 2.42, 0.95, glass)
  }
  for (let x = -5; x < 7; x += 2)
    for (let z of [-2.3, -5.5, -8.7, -11.9]) {
      b.box(x, H + 3.45, z, 0.39, 0.058, 1.19, silver)
      b.box(x, H + 3.412, z, 0.33, 0.024, 1.14, lit)
    }
}

const products = ['초코파이', '버터링', '쌀과자', '초코칩', '크래커', '포테이토', '초코바', '웨하스'].map(
  (name, i) => {
    const color = ['#b52626', '#f3cb62', '#efbf85', '#543129', '#259163', '#1a4c84', '#852722', '#db7130'][i]
    return material(
      texture(256, 192, (c) => {
        c.fillStyle = color
        c.fillRect(0, 0, 256, 192)
        c.fillStyle = '#ffffff28'
        c.beginPath()
        c.ellipse(94, 70, 181, 58, -0.44, 0, 2 * PI)
        c.fill()
        for (const [x, y] of [
          [137, 144],
          [191, 133],
        ]) {
          c.fillStyle = i % 3 ? '#ac632b' : '#472318'
          c.beginPath()
          c.ellipse(x, y, 49, 33, 0.3, 0, 2 * PI)
          c.fill()
          c.fillStyle = i % 3 ? '#e6a754' : '#7f4525'
          c.beginPath()
          c.ellipse(x, y - 9, 49, 30, 0.3, 0, 2 * PI)
          c.fill()
          c.fillStyle = '#61361b'
          for (let k = 0; k < 6; k++) c.fillRect(x - 31 + ((k * 17) % 62), y - 20 + (k % 3) * 12, 7, 6)
        }
        c.save()
        c.rotate(-0.09)
        c.font = 'bold 49px "Malgun Gothic"'
        c.lineWidth = 8
        c.strokeStyle = '#512c23'
        c.strokeText(name, 15, 83, 222)
        c.fillStyle = '#fff7e8'
        c.fillText(name, 15, 83, 222)
        c.restore()
      }),
    )
  },
)
function merchandise(b, boxes) {
  for (let j = 0; j < 34; j++) {
    b.box(-6.82, H + 1.11, -3.1 - j * 0.33, 0.18, 2.22, 0.322, 0xe3dccc)
  }
  b.box(-6.81, H + 2.24, -8.5, 0.24, 0.08, 11.35, white)
  const r = seeded(157)
  // White wire-backed displays with stacked snack boxes and packet rows.
  function rack(x, z, count, side) {
    const w = count * 0.265
    for (let j = 0; j <= count * 4; j++)
      b.box(x, H + 0.95, z - w / 2 + j * 0.06625, 0.014, 1.78, 0.012, silver)
    for (let j = 0; j < 23; j++) b.box(x, H + 0.21 + j * 0.067, z, 0.015, 0.012, w, silver)
    for (let j of [-1, 1]) b.box(x, H + 0.95, z + (j * w) / 2, 0.08, 1.9, 0.044, white)
    const shift = side === 1 ? 0.235 : 0
    boxes.push([x + shift, z, side === 1 ? 0.52 : 0.95, w])
    for (let k = 0; k < 5; k++) {
      const y = H + 0.185 + k * 0.342
      b.box(x + shift, y, z, side === 1 ? 0.51 : 0.96, 0.038, w, white)
      for (let s of side === 1 ? [1] : [-1, 1]) {
        b.box(x + s * 0.47, y + 0.013, z, 0.028, 0.069, w, 0xefede4)
        for (let j = 0; j < count; j++) {
          const v = z - w / 2 + 0.265 * (j + 0.5),
            h = k < 2 ? 0.223 + r() * 0.072 : 0.124
          const art = products[(Math.floor(j / 3) + k * 3 + count) % products.length]
          b.box(x + s * 0.492, y + 0.017, v, 0.015, 0.036, 0.114, 0xcdc9bd)
          for (let layer = 0; layer < (k < 2 ? 1 : 2); layer++) {
            if (r() < 0.053) continue
            const cy = y + 0.026 + h * (layer + 0.5)
            b.box(x + s * 0.301, cy, v, 0.24, h, 0.252, art)
            b.face(x + s * 0.424, cy, v, 0.251, h, art, (s * PI) / 2)
          }
        }
      }
    }
    b.ao(x, z, 2, w + 1, H + 0.022)
  }
  rack(-6.51, -8.35, 32, 1)
  rack(-0.76, -7.88, 24, 2)
  rack(3.64, -7.88, 24, 2)
  // Cash registers facing the aisles. Leave an open path from the side door.
  b.ao(-0.92, -1.15, 9, 2.6, H + 0.025)
  b.box(-0.92, H + 0.51, -1.1, 6.23, 0.94, 0.82, oak)
  for (let k = 0; k < 9; k++)
    b.box(-3.69 + 0.69 * k, H + 0.51, -1.522, 0.686, 0.87, 0.022, k % 2 ? 0xa77b5a : 0xa77a57)
  for (let j = 0; j < 7; j++) b.box(-5.71 + j * 0.45, H + 1.07, -0.195, 0.44, 2.14, 0.19, 0xe5dfd1)
  b.box(-4.365, H + 2.165, -0.195, 3.16, 0.052, 0.23, white)
  b.box(-0.92, H + 0.994, -1.1, 6.38, 0.056, 0.94, 0xd5cebd)
  b.box(-0.92, H + 0.092, -1.1, 6.08, 0.17, 0.79, 0x553f35)
  boxes.push([-0.92, -1.1, 6.3, 0.96])
  b.box(-0.94, H + 1.75, -0.45, 0.74, 3.5, 0.66, wood)
  b.face(-0.94, H + 2.4, -0.792, 0.49, 0.49, clock, PI)
  for (const x of [-2.81, 0.78]) {
    b.box(x, H + 1.052, -1.21, 0.43, 0.06, 0.29, navy)
    b.box(x, H + 1.216, -1.2, 0.081, 0.36, 0.07, darkGrey)
    b.box(x, H + 1.365, -1.21, 0.55, 0.39, 0.081, navy)
    b.box(x, H + 1.365, -1.258, 0.497, 0.341, 0.01, 0xb6d3e2)
    b.box(x, H + 1.365, -1.266, 0.397, 0.217, 0.005, 0xe2e8ee)
    b.box(x + 0.54, H + 1.115, -1.26, 0.22, 0.184, 0.205, darkGrey)
    b.post(x - 0.58, H + 1.115, -1.31, 0.14, 0.2, white)
    b.add('ball', x - 0.58, H + 1.21, -1.31, 0.113, 0.11, 0.116, 0xb54335)
  }
  for (let j = 0; j < 42; j++)
    b.add(
      'ball',
      -6.69 + r() * 0.45,
      H + 2.26 + r() * 0.27,
      -6.3 + r() * 1.63,
      0.24,
      0.23,
      0.32,
      j % 2 ? 0x56713a : 0x7f9445,
    )
}
const darkGrey = 0x403e41
function garden(b, boxes) {
  // Low hedges and freestanding block letters face the basketball court.
  const r = seeded(303)
  const hedge = (x, z, len, color, size) => {
    for (let i = 0; i < len * 3; i++)
      b.add('soft', x + i / 3, size * 0.49, z + r() * 0.48, 0.8, size * (1 + r() * 0.36), 0.9, color, 0, r())
  }
  b.box(3, 0.057, 15, 13.6, 0.14, 9.4, 0x668640)
  boxes.push([3, 15, 13.6, 9.4])
  hedge(-3.55, 19.05, 13.3, 0x679043, 0.39)
  hedge(-3.55, 17.35, 13, 0x9b3838, 0.72)
  hedge(-3.6, 10.5, 13, 0x779541, 0.58)
  for (let j = 0; j < 3; j++) {
    const x = [-2.32, 2.99, 8.32][j],
      z = [15, 12, 14.1][j],
      h = [7.7, 5.35, 6.4][j]
    b.post(x, h * 0.29, z, 0.17, h * 0.58, 0x695442)
    for (const side of [-1, 1])
      b.box(x + side * 0.48, 1.34, z, 0.09, 2.93, 0.085, 0x493e33, 0, 0, 0.35 * side)
    for (let i = 0; i < 56; i++) {
      const a = r() * 2 * PI,
        q = Math.sqrt(r()) * 1.77
      b.add(
        'soft',
        x + Math.cos(a) * q,
        h * 0.52 + (1 - q / 2) * h * 0.34 + r() * 0.98,
        z + Math.sin(a) * q,
        1.44,
        1.37,
        1.49,
        (j === 2 ? [0x963735, 0xa93b40, 0x813136] : [0x487039, 0x708f3f, 0x548543])[i % 3],
        a,
        r(),
      )
    }
  }
  for (const [x, z] of [[-11.59, 4.3]]) {
    b.post(x, 2.09, z, 0.11, 4.2, 0x564939)
    for (let k = 0; k < 28; k++)
      b.add(
        'soft',
        x + 0.91 * Math.sin(k * 2.4),
        4.66 + 0.93 * Math.cos(k * 3.7),
        z + 0.97 * Math.cos(k * 2.4),
        1.52,
        1.55,
        1.37,
        [0x587638, 0x608748, 0x7c9a45][k % 3],
        k,
        0.5,
      )
    boxes.push([x, z, 0.15, 0.15])
  }
  for (let i = 0; i < 16; i++)
    b.add('soft', -12 + i * 0.049, 0.5, -1.5 + i * 0.46, 0.71, 0.93, 0.93, 0x568348, i)
  const glyphs = {
    H: [
      [0, 0, 0, 1],
      [1, 0, 1, 1],
      [0, 0.5, 1, 0.5],
    ],
    A: [
      [0, 0, 0.5, 1],
      [0.5, 1, 1, 0],
      [0.22, 0.37, 0.78, 0.37],
    ],
    N: [
      [0, 0, 0, 1],
      [0, 1, 1, 0],
      [1, 0, 1, 1],
    ],
    M: [
      [0, 0, 0, 1],
      [0, 1, 0.5, 0.33],
      [0.5, 0.33, 1, 1],
      [1, 1, 1, 0],
    ],
    I: [[0.5, 0, 0.5, 1]],
  }
  let cursor = 0.1
  for (const char of 'HANMIN') {
    if (char === 'I') cursor -= 0.29
    for (const [x, y, X, Y] of glyphs[char]) {
      b.box(
        cursor + (x + X) * 0.41,
        0.52 + (y + Y) * 0.55,
        18.41,
        Math.hypot(0.82 * (X - x), 1.1 * (Y - y)) + 0.102,
        0.219,
        0.235,
        white,
        0,
        0,
        Math.atan2(1.1 * (Y - y), 0.82 * (X - x)),
      )
    }
    cursor += char === 'I' ? 0.72 : 1.091
  }
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 32; i++) {
      const angle = (i - 16) * 0.033,
        d = 21.6 + j * 0.82
      b.box(
        3 + d * Math.sin(angle),
        0.018 + j * 0.002,
        d * Math.cos(angle),
        d * 0.034,
        0.014,
        0.32,
        0x807c78,
        angle,
      )
    }
}
export function snackShop(scene, outdoor) {
  const b = new Batch(scene),
    boxes = []
  b.root.position.set(186, 0, -29)
  b.root.rotation.y = shopAngle
  sideApproach(b, boxes)
  shell(b, boxes)
  merchandise(b, boxes)
  garden(b, boxes)
  for (const [u, v, w, d, a = 0] of boxes) outdoor.push([...shopPoint(u, v), w, d, shopAngle + a])
  b.flush(15)
}
