import * as T from 'three'
import { Batch, PI, label } from './kit.js'
import { tile, acoustic, lit } from './finishes.js'
import { makeSuite } from './dormRooms.js'
import { blocked } from './site.js'

// Local metres for the walkable example. The site plan has no internal stair locations.
const rise = 3.45,
  run = 3.1,
  half = 2.2,
  depth = 5.2,
  width = 23.8,
  aisle = 3.4
const chalk = 0xf3eee3,
  metal = 0x69757e,
  oak = 0x986340
const accents = ['#286761', '#27598b', '#8e533d', '#605284']
const bays = [4.9, 10.3, 15.7, 21.1]
const sky = new T.MeshBasicMaterial({ color: 0xd8ebf9 })
const addSuite = (root, boxes, suite, x, side) => {
  const z = side === 1 ? 0 : aisle
  const group = suite.root.clone()
  group.position.set(x, 0, z)
  group.rotation.y = side === 1 ? 0 : PI
  root.add(group)
  for (const [u, v, w, d] of suite.boxes) boxes.push([x + side * u, z + side * v, w, d])
}
function windowPanel(b, x, z, a, w) {
  b.face(x, 1.64, z, w, 1.87, sky, a)
  for (let j = -2; j <= 2; j++)
    b.box(x + (Math.cos(a) * j * w) / 4, 1.64, z - (Math.sin(a) * j * w) / 4, 0.059, 1.94, 0.066, metal, a)
  for (let y of [0.69, 2.21, 2.59]) b.box(x, y, z, w + 0.07, 0.07, 0.074, metal, a)
}
function litPanel(b, x, z, h = 2.98) {
  b.box(x, h, z, 1.39, 0.075, 0.42, metal)
  b.box(x, h - 0.046, z, 1.33, 0.023, 0.375, lit)
  b.box(x, h - 0.06, z, 1.35, 0.015, 0.023, chalk)
}
function stairwell(b, boxes, f) {
  const color = accents[f]
  const wall = (x, z, w, d) => {
    b.box(x, rise / 2, z, w, rise, d, chalk)
    boxes.push([x, z, w, d])
  }
  for (const s of [-1, 1]) wall(s * half, -depth / 2, 0.13, depth)
  wall(0, -depth, half * 2, 0.16)
  boxes.push([0, -run / 2, 0.15, run])
  b.box(0, 1.45, 0.005, 0.15, 2.9, 0.15, metal)
  b.box(0, 2.87, 0, 4.37, 0.53, 0.28, chalk)
  b.box(0, 2.65, 0.14, 4, 0.42, 0.069, metal)
  b.face(
    0,
    2.65,
    0.18,
    3.96,
    0.38,
    label(
      f === 0
        ? '↑  2층 호실       ←  면학실'
        : f === 3
          ? '4층 호실       3층  ↓'
          : '↑  ' + (f + 2) + '층                 ' + f + '층  ↓',
      color,
      '#fff',
      10,
    ),
  )
  b.face(0, 1.7, 0.108, 0.37, 0.42, label(String(f + 1), color, '#fff', 1))
  if (f === 0 || f === 3) {
    const x = f ? -1.1 : 1.1
    wall(x, -0.07, 2.15, 0.14)
    b.face(x, 1.6, 0.015, 0.92, 0.85, label(f + 1 + 'F', color, '#fff', 1.25))
  }
  if (f === 3) {
    b.box(0, 3.18, -depth / 2, 4.4, 0.18, depth, chalk)
    return
  }
  const mid = rise / 2
  b.box(0, mid - 0.095, -(depth + run) / 2, half * 2, 0.19, depth - run, 0xd5d3c9)
  b.box(0, mid + 1.23, -depth + 0.12, 3.48, 1.89, 0.035, sky)
  for (let x of [-1.74, -0.58, 0.58, 1.74]) b.box(x, mid + 1.23, -depth + 0.16, 0.064, 1.91, 0.087, metal)
  for (let h of [0.29, 1.78, 2.18]) b.box(0, mid + h, -depth + 0.16, 3.56, 0.055, 0.08, metal)
  b.face(0, mid + 1.3, -depth + 0.21, 0.95, 0.48, label(f + 1 + ' ↔ ' + (f + 2), color, '#fff', 2))
  litPanel(b, 0, -4.12, mid + 3.15)
  for (const side of [-1, 1]) {
    const x = side * 1.1
    for (let j = 0; j < 10; j++) {
      const t = side < 0 ? j : 9 - j
      const y = mid * ((side < 0 ? 0 : 1) + (t + 1) / 10)
      const z = (-(j + 0.5) * run) / 10
      b.box(x, y - 0.168, z, 2.12, 0.334, 0.31, 0xb2b1aa)
      b.box(x, y - 0.026, z, 2.13, 0.052, 0.318, 0xe7e3d9)
      b.box(x, y + 0.003, z - side * 0.112, 2.08, 0.006, 0.034, metal)
    }
    for (const rail of [side * 0.073, side * 2.08]) {
      for (let j = 0; j <= 10; j++) {
        const t = j / 10
        b.post(rail, (side < 0 ? 0 : rise) - side * t * mid + 0.53, -t * run, 0.039, 1.03, metal)
      }
      for (const dy of [0.35, 0.68, 1.04])
        b.box(
          rail,
          mid * (1 + side * 0.5) + dy,
          -run / 2,
          0.07,
          0.065,
          Math.hypot(run, mid),
          dy > 1 ? oak : metal,
          0,
          -side * Math.atan2(mid, run),
        )
    }
  }
}
function entrance(b, boxes, x, z, a, text) {
  const s = Math.sin(a),
    c = Math.cos(a)
  b.box(x, 1.51, z, 4.4, 3.02, 0.13, chalk, a)
  boxes.push([x, z, a === PI ? 4.4 : 3.4, 0.13, a])
  const pane = (u, y, v, w, h, d, mat) => b.box(x + c * u + s * v, y, z - s * u + c * v, w, h, d, mat, a)
  pane(0, 1.18, 0.09, 3.1, 2.36, 0.05, 0x597d91)
  for (let k of [-1.54, 0, 1.54]) pane(k, 1.18, 0.15, 0.064, 2.36, 0.06, metal)
  for (let k of [-1, 1]) pane(k * 0.14, 1.11, 0.21, 0.055, 0.65, 0.069, chalk)
  b.face(x + s * 0.1, 2.59, z + c * 0.1, 2.43, 0.35, label(text, '#236a55', '#fff', 7), a)
}
function floor(scene, f, areum, suites) {
  const b = new Batch(scene),
    boxes = [],
    color = accents[f]
  b.root.position.y = f * rise
  const wall = (x, z, w, d) => {
    boxes.push([x, z, w, d])
    b.box(x, 1.55, z, w, 3.1, d, chalk)
    b.box(x, 0.099, z, w + 0.012, 0.195, d + 0.012, metal)
  }
  const corridor = (x, z, w, d) => {
    b.box(x, -0.1, z, w, 0.2, d, 0xd6d3c9)
    b.flat(x, 0.007, z, w, d, tile)
    b.flat(x, 3.055, z, w, d, acoustic)
    b.box(x, 3.18, z, w, 0.24, d, chalk)
  }
  corridor(0, aisle / 2, width * 2, aisle)
  for (const z of [0.45, aisle - 0.45]) b.box(0, 0.012, z, width * 2, 0.006, 0.11, 0x928774)
  for (let x = -22; x <= 22; x += 2.75) litPanel(b, x, 1.7)
  for (const s of [-1, 1]) {
    if (s < 0 && !areum && !f) entrance(b, boxes, -width, 1.7, PI / 2, '마루재  ·  연결 통로')
    else {
      wall(s * width, 1.7, 0.15, aisle)
      windowPanel(b, s * (width - 0.1), 1.7, (-s * PI) / 2, 2.92)
    }
  }
  if (f === 0 || (areum && f === 1)) {
    corridor(0, 5.9, 4.4, 5)
    for (const s of [-1, 1]) wall(s * half, 5.9, 0.13, 5)
    entrance(
      b,
      boxes,
      0,
      8.4,
      PI,
      f ? '아름재  ·  윗광장' : areum ? '아름재  ·  연결 통로' : '마루재  ·  정면 현관',
    )
    for (const z of [4.5, 7.2]) litPanel(b, 0, z)
    b.face(
      2.11,
      1.55,
      5.21,
      1.9,
      0.48,
      label((areum ? '아름재' : '마루재') + '  ' + (f + 1) + 'F', color),
      -PI / 2,
    )
  } else {
    wall(0, aisle, 4.4, 0.12)
    windowPanel(b, 0, aisle - 0.09, PI, 3.61)
  }
  if (f === 0) {
    addSuite(b.root, boxes, suites.study, -9.2, 1)
    wall(-20, 0, 7.6, 0.12)
    wall(13, 0, 21.6, 0.12)
    for (const s of [-1, 1]) {
      wall(s * 13, aisle, 21.6, 0.12)
      for (let x = 4.9; x < width; x += 5.4) windowPanel(b, s * x, aisle - 0.1, PI, 4.66)
    }
    b.face(-3.74, 1.61, 0.09, 2.33, 0.48, label('←  면학실', color))
    b.face(4.2, 1.55, 0.09, 2.84, 0.74, label('생활관   1F', color))
    // Yellow lounge seats and round tables seen in the school tour.
    for (const x of [8.3, 13.7, 19.1]) {
      b.box(x, 0.26, 0.55, 3.24, 0.46, 0.9, 0xcb9a4b)
      b.box(x, 0.72, 0.22, 3.25, 0.65, 0.26, 0xf1ce77)
      for (let j of [-1, 0, 1]) b.box(x + j * 1.06, 0.5, 0.61, 1.04, 0.15, 0.79, 0xf6db87)
      b.ao(x, 0.61, 4.7, 2, 0.024)
      boxes.push([x, 0.55, 3.26, 0.94])
      b.post(x, 0.68, 1.55, 0.88, 0.055, chalk)
      b.post(x, 0.34, 1.55, 0.082, 0.69, metal)
      boxes.push([x, 1.55, 0.88, 0.88])
    }
  } else {
    for (const side of [-1, 1])
      for (const dir of [-1, 1])
        for (const [j, offset] of bays.entries()) {
          const x = dir * offset,
            z = side > 0 ? 0 : aisle
          addSuite(b.root, boxes, suites.room, x, side)
          b.box(x, 2.91, z, 5.4, 0.44, 0.14, chalk)
          const num = (f + 1) * 100 + (dir < 0 ? 3 - j : 4 + j) * 2 + (side > 0 ? 1 : 2)
          b.face(
            x,
            2.425,
            z + side * 0.084,
            0.79,
            0.286,
            label(String(num), color, '#fff', 3),
            side > 0 ? 0 : PI,
          )
          b.box(x + 1.18, 1.16, z + side * 0.092, 0.153, 0.21, 0.058, 0xa8b1af)
          b.box(x + 1.18, 1.19, z + side * 0.13, 0.09, 0.051, 0.022, metal)
        }
  }
  // Keep the stair void visible above and below the active storey.
  const stairBatch = new Batch(scene)
  stairBatch.root.position.y = f * rise
  stairwell(stairBatch, boxes, f)
  stairBatch.flush()
  return { root: b.flush(), boxes }
}
let suites
export function buildDorm(areum) {
  suites ??= { room: makeSuite(false), study: makeSuite(true) }
  const scene = new T.Scene()
  scene.background = new T.Color(0xdedbd4)
  scene.add(new T.HemisphereLight(0xfffbef, 0xdce4f0, 2.35))
  const sun = new T.DirectionalLight(0xfff7e7, 1.04)
  sun.position.set(5, 7, -3)
  const fill = new T.PointLight(0xfff9ed, 2.5, 8, 1.5)
  scene.add(sun, fill)
  const floors = Array.from({ length: 4 }, (_, f) => floor(scene, f, areum, suites))
  return { scene, fill, floors, areum }
}
export function dormStart(i, shortcut) {
  const [x, z, a, f, p] =
    shortcut === 'hall'
      ? [0.6, 1.7, PI / 2, 1, -0.06]
      : shortcut === 'room'
        ? [-4.9, -3.22, 0, 1, -0.15]
        : shortcut === 'study'
          ? [-9.2, -1.08, 0, 0, -0.1]
          : i === 1
            ? [-22.45, 1.7, -PI / 2, 0, 0]
            : [-1.1, 6.64, 0, i === 0 ? 1 : 0, -0.04]
  return { x, z, a, f, p, y: f * rise, core: null }
}
export function dormName(p) {
  if (p.core) return p.core.landing ? '계단참' : '계단'
  if (p.z < 0 || p.z > aisle) {
    if (Math.abs(p.x) < half) return '현관'
    return p.f ? '4인실' : '면학실'
  }
  return '복도'
}
// Both flights occupy the same plan on every storey. Stay on the nearest surface.
export function walkDorm(dorm, p, dx, dz) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.105))
  function step(x, z) {
    if (blocked(x, z, dorm.floors[p.f].boxes, 0.24)) return
    let y = p.f * rise,
      core = null
    if (z < 0 && Math.abs(x) < half) {
      const t = Math.min(1, -z / run) * 0.5
      const fraction = x < 0 ? t : 1 - t
      const lower = Math.round(p.y / rise - fraction)
      if (lower < 0 || lower > 2) return
      y = (lower + fraction) * rise
      core = { lower, landing: t === 0.5 }
    }
    if (Math.abs(y - p.y) > 0.14) return
    Object.assign(p, { x, z, y, core, f: Math.round(y / rise) })
  }
  for (let j = 0; j < n; j++) {
    if (dx) step(p.x + dx / n, p.z)
    if (dz) step(p.x, p.z + dz / n)
  }
  if (!p.f && !dorm.areum && p.x < -23.18 && p.z > 0.23 && p.z < 3.17) return 1
  if (p.z > 7.75 && Math.abs(p.x) < 1.55 && (p.f === 0 || (dorm.areum && p.f === 1)))
    return p.f ? 0 : dorm.areum ? 3 : 2
  return -1
}

