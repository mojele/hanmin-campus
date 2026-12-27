import * as T from 'three'
import { frame, label, PI, texture, material } from './kit.js'
import { guard } from './maru.js'
import { plaza, dormDoors, inPlaza } from './approach.js'
import { seeded } from './site.js'
import { glass, lit, tile } from './finishes.js'

const timber = [0xa46942, 0xab7650, 0xb5794b, 0x9b623e],
  metal = 0x51585a,
  trim = 0xdddacf
export function terrace(b, boxes) {
  const z = -22.55
  // Side exit on the dining room plan, with a clear path to the street.
  b.box(145, 3.31, z, 0.4, 1.78, 2.21, trim)
  b.box(146.09, 2.69, z, 2, 0.15, 3.24, metal)
  for (const s of [-1, 1]) {
    b.box(145, 1.23, z + s * 1.07, 0.24, 2.46, 0.078, metal)
    b.box(145.58, 1.17, z + s * 1.04, 1.12, 2.34, 0.054, glass)
    for (let y of [0.075, 2.32]) b.box(145.58, y, z + s * 1.04, 1.15, 0.068, 0.065, metal)
    b.box(146.13, 1.17, z + s * 1.04, 0.046, 2.34, 0.065, metal)
    b.box(145.96, 1.11, z + s * 0.98, 0.052, 0.51, 0.053, trim)
    boxes.push([145.58, z + s * 1.04, 1.12, 0.06])
  }
  b.face(144.76, 2.74, z, 1.42, 0.35, label('나가는 곳', '#2a735d'), -PI / 2)
  b.box(148.46, 0.001, -12.4, 5.1, 0.065, 23.4, 0x543c30)
  b.box(145.45, 0.001, -20.5, 0.92, 0.065, 7.2, 0x543c30)
  const random = seeded(814)
  for (let i = 0; i < 156; i++) {
    const w = i < 108 ? 5.1 : 6
    const joint = 1.4 + random() * 2.5
    for (const [p, q] of [
      [0, joint],
      [joint, w],
    ])
      b.box(
        151 - (p + q) / 2,
        0.05,
        -0.775 - i * 0.15,
        q - p - 0.006,
        0.034,
        0.143,
        timber[Math.floor(random() * 4)],
      )
  }
  for (const [x, a, X, c] of [
    [146.1, -0.74, 151, -0.74],
    [151, -0.74, 151, -9.6],
    [151, -12.3, 151, -20.4],
    [145.23, -24.05, 151, -24.05],
  ])
    guard(b, boxes, [x, 0.067, a], [X, 0.067, c])
  for (const z of [-3, -7, -14.4, -18.45]) {
    const x = 149.26
    for (let i = -2; i <= 2; i++) b.box(x + i * 0.166, 0.82, z, 0.157, 0.063, 2, timber[(i + 2) % 4])
    for (const s of [-1, 1]) {
      for (let k of [-1, 1]) {
        b.box(x + s * 0.743 + k * 0.08, 0.504, z, 0.151, 0.054, 2, timber[0])
        b.box(x + s * 0.4, 0.435, z + k * 0.66, 0.09, 0.85, 0.128, 0x704632, 0, 0, s * 0.49)
      }
      b.box(x, 0.435, z + s * 0.66, 1.71, 0.088, 0.124, 0x794833)
    }
    b.ao(x, z, 3.9, 3.5, 0.073)
    boxes.push([x, z, 1.78, 2])
  }
}

function swing(b, boxes, x, z) {
  const y = 5.1
  for (const s of [-1, 1]) {
    for (const k of [-1, 1])
      b.box(x + s * 1.25, y + 1.07, z + k * 0.414, 0.134, 2.28, 0.132, 0x795036, 0, -k * 0.365)
    for (const k of [-1, 1])
      b.box(x + s * 0.95, y + 1.29, z + k * 0.147, 0.022, 1.59, 0.022, metal, 0, -k * 0.176)
    b.box(x + s * 0.965, y + 0.47, z, 0.086, 0.09, 0.68, metal)
    b.box(x + s * 0.965, y + 0.73, z - 0.25, 0.085, 0.7, 0.071, metal, 0, -0.14)
    b.box(x + s * 0.965, y + 0.73, z, 0.105, 0.06, 0.62, timber[0])
    b.box(x + s * 0.965, y + 0.57, z + 0.24, 0.05, 0.28, 0.055, metal)
  }
  for (let i = 0; i < 5; i++) {
    b.box(x, y + 0.53, z - 0.23 + i * 0.112, 1.98, 0.048, 0.098, timber[i % 4])
    b.box(x, y + 0.612 + i * 0.103, z - 0.21 - i * 0.015, 1.98, 0.091, 0.055, timber[i % 4], 0, -0.14)
  }
  b.box(x, y + 2.15, z, 2.92, 0.15, 0.16, 0x694330)
  for (let i = -5; i <= 5; i++)
    b.box(
      x,
      y + 2.27 - 0.025 * Math.abs(i),
      z + i * 0.147,
      3,
      0.07,
      0.144,
      timber[Math.abs(i) % 4],
      0,
      Math.sign(i) * 0.162,
    )
  b.ao(x, z, 5, 3.5, y + 0.017)
  boxes.push([x, z, 2.62, 1.55])
}

