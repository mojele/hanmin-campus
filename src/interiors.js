import { Batch, PI, frame } from './kit.js'
import { levels } from './site.js'
import { footprints, rectOf } from './structure.js'
import { openings, panels } from './stairs.js'
import { staircases } from './stairMesh.js'
import { lit, glass, sign, tile, acoustic, parquet, mural, contacts, shadedWalls } from './finishes.js'
import { furnish } from './furniture.js'
import { groundPlan, upperPlan } from './layout.js'

export function interior(scene, f, boxes) {
  const b = new Batch(scene),
    h = levels[f + 1] - levels[f],
    height = h - 0.34
  b.root.position.y = levels[f]
  for (const r of footprints[f]) {
    for (const [x, z, w, d] of panels(rectOf(r), openings(f))) b.flat(x, 0.012, z, w, d, tile)
    for (const [x, z, w, d] of panels(rectOf(r), openings(f + 1))) b.flat(x, height, z, w, d, acoustic)
  }
  const wood = (x, z, w, d) => {
    for (const [a, c, u, v] of panels([x, z, w, d], openings(f))) b.flat(a, 0.023, c, u, v, parquet)
  }
  function light(x, z, a = 0) {
    b.box(x, height - 0.028, z, 1.32, 0.055, 0.37, 0xb8c0bc, a)
    for (const k of [-1, 1])
      b.box(
        x + Math.sin(a) * k * 0.086,
        height - 0.064,
        z + Math.cos(a) * k * 0.086,
        1.24,
        0.03,
        0.118,
        lit,
        a,
      )
    if (Math.floor(x + z) % 5 === 0) {
      const u = x + Math.sin(a) * 0.61,
        v = z + Math.cos(a) * 0.61
      b.box(u, height - 0.014, v, 0.48, 0.034, 0.48, 0xd6d6cb, a)
      for (let i = 0; i < 4; i++)
        b.box(
          u,
          height - 0.033 - 0.005 * i,
          v,
          0.39 - 0.084 * i,
          0.007,
          0.39 - 0.084 * i,
          i % 2 ? 0xf5f4eb : 0xa5aaa1,
          a,
        )
    }
  }
  function column(x, z, w = 0.41) {
    b.box(x, height / 2, z, w, height, w, 0xb6c9b5)
    b.box(x, 0.079, z, w + 0.028, 0.155, w + 0.028, 0x53605e)
    b.ao(x, z, w * 3, w * 3, 0.03)
    boxes.push([x, z, w, w])
  }
  function partition(vertical, c, start, end, doors = [], name = '', side = 1, style = '') {
    const a = vertical ? PI / 2 : 0,
      g = frame(b, vertical ? c : 0, vertical ? 0 : -c, a)
    const half = style === 'wide' ? 1.06 : 0.63
    const ink = style === 'class' ? 0x69a58a : style === 'glass' ? 0x556469 : 0xe4e6dc
    function span(l, r) {
      const w = r - l,
        mid = (l + r) / 2
      if (w <= 0.001) return
      const [x, z] = g.xy(mid, 0)
      boxes.push([x, z, w, 0.155, a])
      if (style === 'glass') {
        g.box(mid, height / 2, 0, w, height, 0.04, glass)
        const n = Math.ceil(w / 1.23)
        for (let j = 0; j <= n; j++) g.box(l + (j * w) / n, height / 2, 0, 0.059, height, 0.088, ink)
        for (const y of [0.12, 1.02, 2.32]) g.box(mid, y, 0, w, 0.067, 0.094, ink)
      } else {
        g.box(mid, height / 2, 0, w, height, 0.155, 0xf1efe4)
        g.box(mid, 0.095, 0, w, 0.19, 0.176, 0x696c63)
        g.box(mid, height - 0.068, 0, w, 0.136, 0.19, 0xe2e1d8)
        if (style === 'english' && w > 2) g.face(mid, 1.43, side * 0.079, w, 2.48, mural, side < 0 ? PI : 0)
        if (style === 'class' && w > 2.5) {
          g.box(mid, 2.46, 0, w - 0.22, 0.53, 0.181, 0x568a72)
          for (const k of [-1, 1])
            g.box(mid + (k * (w - 0.24)) / 4, 2.46, 0, (w - 0.42) / 2, 0.414, 0.193, 0xabbdb9)
        }
      }
    }
    let last = start
    for (const [i, d] of doors.entries()) {
      span(last, d - half)
      last = d + half
      g.box(d, (height + 2.32) / 2, 0, half * 2, height - 2.32, 0.155, 0xf0eee4)
      for (const k of [-1, 1]) g.box(d + k * half, 1.16, 0, 0.085, 2.32, 0.225, 0x647571)
      g.box(d, 2.31, 0, half * 2, 0.095, 0.226, 0x647571)
      if (style !== 'wide' && style !== 'glass') {
        const off = d + (d + 2 * half + 0.3 < end ? 1 : -1) * (half + 0.54)
        if (off > start + 0.55 && off < end - 0.55) {
          g.box(off, 1.135, -side * 0.125, 1.1, 2.27, 0.062, ink)
          g.box(off, 1.47, -side * 0.163, 0.25, 1, 0.026, 0x466368)
          g.box(off, 1.47, -side * 0.184, 0.184, 0.94, 0.01, 0x9bb3b6)
          g.box(off + Math.sign(d - off) * 0.42, 1.07, -side * 0.175, 0.057, 0.29, 0.05, 0x394849)
        }
      }
      if (name && i === 0) {
        const rot = side === 1 ? 0 : PI
        const w = Math.max(1.03, Math.min(2.1, 0.206 * name.length + 0.35))
        g.face(d, 2.585, side * 0.117, w, 0.345, sign(name, '#1c5074', w / 0.345), rot)
        if (vertical && style === 'english') {
          g.box(d, 2.63, side * 0.57, 0.048, 0.045, 1.02, 0x263438)
          for (const k of [0.31, 0.86]) g.box(d, 2.52, side * k, 0.028, 0.22, 0.028, 0x263438)
          for (const k of [-1, 1])
            g.face(d + 0.014 * k, 2.29, side * 0.59, 0.91, 0.31, sign(name, '#243733', 3), (k * PI) / 2)
        }
      }
    }
    span(last, end)
  }
  const wallX = (...p) => partition(false, ...p),
    wallZ = (...p) => partition(true, ...p)
  const ctx = { b, h, height, f, boxes, sign, light, column, wood, wallX, wallZ }
  Object.assign(ctx, furnish(ctx))
  staircases(ctx)
  for (let x = 4; x < 117; x += 3.3) {
    if (!f && x > 43 && x < 59) continue
    light(x, -10.65)
  }
  for (const z of [-9.15, -12.12]) b.flat(59.7, 0.018, z, 113.4, 0.125, 0xf2f0df)
  if (f) upperPlan(ctx)
  else groundPlan(ctx)
  contacts(b, footprints[f].map(rectOf), openings(f), boxes)
  const group = b.flush(24)
  group.traverse((o) => {
    o.castShadow = false
    if (o.instanceColor && o.material.isMeshLambertMaterial) o.material = shadedWalls
  })
  return group
}