export function interiorMap(canvas, dorm, p) {
  const c = canvas.getContext('2d'),
    f = p.f
  c.resetTransform()
  c.fillStyle = '#e7ebef'
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.save()
  c.translate(canvas.width / 2, canvas.height / 2)
  const scale = canvas.width / 53
  c.scale(scale, scale)
  c.translate(0, f ? -1.5 : 4.7)
  const rect = (x, z, w, h, col) => {
    c.fillStyle = col
    c.fillRect(x - w / 2, z - h / 2, w, h)
  }
  const name = (x, z, t, col = '#365478', size = 1.16) => {
    c.font = 'bold ' + size + 'px "Malgun Gothic",sans-serif'
    c.fillStyle = col
    c.textAlign = 'center'
    c.fillText(t, x, z + 0.4)
  }
  rect(0, 1.7, 47.6, 3.4, 'white')
  rect(0, -2.6, 4.4, 5.2, '#c57635')
  if (!f || (f === 1 && dorm.areum)) rect(0, 5.9, 4.4, 5, '#b7e2ce')
  if (!f) rect(-9.2, -9, 14, 18, '#fffaf1')
  else
    for (const dir of [-1, 1])
      for (const x of bays)
        for (const s of [-1, 1]) rect(x * dir, s === 1 ? -3.675 : 7.075, 5.4, 7.35, '#fffaf1')
  for (const [x, z, w, d] of dorm.floors[f].boxes)
    rect(x, z, Math.max(w, 0.12), Math.max(d, 0.12), Math.min(w, d) < 0.2 ? '#627489' : '#d9b68d')
  name(0, -2.95, '↑ ↓', '#fff')
  name(0, -6.42, '계단')
  if (!f) {
    name(-9.2, -1.05, '면학실')
    if (!dorm.areum) name(-20.8, 1.7, '← 통로')
  }
  if (!f || (f === 1 && dorm.areum)) name(0, 9.5, f ? '윗광장' : '출구')
  name(-21.3, f ? -11 : -17, f + 1 + '층', '#254663', 2)
  c.translate(p.x, p.z)
  c.rotate(-p.a)
  c.beginPath()
  c.moveTo(0, -1.75)
  c.lineTo(1.12, 1.24)
  c.lineTo(0, 0.79)
  c.lineTo(-1.12, 1.24)
  c.closePath()
  c.lineWidth = 0.26
  c.strokeStyle = 'white'
  c.fillStyle = '#1668ca'
  c.fill()
  c.stroke()
  c.restore()
}
