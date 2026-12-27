import { courtyard, terrace } from './terraces.js'
import { snackShop } from './shop.js'
import { maru, dormStorey } from './maru.js'
import * as T from 'three'
import { Batch, PI, rand, texture, material, frame, label } from './kit.js'
import { blocks, levels, residences } from './site.js'
import { footprints, rectOf, outline } from './structure.js'
import { panels, openings } from './stairs.js'
const ivory = 0xc6c9ca,
  stone = 0xadaeae,
  slate = 0x455465,
  brick = 0xbc9373
function glass(turquoise = false) {
  const t = texture(1024, 512, (c, w, h) => {
    c.fillStyle = '#344352'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 8; i++) {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, turquoise ? '#96d7db' : '#9bc2d7')
      g.addColorStop(0.54, turquoise ? '#30808a' : '#4c7387')
      g.addColorStop(1, turquoise ? '#236074' : '#243b51')
      c.fillStyle = g
      c.fillRect(i * 128 + 5, 9, 119, 492)
      c.fillStyle = '#fffdf430'
      c.fillRect(i * 128 + 6, 10, 116, 35 + rand() * 180)
      c.fillStyle = '#e3e7dc'
      c.fillRect(i * 128, 0, 5, 512)
    }
    c.fillStyle = '#d2d6ce'
    c.fillRect(0, 142, w, 10)
    c.fillRect(0, 440, w, 7)
    c.fillStyle = '#101b3350'
    c.fillRect(0, 0, w, 25)
  })
  const m = material(t, { emissiveMap: t, emissive: 0x575e68 })
  return m
}
const windows = glass(),
  panes = glass(true)
