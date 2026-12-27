import * as T from 'three'
import { frame, label, material, texture, PI } from './kit.js'
import { landing as h, run, steps, onDrive, driveLength, driveWidth, driveLevel } from './approach.js'
const steel = 0xaeb5b9,
  chalk = 0xeeeae1,
  dark = 0x3a4851

// Sloped beam specified by its two endpoints, also used for the top rails.
function beam(b, [x, y, z], [X, Y, Z], width, height, color) {
  const d = Math.hypot(X - x, Z - z)
  b.box(
    (x + X) / 2,
    (y + Y) / 2,
    (z + Z) / 2,
    Math.hypot(d, Y - y) + 0.018,
    height,
    width,
    color,
    Math.atan2(z - Z, X - x),
    0,
    Math.atan2(Y - y, d),
  )
}
export function guard(b, boxes, p, q, wall = false) {
  const [x, y, z] = p,
    [X, Y, Z] = q
  const d = Math.hypot(X - x, Z - z),
    count = Math.ceil(d / 0.2)
  boxes.push([(x + X) / 2, (z + Z) / 2, d, wall ? 0.17 : 0.055, Math.atan2(z - Z, X - x)])
  const lift = (dy) => [
    [x, y + dy, z],
    [X, Y + dy, Z],
  ]
  if (wall) {
    beam(b, ...lift(0.315), 0.17, 0.68, chalk)
    beam(b, ...lift(0.657), 0.215, 0.045, steel)
  }
  beam(b, ...lift(1.05), 0.065, 0.059, steel)
  if (!wall) beam(b, ...lift(0.16), 0.032, 0.033, steel)
  for (let j = 0; j < count; j++) {
    const t = j / count
    b.post(
      x + (X - x) * t,
      y + (Y - y) * t + (wall ? 0.85 : 0.54),
      z + (Z - z) * t,
      j % 6 ? 0.022 : 0.045,
      wall ? 0.41 : 1.04,
      steel,
    )
  }
  b.post(X, Y + (wall ? 0.85 : 0.54), Z, 0.044, wall ? 0.41 : 1.04, steel)
}
function driveway(b, boxes) {
  const n = Math.ceil(driveLength / 0.48),
    verts = [],
    uv = []
  const sample = (i, u, dy = 0) => {
    const s = (i / n) * driveLength,
      [x, z] = onDrive(s, u)
    return [x, driveLevel(s) + dy, z]
  }
  const half = driveWidth / 2
  for (let i = 0; i < n; i++) {
    for (const side of [-1, 1]) {
      const u = side * half,
        a = sample(i, u),
        c = sample(i + 1, u)
      if (side === -1 && a[2] < -34.4 && a[2] > -42.4) continue
      if (i % 4 === 0) {
        const end = sample(Math.min(i + 4, n), u)
        if (side === 1 || end[2] > -34.4 || a[2] < -42.4) guard(b, boxes, a, end, true)
      }
      const edge = u - side * 0.19
      beam(b, sample(i, edge, 0.08), sample(i + 1, edge, 0.08), 0.27, 0.19, i % 2 ? 0x353534 : 0xeeb752)
      const [x, y, z] = a,
        [X, Y, Z] = c
      b.line(x, z, X, Z, (y - 0.09) / 2, 0.17, y + 0.11, 0xd4d0c6)
    }
    for (const [j, u] of [
      [0, -1],
      [0, 1],
      [1, 1],
      [0, -1],
      [1, 1],
      [1, -1],
    ]) {
      verts.push(...sample(i + j, u * half, 0.014))
      uv.push(u * 0.62, (i + j) * 0.13)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  const road = texture(512, 512, (c) => {
    c.fillStyle = '#777676'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 68000; i++) {
      c.fillStyle = i % 2 ? '#ece6dc39' : '#22242e38'
      c.fillRect((i * 31.37) % 512, (i * i * 0.013) % 512, 1.7, 1.5)
    }
  })
  road.wrapS = road.wrapT = T.RepeatWrapping
  const mesh = new T.Mesh(g, material(road, { side: T.DoubleSide }))
  mesh.castShadow = mesh.receiveShadow = true
  b.root.add(mesh)
  const [x, z] = onDrive(driveLength + 5)
  b.box(x, 2.55, z + 2.5, driveWidth, 5.1, 5, 0xaba9a3)
  for (const k of [-half, half]) guard(b, boxes, [x + k, 5.1, z], [x + k, 5.1, z + 5], true)
  guard(b, boxes, [x - half, driveLevel(driveLength), z], [x + half, driveLevel(driveLength), z])
  b.box(x, 2.5, z, driveWidth, 5.18, 0.18, 0xd0cec8)
}
function stairway(b, boxes) {
  const a = 197 + run
  b.box((a + 205.2) / 2, h / 2, -4.75, 205.2 - a, h, 7.5, 0xc3c1b9)
  for (let i = 1; i <= steps; i++) {
    const x = 197 + (run * i) / steps,
      y = (h * i) / steps
    b.box(x - 0.16, y / 2, -4.75, 0.32, y, 7.5, 0xa7a7a4)
    b.box(x - 0.175, y - 0.026, -4.75, 0.35, 0.052, 7.51, 0xceccc6)
    b.box(x - 0.27, y + 0.001, -4.75, 0.03, 0.004, 7.44, 0x737573)
  }
  for (const z of [-8.5, -1]) guard(b, boxes, [197, 0.06, z], [a, h, z])
  for (let i = 0; i < 4; i++) b.box(193.9 + i * 0.84, 0.019, -3, 0.29, 0.018, 7.4, 0x696b6b)
  guard(b, boxes, [a, h, -8.5], [205, h, -8.5])
  guard(b, boxes, [a + 3, h, -1], [205, h, -1])
  for (const x of [a, a + 3]) {
    guard(b, boxes, [x, h, -1], [x, 0, 19])
    for (let i = 0; i < 40; i++) {
      const y = h * (1 - i / 40)
      b.box(x, y / 2 - 0.025, -0.75 + i * 0.5, 0.13, y, 0.508, chalk)
    }
  }
  beam(b, [a + 1.5, h - 0.073, -1], [a + 1.5, -0.073, 19], 3, 0.145, 0xc6c5c1)
  for (let i = 0; i < 10; i++)
    b.box(a + 1.5, h * (1 - i / 10) + 0.002, -1 + i * 2, 2.94, 0.008, 0.018, 0x898988)
  b.box(195, 0.028, -4.75, 4, 0.018, 0.35, 0xd6ab54)
  b.box(196.45, 0.029, -4.75, 0.58, 0.021, 5, 0xd6ab54)
  for (let i = 0; i < 6; i++) b.box(201.2 + i * 0.55, h + 0.007, -4.75, 0.55, 0.014, 0.32, 0xd9af59)
}
const brick = material(
  texture(512, 512, (c) => {
    c.fillStyle = '#d4c6b9'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 48; i++)
      for (let j = -1; j < 16; j++) {
        c.fillStyle = ['#ad8977', '#b79680', '#bd9684', '#c29d89', '#b5907b'][
          (i * 17 + j * j + Math.floor((i * j) / 3) + 500) % 5
        ]
        c.fillRect(j * 32 + (i % 2) * 16, (i * 512) / 48, 30.6, 9.4)
      }
  }),
)
function elevation(b, boxes, windows) {
  // Marujae facing the stair. Rounded transition between the two wings.
  const radius = 14,
    angle = 0.84,
    corner = (t) => [219 - radius * Math.cos(t), -8 - radius * Math.sin(t)]
  const segment = (x, z, yaw, w, door = false, curve = false) => {
    const m = frame(b, x, z, yaw)
    const depth = curve ? 14 : 16
    const [cx, cz] = m.xy(0, -depth / 2)
    boxes.push([cx, cz, w, depth, yaw])
    m.box(0, 12.08, -depth / 2 - 0.18, w + 0.025, 24.26, depth, 0xc1bfb8)
    m.box(0, h / 2, 0, w + 0.015, h, 0.42, 0xb8a18e)
    for (let f = 0; f < 7; f++) {
      const y = h + 3.22 * f
      if (!f && door) {
        m.box(0, y + 1.49, 0.03, w, 2.98, 0.27, dark)
        m.face(0, y + 1.42, 0.2, w - 0.16, 2.8, windows)
        for (const u of [-1.85, 0, 1.85]) {
          m.box(u, y + 1.2, 0.24, 0.075, 2.4, 0.08, steel)
          m.box(u + 0.14, y + 1.08, 0.33, 0.034, 0.56, 0.05, chalk)
        }
        m.box(0, y + 2.42, 0.24, w, 0.06, 0.08, steel)
        m.box(0, y + 2.96, 0.85, w + 0.1, 0.24, 2.14, chalk)
        for (const u of [-3.05, 2.7]) {
          const [px, pz] = m.xy(u, 1.88)
          b.post(px, y + 1.42, pz, 0.61, 2.84, chalk)
          boxes.push([px, pz, 0.59, 0.59])
        }
        continue
      }
      dormStorey(m, w, f, y)
    }
    m.box(0, 24.31, -depth / 2, w + 0.06, 0.22, depth + 0.5, 0x636e77)
    m.box(0, 24.29, 0.15, w + 0.05, 0.25, 0.77, 0x84888b)
    if (door) m.face(0, h + 3.88, 0.19, 3.24, 0.76, label('마 루 재', null, '#503c30', 4))
  }
  segment(205, -4.75, -PI / 2, 7.5, true)
  segment(205, 18.25, -PI / 2, 38.5)
  for (let j = 0; j < 4; j++) {
    const t = ((j + 0.5) * angle) / 4
    segment(...corner(t), -PI / 2 - t, 2 * radius * Math.tan(angle / 8), false, true)
  }
  const [x, z] = corner(angle)
  segment(x + 24 * Math.sin(angle), z - 24 * Math.cos(angle), -PI / 2 - angle, 48)
}
export function maru(b, boxes, windows) {
  elevation(b, boxes, windows)
  stairway(b, boxes)
  driveway(b, boxes)
  // Maples along the lower brick storeys, outside the railings.
  for (let i = 0; i < 5; i++) {
    const z = 1.3 + i * 4.1
    b.post(204.21, 1.17, z, 0.12, 2.52, 0x534535)
    boxes.push([204.21, z, 0.2, 0.2])
    for (let k = 0; k < 12; k++)
      b.add(
        'soft',
        204.21 + 0.55 * Math.sin(k * 2.4),
        2.5 + 0.49 * Math.cos(k * 3.7),
        z + 0.86 * Math.cos(k * 2.4),
        1.36,
        1.38,
        1.35,
        [0x7c2827, 0xa63e36, 0xad4d3b][k % 3],
        k,
        0.5,
      )
  }
}
// Shared brick courses, upper bands and three-part windows facing the plaza.
export function dormStorey(m, w, f, y) {
  m.box(0, y + 1.61, -0.09, w + 0.03, 3.22, 0.32, f < 2 ? 0xb89683 : 0xb9b8b6)
  if (f < 2) {
    const n = Math.max(1, Math.round(w / 3.7))
    for (let j = 0; j < n; j++)
      m.face(((j + 0.5) * w) / n - w / 2, y + 1.61, 0.08, w / n + 0.005, 3.22, brick)
  } else {
    m.box(0, y + 1.68, 0.093, w + 0.02, 1.44, 0.065, 0xe4ded3)
    m.box(0, y + 0.94, 0.12, w, 0.046, 0.11, 0x8b8885)
  }
  const n = Math.max(1, Math.round(w / 4.45))
  for (let j = 0; j < n; j++) {
    const u = ((j + 0.5) * w) / n - w / 2,
      span = Math.min((w / n) * 0.58, 2.28)
    m.box(u, y + 1.68, 0.144, span, 1.32, 0.065, 0xb3b8b6)
    m.box(u, y + 1.68, 0.187, span - 0.09, 1.22, 0.036, [0x79949f, 0x456276, 0x5e7d88][(j + f) % 3])
    m.box(u, y + 1.69, 0.213, span * 0.44, 1.19, 0.018, [0x5c7889, 0x7c9aa2, 0x466273][(j * 2 + f) % 3])
    for (const k of [-1, 1]) m.box(u + k * span * 0.23, y + 1.68, 0.22, 0.036, 1.23, 0.04, steel)
    m.box(u, y + 1.03, 0.19, span + 0.04, 0.047, 0.16, chalk)
  }
}
