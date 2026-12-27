import * as T from 'three'
import { Batch, PI, texture, material, label, frame } from './kit.js'
import { lit, tile, parquet, acoustic } from './finishes.js'
import { seeded } from './site.js'

const ivory = 0xf3efe6,
  steel = 0x99a4ad,
  white = 0xf9f7f1,
  ash = 0x626967
const wood = 0xc38d57
const day = new T.MeshBasicMaterial({ color: 0xe3f3ff })
const linen = material(
  texture(256, 256, (c) => {
    c.fillStyle = '#faf7f1'
    c.fillRect(0, 0, 256, 256)
    for (let j = -16; j < 40; j++) {
      c.strokeStyle = '#dcd7ca'
      c.beginPath()
      for (let x = 0; x <= 256; x += 3) c.lineTo(x, 12 * j + 3 * Math.sin(x * 0.19))
      c.stroke()
    }
  }),
)
const notes = material(
  texture(256, 320, (c) => {
    c.fillStyle = '#f6f8fd'
    c.fillRect(0, 0, 256, 320)
    c.fillStyle = '#2f4763'
    c.fillRect(12, 14, 232, 36)
    c.font = 'bold 22px Malgun Gothic'
    c.fillStyle = 'white'
    c.fillText('생활관 이용 안내', 33, 41)
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i % 4 ? '#657184' : '#ae5a52'
      c.fillRect(15, 72 + i * 19, i % 3 ? 222 : 152, 4)
    }
  }),
)
function ceiling(b, x, z, w, d, h) {
  b.box(x, h + 0.067, z, w, 0.12, d, ivory)
  b.flat(x, h, z, w, d, acoustic)
  for (let i = -1; i <= 1; i++)
    for (let k of [-1, 1]) b.ao(x + (i * w) / 3, z + k * d * 0.488, w * 0.74, 0.76, 0.018)
}
function lamp(b, x, z, h, wide = 1.2) {
  b.box(x, h - 0.02, z, wide + 0.065, 0.048, 0.38, steel)
  b.box(x, h - 0.052, z, wide, 0.025, 0.334, lit)
  b.box(x, h - 0.069, z, wide, 0.012, 0.02, ivory)
}
function chair(b, x, z, a) {
  const f = frame(b, x, z, a)
  for (const s of [-1, 1])
    for (const k of [-1, 1]) f.box(0.175 * s, 0.218, 0.175 * k, 0.026, 0.435, 0.027, steel)
  f.box(0, 0.439, 0, 0.428, 0.034, 0.409, wood)
  f.box(0, 0.587, 0.194, 0.415, 0.256, 0.032, wood, 0, -0.085)
  for (const k of [-1, 1]) f.box(k * 0.14, 0.744, 0.207, 0.134, 0.079, 0.032, wood)
  f.box(0, 0.807, 0.214, 0.41, 0.063, 0.032, wood)
  b.ao(x, z, 0.88, 0.72, 0.022)
}
function bunk(b, boxes, s) {
  const x = s * 2.145,
    z = -5.77
  boxes.push([x, z, 1.016, 2.09])
  b.ao(x, z, 2.2, 3.55, 0.02)
  for (let k of [-1, 1]) {
    for (let j of [-1, 1]) b.post(x + k * 0.48, 1, z + j * 1.01, 0.049, 2, steel)
    for (const y of [0.35, 1.66]) b.box(x, y, z + k * 1.008, 0.95, 0.45, 0.044, white)
  }
  for (const y of [0.274, 1.55]) {
    b.box(x, y, z, 0.967, 0.163, 2.025, ivory)
    b.box(x, y + 0.149, z, 0.932, 0.139, 1.968, linen)
    b.box(x, y + 0.239, z - 0.615, 0.665, 0.063, 0.358, white)
    b.box(x, y + 0.252, z + 0.47, 0.918, 0.086, 0.693, s === 1 ? 0x92bbc6 : 0xe7c579)
    b.box(x, y + 0.296, z + 0.248, 0.921, 0.019, 0.11, white)
  }
  for (const x1 of [x - 0.479, x + 0.479]) {
    b.box(x1, 1.979, z - 0.264, 0.031, 0.033, 1.42, steel)
    for (let k = 0; k <= 4; k++) b.post(x1, 1.79, z - 0.953 + 0.343 * k, 0.029, 0.377, steel)
  }
  for (let k of [-1, 1])
    b.box(s * 1.59, 0.86, z + 0.706 + k * 0.235, 0.041, 1.758, 0.043, steel, 0, 0, -s * 0.146)
  for (let j = 0; j < 5; j++)
    b.box(s * (1.47 + j * 0.048), 0.195 + 0.32 * j, z + 0.706, 0.038, 0.034, 0.475, steel)
  boxes.push([s * 1.59, z + 0.706, 0.271, 0.51])
  for (let j = 0; j < 2; j++) {
    b.box(x, 0.14, z - 0.5 + j, 0.9, 0.23, 0.96, white)
    b.box(x - s * 0.468, 0.178, z - 0.5 + j, 0.027, 0.033, 0.24, steel)
  }
}
function lockers(b, boxes, s) {
  const x = s * 2.32,
    z = -3.94
  boxes.push([x, z, 0.63, 1.48])
  for (let j of [-1, 0, 1]) b.box(x, 1.105, z + j * 0.716, 0.632, 2.21, 0.042, ivory)
  for (let h of [0.1, 0.44, 1.7, 1.96, 2.21]) b.box(x, h, z, 0.617, 0.046, 1.44, ivory)
  b.box(x + s * 0.302, 1.1, z, 0.024, 2.2, 1.42, 0xd8d3c7)
  b.box(x, 1.625, z, 0.026, 0.024, 1.41, steel)
  for (let j of [-1, 1]) {
    if (s === 1 && j === 1) {
      b.box(x - s * 0.635, 1.111, z + j * 0.72, 0.662, 2.166, 0.03, white)
      b.box(x - s * 0.64, 1.37, z + j * 0.7, 0.359, 0.5, 0.019, 0xa8b8c2)
      b.box(x - s * 0.64, 1.04, z + j * 0.677, 0.39, 0.025, 0.025, steel)
      boxes.push([x - s * 0.635, z + j * 0.72, 0.67, 0.04])
    } else {
      b.box(x - s * 0.318, 1.112, z + j * 0.35, 0.043, 2.19, 0.69, white)
      b.box(x - s * 0.36, 1.15, z + j * 0.077, 0.036, 0.24, 0.028, steel)
    }
  }
}
function bookcase(b, boxes) {
  boxes.push([0, -7.09, 2.82, 0.36])
  b.box(0, 0.55, -7.218, 2.81, 1.095, 0.044, 0xc9c2b7)
  for (let j = 0; j < 7; j++) b.box((j - 3) * 0.463, 0.55, -7.09, 0.028, 1.1, 0.37, white)
  for (let j = 0; j < 4; j++) b.box(0, 0.048 + 0.348 * j, -7.09, 2.805, 0.03, 0.37, white)
  const r = seeded(109),
    palette = [0x4a7794, 0x7c9964, 0xdfc69b, 0xdcc341, 0xc76053, 0xfaf6eb]
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 3; i++) {
      if (i === 2 && (j === 2 || j === 3)) continue
      for (let k = 0; k < 3 + Math.floor(r() * 6); k++) {
        const x = -1.345 + j * 0.463 + k * 0.042,
          h = 0.19 + r() * 0.106,
          y = 0.067 + 0.348 * i
        b.box(x, y + h / 2, -7.052, 0.036, h, 0.222, palette[Math.floor(r() * 6)])
        b.box(x, y + 0.05, -6.939, 0.032, 0.036, 0.006, white)
      }
    }
}
function room(b, boxes) {
  const d = 7.35,
    w = 5.4,
    h = 2.69
  b.flat(0, 0.006, -d / 2, w, d, parquet)
  b.flat(0, 0.01, -0.689, 1.57, 1.38, tile)
  ceiling(b, 0, -d / 2, w, d, h)
  for (const x of [-1.53, 1.53]) lamp(b, x, -5.22, h, 0.84)
  lamp(b, 0, -2.12, h, 0.78)
  b.face(0, 1.826, -7.257, 3.3, 1.435, day)
  for (let x of [-1.66, -0.91, 0, 0.91, 1.66]) b.box(x, 1.82, -7.208, 0.06, 1.47, 0.068, white)
  for (let s of [-1, 1]) {
    for (let j = 0; j < 6; j++) b.box(s * 1.282, 1.23 + j * 0.235, -7.192, 0.704, 0.032, 0.038, steel)
    b.box(s * 0.827, 2.45, -7.155, 1.633, 0.192, 0.058, ivory)
    b.box(s * 0.827, 2.348, -7.151, 1.634, 0.028, 0.034, steel)
    b.box(s * 2.62, 0.896, -5.53, 0.05, 0.155, 0.145, white)
    for (const v of [-0.032, 0.032]) b.box(s * 2.587, 0.896, -5.53 + v, 0.024, 0.049, 0.038, ash)
    bunk(b, boxes, s)
    lockers(b, boxes, s)
    for (let k of [-1, 1]) chair(b, s * 0.57, -5.516 + k * 0.444, (s * PI) / 2)
    // Only the vestibule and frosted doors are visible in the public tour.
    b.box(s * 1.708, 1.34, -2.84, 1.84, 2.68, 0.112, ivory)
    b.box(s * 0.797, 1.34, -1.4, 0.093, 2.68, 2.82, white)
    for (let z of [-0.71, -1.75]) b.box(s * 0.735, 1.063, z, 0.055, 2.149, 0.054, steel)
    b.box(s * 0.735, 2.12, -1.23, 0.055, 0.052, 1.06, steel)
    b.box(s * 0.738, 1.055, -1.23, 0.032, 2.09, 0.973, 0xbacfc9)
    b.box(s * 0.697, 0.981, -0.835, 0.042, 0.138, 0.042, ash)
    boxes.push([s * 1.73, -1.427, 1.96, 2.86])
  }
  b.box(0, 1.11, -7.057, 3.39, 0.059, 0.363, ivory)
  bookcase(b, boxes)
  b.box(0, 0.744, -5.516, 0.854, 0.048, 1.73, white)
  for (let s of [-1, 1])
    for (let k of [-1, 1]) b.post(s * 0.356, 0.36, -5.516 + k * 0.785, 0.045, 0.724, steel)
  b.ao(0, -5.516, 2.8, 3.6, 0.026)
  boxes.push([0, -5.516, 1.55, 1.72])
}