export function lightWindows(time) {
  for (const mat of [windows, panes]) {
    mat.emissive.set(time === 3 ? 0xffbf67 : time === 2 ? 0xc4885a : 0x575e68)
    mat.emissiveIntensity = time === 3 ? 2.6 : 1
  }
}
const tiles = material(
  texture(512, 512, (c) => {
    c.fillStyle = '#263645'
    c.fillRect(0, 0, 512, 512)
    for (let y = 0; y < 512; y += 64)
      for (let x = 0; x < 512; x += 32) {
        c.fillStyle = rand() < 0.45 ? '#3a5168' : '#364a61'
        c.fillRect(x + 1, y + 1, 30, 62)
        c.fillStyle = '#6f8593'
        c.fillRect(x, y, 32, 1)
      }
  }),
)
function facade(b, x, z, len, angle, base, h, mat, open = false, full = false) {
  const wall = frame(b, x, z, angle),
    n = open ? 1 : Math.max(1, Math.round(len / 8.25))
  const box = (...args) => wall.box(...args)
  const span = len / n
  box(0, base + h - 0.26, 0, len, 0.52, 0.36, mat)
  if (!open) box(0, base + 0.46, 0, len, 0.92, 0.36, mat)
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * span - len / 2
    const w = span * (full ? 0.97 : 0.8)
    if (!open) {
      wall.face(u, base + (h + 0.4) * 0.5, 0.04, w, h - 1.38, full ? panes : windows)
      for (let j = -3; j <= 3; j++)
        box(u + (j * w) / 8, base + (h + 0.4) / 2, -0.075, 0.045, h - 1.4, 0.082, 0xa5b2ad)
      box(u, base + h - 1.08, -0.08, w, 0.055, 0.09, 0xa5b2ad)
      box(u, base + 0.93, 0.13, w + 0.15, 0.14, 0.55, ivory)
      box(u, base + h - 0.55, 0.14, w + 0.18, 0.12, 0.5, stone)
      box(u, base + h / 2 + 0.15, 0.095, 0.081, h - 1.42, 0.195, ivory)
    }
    for (const s of [-1, 1])
      box(u + s * (span + w) * 0.25, base + h / 2, 0, (span - w) * 0.5 + 0.012, h, 0.48, mat)
  }
}
export function architecture(scene, boxes, outdoor) {
  const b = new Batch(scene)
  for (let f = 0; f < 4; f++) {
    for (const [x, z, X, Z] of outline(footprints[f])) {
      const edge = (l, r, open = false) => {
        const len = Math.hypot(r - l, Z - z),
          a = Math.atan2(z - Z, r - l),
          cx = (l + r) / 2,
          cz = (z + Z) / 2
        facade(
          b,
          cx,
          cz,
          len,
          a,
          levels[f],
          levels[f + 1] - levels[f],
          f === 0 ? stone : ivory,
          open,
          l === 93 && f > 0 && f < 3,
        )
        if (!open) boxes[f].push([cx, cz, len, 0.36, a])
      }
      if (!f && x === 145 && X === 145 && z === -16.9) {
        for (const [p, q] of [
          [Z, -23.64],
          [-21.46, z],
        ]) {
          facade(b, x, (p + q) / 2, q - p, PI / 2, 0, levels[1], stone)
          boxes[0].push([x, (p + q) / 2, 0.36, q - p])
        }
      } else if (!f && x === 145.9 && X === 145.9) {
        const d = Math.abs(z - Z)
        b.box(x, 3.88, (z + Z) / 2, 0.38, 0.64, d, stone)
        b.box(x, 0.13, (z + Z) / 2, 0.37, 0.26, d, stone)
        b.face(x, 1.91, (z + Z) / 2, d, 3.3, panes, PI / 2)
        for (let j = 0; j <= 7; j++)
          b.box(x, 1.91, z + ((Z - z) * j) / 7, 0.15, 3.3, j % 7 ? 0.052 : 0.24, ivory)
        for (let y of [0.92, 2.93]) b.box(x, y, (z + Z) / 2, 0.147, 0.056, d, ivory)
        boxes[0].push([x, (z + Z) / 2, 0.36, d])
      } else if (z === 0 && Z === 0 && x < 43) {
        edge(x, 43)
        edge(43, 59, !f)
        edge(59, 93)
        edge(93, Math.min(118, X))
        if (X > 118) edge(118, X)
      } else if (!f && z === Z && (z === -5.74 || z === -2.63)) {
        // The two recessed vestibules are glazed by the interior pass.
        continue
      } else if (!f && x === 43.25 && X === x && z < -21.95 && Z > -19.35) {
        for (const [p, q] of [
          [z, -24.42],
          [-19.35, Z],
        ]) {
          facade(b, x, (p + q) / 2, q - p, -PI / 2, 0, levels[1], stone)
          boxes[0].push([x, (p + q) / 2, 0.36, q - p])
        }
      } else edge(x, X)
    }
  }
  for (let f = 0; f <= 4; f++) {
    const floor = footprints[Math.min(3, f)].map(rectOf)
    const slabs = f === 1 ? [...floor, ...footprints[0].flatMap((r) => panels(rectOf(r), floor))] : floor
    for (const rect of slabs)
      for (const [x, z, w, d] of panels(rect, openings(f)))
        b.box(x, levels[f] - 0.125, z, w, 0.25, d, f === 4 ? 0x9ca7a8 : 0xd9cdb5)
  }
  for (const [i, [x, u, d]] of blocks.entries()) {
    const start = i ? 17 : 0,
      cx = (x + u) / 2,
      cz = -(d + start) / 2
    b.box(cx, 15.38, -d, u - x + 0.35, 0.83, 0.37, ivory)
    for (const a of [x, u]) b.box(a, 15.38, cz, 0.35, 0.83, d - start, ivory)
    if (i) {
      b.box(u - 3.2, 16.36, -d + 4, 5.5, 2.8, 6.4, stone)
      b.box(u - 3.2, 17.85, -d + 4, 5.9, 0.24, 6.8, slate)
      for (let j = 0; j < 5; j++) {
        b.box(x + 2 + j * 1.7, 15.64, -d + 8, 1.3, 1.25, 1.4, 0xc6caca)
        b.box(x + 2 + j * 1.7, 15.66, -d + 8.72, 1, 0.78, 0.06, slate)
      }
    }
    if (i === 0) continue
    const w = u - x - 3
    for (let r = 0; r < Math.floor((d - 2) / 11); r++) {
      const z = -6 - r * 11
      b.box(cx, 17.24, z, w, 0.16, 8.9, tiles, 0, 0.32)
      for (let j = 0; j <= 4; j++) {
        for (let k of [-1, 1])
          b.box(cx - w / 2 + (j * w) / 4, 16.08 - k * 0.61, z + 3.84 * k, 0.14, 2.23 - k * 1.23, 0.14, slate)
      }
      for (const k of [-1, 1]) b.box(cx, 17.1 - k * 1.36, z + 4.15 * k, w, 0.23, 0.16, slate)
    }
  }
  b.box(73, 15.44, 0, 146.6, 0.92, 0.56, ivory)
  for (let y of [4.2, 7.8, 11.4, 15.85]) b.box(73, y, 0.22, 146.6, 0.25, 0.59, 0xc7c9ca)
  for (const x of [0, 10.5, 18.6, 26.7, 35, 43, 59, 67, 75.5, 84, 93, 118, 127.3, 136.6, 146])
    b.box(x, 7.8, 0.29, 0.48, 15.6, 0.66, 0xc4c6c6)
  // Projecting two-storey library and glass entrance
  b.box(105.5, 4, 1, 25.5, 0.46, 2.3, slate)
  b.box(105.5, 11.67, 1, 25.5, 0.39, 2.3, ivory)
  for (let f = 0; f < 2; f++) {
    b.face(105.5, 6 + 3.6 * f, 2, 25, 3.65, panes)
    for (let x of [93, 118]) b.face(x, 6 + 3.6 * f, 1, 2.05, 3.65, panes, x === 93 ? -PI / 2 : PI / 2)
    b.box(105.5, 7.8, 2, 0.01 + 25, 0.14, 0.18, ivory)
  }
  for (let i = 0; i <= 16; i++) b.box(93 + (i * 25) / 16, 7.8, 2.07, 0.085, 7.3, 0.16, ivory)
  libraryBanner(b)
  b.box(51, 4.13, 1.94, 17, 0.52, 4.7, slate)
  b.box(51, 4.35, 2, 17.4, 0.16, 4.8, ivory)
  for (let x of [43.5, 58.5]) {
    b.post(x, 2, 3.65, 0.38, 4, ivory)
    outdoor.push([x, 3.65, 0.4, 0.4])
  }
  b.face(51, 4.12, 4.31, 6, 0.61, label('중 앙 현 관', null, 'white', 9))
  b.box(51, 15.77, 0.44, 17, 1.75, 0.42, ivory)
  b.face(51, 15.86, 0.68, 14, 1.8, label('한 민 고 등 학 교', null, '#173758', 7))
  for (let x of [21, 36, 76, 86, 125]) {
    b.box(x, 15.88, -8, 4, 1.75, 3.6, 0xb3b7b3)
    for (let j = 0; j < 8; j++) b.box(x, 15.36 + j * 0.16, -6.16, 3.5, 0.067, 0.08, slate)
  }
  courtyard(b, outdoor, windows)
  terrace(b, outdoor)
  maru(b, outdoor, windows)
  snackShop(scene, outdoor)
  for (const [i, [x, z, X, Z]] of residences.entries()) {
    if (i === 2 || i === 3) continue
    const a = Math.atan2(z - Z, X - x),
      w = Math.hypot(X - x, Z - z) + 5,
      cx = (x + X) / 2,
      cz = (z + Z) / 2,
      d = i === 4 ? 20 : 16
    const dorm = frame(b, cx, cz, a),
      floors = i === 4 ? 5 : 7,
      h = 3.22 * floors
    outdoor.push([cx, cz, w, d, a])
    dorm.box(0, h * 0.5, 0, w - 0.22, h, d - 0.22, 0xded3bb)
    for (let f = 0; f < floors; f++) {
      const y = 3.22 * f
      for (let s of [1, -1]) {
        const [u, v] = dorm.xy(0, (s * d) / 2)
        if (i < 2 && s > 0) dormStorey(frame(b, u, v, a), w, f, y)
        else {
          facade(b, u, v, w, a + (s < 0 ? PI : 0), y, 3.22, f < 2 ? brick : ivory)
          dorm.box(0, y + 0.16, (s * d) / 2, w, 0.32, 0.67, f < 2 ? brick : stone)
        }
        const [r, t] = dorm.xy((s * w) / 2, 0)
        if (i === 0 && s < 0) dormStorey(frame(b, r, t, a - PI / 2), d, f, y)
        else facade(b, r, t, d, a + (s * PI) / 2, y, 3.22, f < 2 ? brick : ivory)
      }
    }
    for (let s of [-1, 1])
      dorm.box(0, h + 1.38, s * (d / 4 + 0.2), w + 1, 0.35, d * 0.55 + 0.3, slate, 0, s * 0.32)
    dorm.box(0, h + 2.77, 0, w + 1, 0.29, 0.38, 0x364454)
    for (let s of [1, -1]) dorm.box(s * (w / 2 - 1), h, 0.1, 1.3, 3.35, d * 0.6, stone)
  }
  gym(b, outdoor)
  b.flush()
}
function gym(b, boxes) {
  boxes.push([166, 52, 27, 40])
  b.box(166, 6, 52, 27, 12, 40, brick)
  for (let s of [-1, 1]) {
    b.box(166, 12.25, 52 + s * 20, 27, 0.65, 0.6, ivory)
    for (let i = -1; i <= 1; i++)
      b.face(166 + i * 8, 11.3, 52 + s * 20.03, 7.5, 1.22, windows, s === 1 ? 0 : PI)
    for (let x of [156, 176]) b.box(x, 5.4, 52 + s * 20, 0.86, 10.8, 0.66, 0x94553e)
    b.box(166 + s * 13.53, 10, 52, 0.65, 1.75, 40, ivory)
    for (let i = 0; i < 8; i++) b.face(166 + s * 13.87, 10, 34.5 + i * 5, 4.7, 1.42, windows, (s * PI) / 2)
  }
  for (let i = -13; i <= 13; i++) {
    const y = 15.2 - i * i * 0.015
    b.box(166 + i, (y + 12) * 0.5, 52, 1, y - 12, 40, 0xb6c5ce)
    b.box(166 + i, y, 52, 1.06, 0.17, 41, i % 3 ? 0xc2d1d6 : 0xaebec9, 0, 0, -i * 0.03)
    b.box(166 + i - 0.49, y + 0.1, 52, 0.06, 0.09, 41, 0x92a4ab)
  }
  b.face(166, 8.56, 72.06, 15, 2.12, label('한민고등학교', null, '#faf6e7', 6))
  const crest = material(
    texture(256, 300, (c) => {
      c.beginPath()
      c.moveTo(10, 12)
      c.lineTo(246, 12)
      c.lineTo(236, 185)
      c.quadraticCurveTo(214, 251, 128, 288)
      c.quadraticCurveTo(42, 251, 20, 185)
      c.closePath()
      c.fillStyle = '#173655'
      c.fill()
      c.strokeStyle = '#f9e4af'
      c.lineWidth = 10
      c.stroke()
      c.textAlign = 'center'
      c.font = 'bold 41px Arial'
      c.fillStyle = '#fffffa'
      c.fillText('HANMIN', 128, 76)
      c.font = 'bold 167px Georgia'
      c.fillText('H', 128, 217)
    }),
    { alphaTest: 0.4 },
  )
  b.face(166, 5.37, 72.08, 3.4, 4, crest)
  b.box(152, 3.25, 52, 3.5, 0.23, 9, slate)
  b.face(152.47, 1.64, 52, 7, 3.19, panes, -PI / 2)
}

