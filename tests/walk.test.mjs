import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { stairs, walk, point, hallHeight } from '../src/stairs.js'
import { blocked, levels, sites, move } from '../src/site.js'

// Generate the same colliders as the browser. Only texture painting needs a DOM.
const paint = new Proxy({}, { get: () => () => paint })
globalThis.document = { createElement: () => ({ getContext: () => paint }) }
const { environment } = await import('../src/environment.js')
const { interior } = await import('../src/interiors.js')
const { architecture } = await import('../src/architecture.js')
const scene = new Group()
const boxes = [[], [], [], []]
environment(scene, boxes[0])
architecture(scene, boxes, boxes[0])
boxes.forEach((list, f) => interior(scene, f, list))
const { makeInterior } = await import('../src/dormRooms.js')
const dormRoom = makeInterior('room'),
  studyHall = makeInterior('study')
delete globalThis.document
const at = (x, z, f) => ({ x, z, f, y: levels[f] })
function to(p, x, z) {
  walk(p, x - p.x, z - p.z, boxes)
  assert.ok(Math.hypot(x - p.x, z - p.z) < 0.01, 'missed ' + [x, z] + ' at ' + JSON.stringify(p))
}
test('All start positions and shortcuts clear the actual walls and furnishings', () => {
  for (const {
    name,
    start: [x, z, , f],
  } of sites)
    assert.equal(blocked(x, z, boxes[f]), false, name)
  for (let f = 0; f < 4; f++) assert.equal(blocked(51, -11, boxes[f]), false)
})
for (const s of stairs) {
  test('Stair ' + s.id + ' climbs and descends all flights with continuous head height', () => {
    const v = s.straight ? 0 : s.w / 2
    const p = at(...point(s, -0.68, v), s.lo)
    const go = (u, v) => {
      const [x, z] = point(s, u, v),
        ox = p.x,
        oz = p.z,
        n = Math.ceil(Math.hypot(x - ox, z - oz) / 0.098)
      for (let j = 1; j <= n; j++) {
        const y = p.y
        to(p, ox + ((x - ox) * j) / n, oz + ((z - oz) * j) / n)
        assert.ok(Math.abs(y - p.y) < 0.1)
      }
    }
    for (const dir of [1, -1])
      for (let i = s.lo; i < s.hi; i++) {
        const f = p.f
        if (s.straight) go(dir > 0 ? s.end + 0.68 : -0.68, 0)
        else {
          go(-0.68, v * dir)
          go(s.run + 0.67, v * dir)
          assert.ok(Math.abs(p.y - (levels[f] + levels[f + dir]) / 2) < 0.001)
          go(s.run + 0.67, -v * dir)
          go(-0.68, -v * dir)
        }
        assert.equal(p.f, f + dir)
        assert.equal(p.y, levels[p.f])
      }
  })
}
test('Enter at the front and walk via the main corridor to stairs 1, 2 and 3', () => {
  const p = at(51, 9.7, 0)
  to(p, 51, -10.1)
  for (let f = 0; f < 4; f++)
    for (const s of stairs.slice(0, 3)) {
      const p = at(51, -10.1, f)
      to(p, s.x - 1.62, -10.1)
      to(p, s.x - 1.62, s.z + 0.9)
      to(p, s.x - 0.51, s.z + 0.9)
    }
})
test('Back stairs have turns from their classroom corridors', () => {
  for (const [i, x] of [
    [3, 12.31],
    [4, 53.15],
    [5, 93.9],
  ])
    for (let f = i === 4 ? 0 : 1; f < 4; f++) {
      const s = stairs[i],
        p = at(x, -10.23, f)
      to(p, x, s.z + 1.05)
      to(p, s.x + 1, s.z + 1.05)
    }
})
test('Library doors lead to both ends of the reading stair', () => {
  for (const [f, x, u] of [
    [1, 109.28, 106.78],
    [2, 96.95, 98.85],
  ]) {
    const p = at(x, -10.48, f)
    to(p, x, -6.94)
    to(p, u, -6.94)
  }
})
test('Vision hall center aisle slopes down to the stage and back', () => {
  const p = at(10.45, -22.5, 0)
  to(p, 10.45, -39.8)
  assert.equal(p.y, hallHeight(-39.8))
  to(p, 10.45, -22.5)
  assert.equal(p.y, 0)
})