// Local coordinates deliberately keep the sample rooms independent of the site plan.
function study(b, boxes) {
  const h = 3.15
  ceiling(b, 0, -9, 14, 18, h)
  b.flat(0, 0.006, -9, 14, 18, tile)
  for (let k = -2; k <= 2; k++) for (let j = 0; j < 8; j++) lamp(b, 2.74 * k, -1.22 - j * 2.18, h, 1.35)
  for (let i = 0; i < 30; i++)
    for (let j = -2; j < 2; j++)
      b.box(j * 0.6 + 0.3, 0.008, -0.3 - i * 0.6, 0.596, 0.006, 0.596, (i + j) % 2 ? 0x737b80 : 0x83898c)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const z = -1.82 - 3.51 * j
      b.box(side * 6.906, 1.87, z, 0.068, 1.83, 3.18, day)
      for (let k = -2; k <= 2; k++) b.box(side * 6.85, 1.87, z + 0.799 * k, 0.065, 1.86, 0.042, steel)
      b.box(side * 6.84, 2.63, z, 0.1, 0.32, 3.24, ivory)
      b.box(side * 6.81, 0.94, z, 0.29, 0.07, 3.24, white)
    }
    for (let z of [-4.98, -12.92]) {
      b.box(side * 1.59, h / 2, z, 0.52, h, 0.52, ivory)
      b.box(side * 1.59, 0.095, z, 0.55, 0.19, 0.55, ash)
      boxes.push([side * 1.59, z, 0.54, 0.54])
    }
    for (let j = 0; j < 4; j++) {
      const z = -3 - 3.96 * j,
        x = side * 4
      b.ao(x, z, 7, 4, 0.022)
      boxes.push([x, z, 4.56, 2.29])
      b.box(x, 0.731, z, 4.51, 0.055, 1.42, 0xefc592)
      b.box(x, 1.055, z, 4.51, 0.671, 0.036, wood)
      b.box(x, 1.416, z, 4.53, 0.06, 0.044, 0xf9eddf)
      for (let k = -2; k <= 2; k++) {
        const u = x + k * 1.12
        b.box(u, 0.7, z, 0.042, 1.38, 1.15, wood)
        for (let s of [-1, 1]) {
          b.box(u, 0.632, z + s * 0.634, 0.042, 1.25, 0.148, wood)
          b.box(u, 1.28, z + s * 0.601, 0.042, 0.15, 0.121, wood, 0, s * 0.785)
          if (k === 2) continue
          const t = u + 0.56
          chair(b, t, z + s * 0.97, s === 1 ? 0 : PI)
          b.box(t, 1.27, z + s * 0.047, 0.98, 0.05, 0.08, white)
          b.box(t, 1.234, z + s * 0.061, 0.896, 0.019, 0.045, lit)
          b.box(t, 0.868, z + s * 0.029, 0.17, 0.091, 0.023, white)
          for (let a of [-1, 1]) b.box(t + 0.043 * a, 0.868, z + s * 0.043, 0.036, 0.04, 0.012, steel)
          if ((k + j + s) % 3 === 0) {
            b.box(t, 0.773, z + s * 0.404, 0.42, 0.022, 0.288, white, 0.14)
            b.box(t + 0.05, 0.79, z + s * 0.404, 0.005, 0.009, 0.282, steel, 0.14)
          }
        }
      }
    }
  }
  b.box(0, 1.77, -17.88, 3.55, 1.25, 0.06, steel)
  b.box(0, 1.77, -17.83, 3.48, 1.19, 0.05, white)
  b.box(0, 2.63, -17.86, 0.29, 0.29, 0.054, ash)
  b.box(0, 2.63, -17.826, 0.26, 0.26, 0.017, white)
  b.box(0, 2.672, -17.813, 0.013, 0.093, 0.01, ash)
  b.box(0.03, 2.614, -17.81, 0.075, 0.013, 0.01, ash, 0, 0, -0.51)
}
function shell(b, boxes, hall) {
  const w = hall ? 14 : 5.4,
    d = hall ? 18 : 7.35,
    h = hall ? 3.15 : 2.69,
    r = hall ? 1.1 : 0.64,
    depth = hall ? 3 : 2.6
  const wall = (x, z, width, length) => {
    b.box(x, h / 2, z, width, h, length, ivory)
    b.box(x, 0.07, z, width + 0.026, 0.14, length + 0.026, ash)
    boxes.push([x, z, width, length])
  }
  wall(0, -d, w, 0.12)
  wall(0, depth, w, 0.12)
  b.flat(0, 0.005, depth / 2, w, depth, tile)
  ceiling(b, 0, depth / 2, w, depth, h)
  for (const s of [-1, 1]) {
    wall((s * w) / 2, (depth - d) / 2, 0.12, d + depth)
    wall((s * (w / 2 + r)) / 2, 0, w / 2 - r, 0.12)
    lamp(b, s * w * 0.24, depth / 2, h)
    b.box(s * r, 1.106, 0, 0.069, 2.22, 0.17, steel)
    if (hall) {
      b.box(s * (r + 0.556), 1.077, 0.097, 1.1, 2.154, 0.055, 0x9ab5be)
      b.box(s * (r + 0.097), 1.071, 0.152, 0.049, 0.37, 0.046, ash)
    }
  }
  b.box(0, (h + 2.21) / 2, 0, r * 2, h - 2.21, 0.12, ivory)
  b.box(0, 2.205, 0, 2 * r + 0.077, 0.077, 0.18, steel)
  b.face(0, 2.398, 0.081, 1.03, 0.259, label(hall ? '면 학 실' : '4인실', '#305063', '#ffffff', 4))
  if (hall) {
    b.face(4.2, 1.65, 0.074, 1.8, 0.46, label('←  면학실'))
    b.box(-6.9, 1.15, 1.5, 0.064, 2.3, 2.59, 0x465567)
    for (let s of [-1, 1]) b.box(-6.829, 1.12, 1.5 + s * 0.117, 0.035, 0.65, 0.046, steel)
  } else {
    b.box(0, 1.12, 2.49, 2.31, 2.24, 0.075, 0x465567)
    b.face(0, 2.398, 2.515, 1.04, 0.22, label('나가는 곳', '#256858'), PI)
    for (const s of [-1, 1]) {
      b.box(s * 0.58, 1.4, 2.441, 1.075, 1.41, 0.025, 0x95adba)
      b.box(s * 0.14, 1.09, 2.38, 0.048, 0.63, 0.075, white)
    }
    b.box(-0.587, 1.078, -0.63, 0.072, 2.156, 1.215, 0xa9b3b7)
    b.face(-0.539, 1.577, -0.71, 0.318, 0.417, notes, PI / 2)
    b.box(-0.493, 1.01, -1.03, 0.098, 0.039, 0.227, ash)
    b.face(-1.11, 1.5, 0.072, 0.32, 0.42, notes)
  }
}
export function makeInterior(kind) {
  const hall = kind === 'study',
    scene = new T.Scene(),
    b = new Batch(scene),
    boxes = []
  scene.background = new T.Color(0xdedbd4)
  scene.add(new T.HemisphereLight(0xfffbef, 0xdce4f0, 2.39))
  const sun = new T.DirectionalLight(0xfff7e7, 1.1)
  sun.position.set(5, 7, -3)
  const fill = new T.PointLight(0xfff9ed, 2.5, 7, 1.5)
  scene.add(sun, fill)
  shell(b, boxes, hall)
  if (hall) study(b, boxes)
  else room(b, boxes)
  b.flush(7)
  return { kind, scene, boxes, fill, radius: hall ? 0.31 : 0.24 }
}
export function interiorMap(canvas, tour, p) {
  const c = canvas.getContext('2d'),
    hall = tour.kind === 'study'
  c.resetTransform()
  c.fillStyle = '#e7ebef'
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.save()
  c.translate(canvas.width / 2, canvas.height / 2)
  const scale = canvas.height / (hall ? 23 : 11)
  c.scale(scale, scale)
  c.translate(0, hall ? 7.5 : 2.4)
  c.fillStyle = '#fffaf0'
  c.fillRect(hall ? -7 : -2.7, hall ? -18 : -7.35, hall ? 14 : 5.4, hall ? 21 : 9.95)
  for (const [x, z, w, d] of tour.boxes) {
    c.fillStyle = Math.min(w, d) < 0.14 ? '#536274' : '#c6a57a'
    c.fillRect(x - w / 2, z - d / 2, w, d)
  }
  c.translate(p.x, p.z)
  c.rotate(-p.a)
  c.scale(1 / scale, 1 / scale)
  c.fillStyle = '#1668ca'
  c.strokeStyle = 'white'
  c.lineWidth = 4
  c.beginPath()
  c.moveTo(0, -25)
  c.lineTo(18, 18)
  c.lineTo(0, 11)
  c.lineTo(-18, 18)
  c.closePath()
  c.fill()
  c.stroke()
  c.restore()
}