export function courtyard(b, boxes, windows) {
  const g = new T.ExtrudeGeometry(new T.Shape(plaza.map(([x, z]) => new T.Vector2(x, -z))), {
    depth: 0.36,
    bevelEnabled: false,
  })
  g.rotateX(-PI / 2)
  g.translate(0, 4.74, 0)
  const paving = texture(512, 512, (c) => {
    const r = seeded(27)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = ['#d0cec5', '#c9c8c1', '#ceccc4', '#c2c0ba'][Math.floor(r() * 4)]
        c.fillRect(j * 128, i * 64, 128, 64)
        c.strokeStyle = '#aaa8a1'
        c.strokeRect(j * 128, i * 64, 128, 64)
      }
  })
  paving.wrapS = paving.wrapT = T.RepeatWrapping
  paving.repeat.set(0.32, 0.32)
  const base = new T.Mesh(g, [material(paving), new T.MeshLambertMaterial({ color: 0xc4bfb3 })])
  base.castShadow = base.receiveShadow = true
  b.root.add(base)
  const deckStart = boxes.length
  for (const i of [1, 3, 5, 8]) {
    const [x, z] = plaza[i],
      [X, Z] = plaza[(i + 1) % plaza.length]
    guard(b, boxes, [x, 5.1, z], [X, 5.1, Z])
  }
  for (const box of boxes.slice(deckStart)) box.minY = 4
  for (const [i, { name, x, z, a, y }] of dormDoors.entries()) {
    if (i === 2) continue
    const m = frame(b, x, z, a)
    m.box(0, 1.54 + y, 0.31, 5.26, 3.08, 0.49, 0xd4c7b5)
    m.face(0, y + 1.3, 0.575, 4.6, 2.6, windows)
    for (let j = -2; j <= 2; j++) m.box(j * 1.14, y + 1.3, 0.616, 0.074, 2.6, 0.11, metal)
    for (let h of [0.06, 2.28, 2.67]) m.box(0, h + y, 0.616, 4.65, 0.065, 0.11, metal)
    for (let s of [-1, 1]) m.box(s * 0.172, y + 1.08, 0.72, 0.047, 0.61, 0.058, trim)
    m.box(0, y + 2.98, 1.03, 5.62, 0.39, 2.24, trim)
    m.face(0, y + 2.98, 2.16, 1.62, 0.34, label(name, null, '#443930', 4))
    boxes.push(Object.assign([...m.xy(0, 0.31), 5.26, 0.61, a], { minY: y - 0.3, maxY: y + 3 }))
  }
  // Planting is confined to the stair side.
  const treeStart = boxes.length
  for (const x of [197, 201]) swing(b, boxes, x, -55)
  for (const [x, z] of [
    [194, -54],
    [199, -57],
    [204, -55.8],
  ]) {
    b.post(x, 5.36, z, 1.79, 0.52, 0xb7aa97)
    b.post(x, 5.64, z, 1.55, 0.068, 0x654b35)
    b.post(x, 7.04, z, 0.187, 3.03, 0x584234)
    for (let i = 0; i < 8; i++)
      b.add(
        'soft',
        x + 0.86 * Math.sin(i * 2.4),
        8.71 + 0.52 * Math.cos(i * 2.9),
        z + 0.84 * Math.cos(i * 2.4),
        2.45,
        2.4,
        2.6,
        [0x6f893b, 0x869d43, 0x4c773e][i % 3],
        i,
        0.35,
      )
    b.ao(x, z, 6, 6, 5.116)
    boxes.push([x, z, 1.68, 1.68])
  }
  for (const box of boxes.slice(treeStart)) box.minY = 4
  b.flat(211, -0.012, -47, 55, 42, tile)
  for (const [x, z] of [
    [196, -49],
    [199, -58],
    [207, -41],
    [207, -59],
    [217, -31],
    [216, -50],
    [226, -47],
    [226, -58],
    [234, -52],
  ]) {
    b.box(x, 2.38, z, 0.69, 4.76, 0.69, 0xdedacf)
    b.box(x, 0.32, z, 0.73, 0.64, 0.73, 0x858382)
    b.box(x, 4.55, z, 1.1, 0.4, 1.1, trim)
    b.ao(x, z, 3.5, 3.5, 0.012)
    boxes.push(Object.assign([x, z, 0.72, 0.72], { maxY: 4.5 }))
  }
  for (let x = 194; x < 237; x += 6)
    for (let z = -61; z < -29; z += 6) {
      if (!inPlaza(x, z) || !inPlaza(x - 1, z + 1)) continue
      b.box(x, 4.66, z, 1.36, 0.15, 0.34, metal)
      b.box(x, 4.57, z, 1.29, 0.03, 0.29, lit)
    }
  for (const [x, z, a] of [
    [211, -33, -0.45],
    [192, -46, -0.93],
  ]) {
    const m = frame(b, x, z, a)
    m.face(0, 3.65, 0, 4.1, 0.52, label('← 아름재 1층     마루재 1층 →', '#294960', '#ffffff', 8))
    m.box(0, 3.65, -0.04, 4.12, 0.54, 0.06, metal)
    for (const u of [-1.52, 1.52]) m.box(u, 4.33, 0, 0.035, 0.86, 0.035, metal)
  }
}