test('The central stair, library stairs and third floor corridor form one walk', () => {
  const p = at(51, 10, 0)
  for (const [x, z] of [
    [51, -10.28],
    [59.38, -10.28],
    [59.38, -13.93],
    [65, -13.93],
    [65, -15.78],
    [59.38, -15.78],
    [59.38, -10.28],
    [109.28, -10.28],
    [109.28, -6.94],
    [108, -6.94],
    [108, -3.67],
    [99.11, -3.67],
    [99.11, -6.92],
    [106.9, -6.92],
    [108, -6.92],
    [108, -4.51],
    [99.11, -4.51],
    [99.11, -6.92],
    [96.95, -6.92],
    [96.95, -10.22],
  ])
    to(p, x, z)
  assert.equal(p.f, 2)
})
test('The inner guard blocks a shortcut across the stairwell', () => {
  const p = at(59.5, -13.94, 0)
  to(p, 62.72, -13.94)
  walk(p, 0, -2.5, boxes)
  assert.ok(p.z > -14.85)
  assert.equal(p.f, 0)
})
test('Side entrances lead to the main interior', () => {
  for (const x of [4.94, 7.86, 111.38, 114.16]) to(at(x, -0.6, 0), x, -10.01)
  const p = at(42, -20.65, 0)
  to(p, 43.815, -20.65)
  to(p, 43.815, -19.52)
  to(p, 47.4, -19.52)
  to(p, 47.4, -13.04)
})

import { fieldY, groundY, court } from '../src/terrain.js'
test('The pitch drops below the entrance and is reachable over each terrace', () => {
  for (const x of [51, 114]) {
    const p = at(x, 9, 0)
    for (let i = 0; i <= 160; i++) {
      const previous = p.y
      to(p, x, 9 + i / 10)
      assert.ok(Math.abs(previous - p.y) < 0.06)
    }
    assert.equal(p.y, fieldY)
    to(p, x, 9)
    assert.equal(p.y, 0)
  }
})
test('Both podium stairs go down to the track and back without crossing the front railing', () => {
  for (const side of [-1, 1]) {
    const p = at(95, 10, 0)
    to(p, 95, 17.4)
    assert.equal(p.y, 0)
    walk(p, 0, 2, boxes)
    assert.ok(p.z < 18.1)
    to(p, 95, 17.4)
    for (let j = 1; j <= 65; j++) {
      const prev = p.y
      to(p, 95 + (side * j) / 10, 17.4)
      assert.ok(Math.abs(prev - p.y) < 0.06)
    }
    assert.equal(p.y, fieldY)
    to(p, 95, 17.4)
    to(p, 95, 10)
    assert.equal(p.y, 0)
  }
})
test('The basketball court connects to the track by the gym', () => {
  const p = at(court.x, court.z, 0)
  to(p, court.x, 21)
  to(p, 118, 21)
  assert.equal(p.y, fieldY)
  to(p, court.x, 21)
  assert.equal(p.y, 0)
})
test('All camera spawns and generated vertices are finite', () => {
  for (const {
    start: [x, z],
  } of sites)
    assert.ok(Number.isFinite(groundY(x, z)))
  scene.traverse((o) => {
    if (!o.geometry) return
    if (!o.isInstancedMesh) o.geometry.computeBoundingSphere()
    else o.computeBoundingSphere()
    assert.ok(Number.isFinite((o.isInstancedMesh ? o : o.geometry).boundingSphere.radius))
  })
})
import { shopPoint, shopY, landing, onDrive, driveLength, dormDoors, fromDoor } from '../src/approach.js'
function follow(p, points) {
  for (const [x, z] of points) {
    const ox = p.x,
      oz = p.z,
      n = Math.ceil(Math.hypot(x - ox, z - oz) / 0.12)
    for (let j = 1; j <= n; j++) {
      const h = p.y
      to(p, ox + ((x - ox) * j) / n, oz + ((z - oz) * j) / n)
      assert.ok(Math.abs(p.y - h) < 0.09)
      assert.equal(p.f, 0)
    }
  }
}
test('Walk from the court up the Marujae stairs and return down the side ramp', () => {
  const p = at(166, 16, 0)
  const approach = [
    [190, 16],
    [195, 0],
    [195, -4.75],
    [202.02, -4.75],
  ]
  follow(p, approach)
  assert.equal(p.y, landing)
  follow(p, [[202.02, 20]])
  assert.equal(p.y, 0)
  follow(p, approach.reverse())
  assert.equal(p.y, 0)
})
test('Reach the shop through the Areumjae entrance, walk both aisles and return to the school', () => {
  const p = at(145, 5.8, 0)
  const path = [
    [150, 2.6],
    [157, 0],
    ...[
      [-6, 24],
      [-8.3, 16],
      [-9, 12],
      [-9, -1.92],
      [-5.25, -1.92],
      [-5.25, -3],
      [-3.2, -3],
      [-3.2, -8.35],
      [1.47, -8.35],
      [1.47, -2.8],
      [5.5, -2.8],
      [5.5, -8.35],
    ].map(([u, v]) => shopPoint(u, v)),
  ]
  follow(p, path)
  assert.equal(p.y, shopY)
  follow(p, path.reverse())
  assert.equal(p.y, 0)
})
test('Walk up the curved drive to the back stairs, descend to the shop, and retrace', () => {
  const p = at(...onDrive(-1), 0)
  const drive = Array.from({ length: 95 }, (_, i) => onDrive(-1 + (i * (driveLength - 7)) / 94))
  follow(p, drive)
  assert.equal(p.y, 5.1)
  const back = [
    [202, -39.275],
    ...[
      [-3, -17.125],
      [-9, -17.125],
      [-9, -9.52],
      [-9, -2],
      [-5, -2],
    ].map(([u, v]) => shopPoint(u, v)),
  ]
  follow(p, back)
  assert.equal(p.y, shopY)
  follow(p, back.reverse())
  follow(p, drive.reverse())
  assert.equal(p.y, 0)
})
test('Railings block shortcuts off both ramps and the shop window is solid', () => {
  const p = at(202.02, 19, 0)
  to(p, 202.02, 5)
  walk(p, -7, 0, boxes)
  assert.ok(p.x > 200.5)
  const q = at(...onDrive(0), 0)
  follow(
    q,
    Array.from({ length: 21 }, (_, i) => onDrive(i)),
  )
  const [x, z] = onDrive(20, 6)
  walk(q, x - q.x, z - q.z, boxes)
  assert.ok(q.y > 1.8)
  const s = { x: 0, z: 0, f: 0, y: shopY }
  ;[s.x, s.z] = shopPoint(4, -1)
  walk(s, -2.4, 1.8, boxes)
  assert.ok(s.z < shopPoint(4, 0)[1])
})

