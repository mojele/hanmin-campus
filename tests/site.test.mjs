import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { blocked, move, inside, levels, sites, seeded } from '../src/site.js'
test('classroom wing locations and slab elevations', () => {
  assert.deepEqual(levels, [0, 4.2, 7.8, 11.4, 15])
  for (const [
    i,
    {
      start: [x, z, , f],
    },
  ] of sites.entries()) {
    assert.equal(inside(x, z, f), (i >= 5 && i < 21) || sites[i].name === '식당 출구')
    assert.ok(f < 4)
  }
  assert.equal(inside(32, -30), false)
  assert.equal(inside(47, -45), true)
})
test('rotated structures have matching collision bounds', () => {
  const obb = [[12, -8, 10, 1, Math.PI / 4]]
  assert.ok(blocked(14, -10, obb))
  assert.ok(!blocked(14, -6, obb))
})
test('sprinting cannot cross a thin wall and slides along it', () => {
  const p = { x: 0, z: 0 }
  move(p, 5, 7, [[2, 0, 0.12, 50]])
  assert.ok(p.x < 1.7 && p.x > 1.4)
  assert.ok(Math.abs(p.z - 7) < 1e-6)
})
test('four floor plans contain calibrated DWG geometry', () => {
  const plans = JSON.parse(fs.readFileSync('src/plans.json', 'utf8'))
  assert.equal(plans.length, 4)
  for (const lines of plans) {
    assert.ok(lines.length > 2000)
    for (const [x, z, u, v] of lines)
      assert.ok(x >= 0 && x <= 1459 && u >= 0 && u <= 1459 && z >= -620 && v <= 30)
  }
})
test('landscape scatter is repeatable', () => {
  const a = seeded(572),
    b = seeded(572)
  for (let i = 0; i < 100; i++) assert.equal(a(), b())
})