// Removable outer banner seen across the library glazing in the 2027 promo.
function libraryBanner(b) {
  const map = texture(1536, 484, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, 0, h)
    bg.addColorStop(0, '#deedfc')
    bg.addColorStop(0.68, '#fcfcf5')
    bg.addColorStop(1, '#e9f2e4')
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#337c73'
    for (let i = 0; i < 2; i++) {
      c.save()
      c.translate(1344 + i * 151, 208 + i * 201)
      c.scale(i ? 0.78 : 1, i ? 0.78 : 1)
      c.rotate(i * 0.5)
      for (let j = 0; j < 5; j++) {
        c.rotate((PI * 2) / 5)
        c.fillStyle = '#6eae72'
        c.beginPath()
        c.ellipse(126, 64, 86, 25, 0.34, 0, 2 * PI)
        c.fill()
        const color = c.createRadialGradient(0, 0, 10, 0, 0, 172)
        color.addColorStop(0, '#ae205a')
        color.addColorStop(0.48, '#ee5699')
        color.addColorStop(1, '#f6afd0')
        c.fillStyle = color
        c.beginPath()
        c.ellipse(96, 0, 91, 66, 0, 0, 2 * PI)
        c.fill()
      }
      c.fillStyle = '#fada72'
      c.beginPath()
      c.ellipse(1, -14, 19, 38, -0.57, 0, 2 * PI)
      c.fill()
      c.restore()
    }
    c.fillStyle = '#6e9d74'
    c.fillRect(0, 410, 524, 74)
    c.fillStyle = '#518cc1'
    c.beginPath()
    c.moveTo(0, 480)
    c.lineTo(272, 410)
    c.lineTo(369, 410)
    c.lineTo(252, 484)
    c.fill()
    for (let i = 0; i < 10; i++) {
      const s = Math.pow(0.825, i),
        u = 390 * (1 - s)
      c.fillStyle = i % 2 ? '#9eafbb' : '#8295a6'
      c.fillRect(u, 421 - 356 * s, 72 * s, 354 * s)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = '#d3e1e6'
        c.fillRect(u, 432 - (335 - j * 83) * s, 54 * s, 52 * s)
        c.fillStyle = '#608296'
        c.fillRect(u, 435 - (335 - j * 83) * s, 47 * s, 32 * s)
      }
    }
    c.fillStyle = '#1d334a'
    c.textAlign = 'center'
    c.font = 'bold 101px "Malgun Gothic",sans-serif'
    c.fillText('나의 사랑', 644, 152)
    c.font = '900 153px "Malgun Gothic",sans-serif'
    c.fillText('오직 한민', 795, 343)
  })
  b.face(105.5, 7.81, 2.201, 25, 7.33, material(map))
}