test('The courtyard connects both dorm entrances to the stair landing', () => {
  const p = at(...shopPoint(-9, -2), 0)
  p.y = shopY
  follow(p, [shopPoint(-9, -16), [202, -45]])
  for (const door of dormDoors.slice(0, 2)) {
    const route = [[211, -48], fromDoor(door, 7), fromDoor(door, 1.21)]
    follow(p, route)
    assert.equal(p.y, 5.1)
    follow(p, route.reverse())
  }
})
test('The lower passage stays level between the stairs and the curved ramp', () => {
  const p = at(194, -6, 0)
  const path = [
    [194, -6],
    [196.1, -9.3],
    [202, -11],
    [205, -16],
    [206, -18],
  ]
  follow(p, path)
  follow(p, path.reverse())
  assert.equal(p.y, 0)
})
test('The dining room exits onto the timber terrace and the street', () => {
  const p = at(141, -22.94, 0)
  const path = [
    [141, -22.94],
    [147, -22.55],
    [147, -10.9],
    [154, -10.9],
  ]
  follow(p, path)
  follow(p, path.reverse())
  assert.equal(p.y, 0)
})
test('Walk into a four-person room and turn left for the study hall from the lobby', () => {
  for (const [model, path] of [
    [
      dormRoom,
      [
        [0, 1.85],
        [0, -3.22],
        [0, -4.1],
        [1.11, -4.1],
        [1.11, -6.42],
      ],
    ],
    [
      studyHall,
      [
        [-5.95, 1.47],
        [0, 1.47],
        [0, -1.08],
        [0, -16.7],
      ],
    ],
  ]) {
    const p = { x: path[0][0], z: path[0][1] }
    for (const [x, z] of [...path, ...path.reverse()]) {
      move(p, x - p.x, z - p.z, model.boxes, model.radius)
      assert.ok(Math.hypot(x - p.x, z - p.z) < 0.01)
    }
  }
})
