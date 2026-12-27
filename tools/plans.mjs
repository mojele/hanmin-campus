// Simplified linework for the indoor locator, derived locally from the four DWGs.
// The drawings are rotated and have different origins. Fit their left/right
// extents to the nominal width, and align the long straight front facade.
import fs from 'node:fs'
import { Dwg_File_Type, LibreDwg } from '@mlightcad/libredwg-web'
const lib = await LibreDwg.create('./node_modules/@mlightcad/libredwg-web/wasm/')
const plans = []
for (let i = 1; i <= 4; i++) {
  const ptr = lib.dwg_read_data(
    fs.readFileSync((i === 1 ? '도면/백업/floor ' : '도면/floor ') + i + '.dwg'),
    Dwg_File_Type.DWG,
  )
  const { entities } = lib.convert(ptr)
  const points = entities.flatMap((e) => e.vertices || [])
  let max = -Infinity,
    min = Infinity,
    left = Infinity
  for (const { x, y } of points) {
    max = Math.max(y, max)
    min = Math.min(y, min)
    left = Math.min(left, x)
  }
  const scale = 145.9 / (max - min),
    base = left + [0, 2.45, 2.31, 2.31, 1.42][i] / scale
  const lines = new Set()
  for (const e of entities) {
    const vs = e.vertices || []
    for (let j = 1; j < vs.length; j++) {
      const p = vs[j - 1],
        q = vs[j]
      if (Math.hypot(p.x - q.x, p.y - q.y) * scale < 0.74) continue
      const xy = ({ x, y }) => [Math.round(10 * (max - y) * scale), Math.round(10 * (base - x) * scale)]
      const a = xy(p),
        b = xy(q)
      lines.add(a.join(' ') + ' ' + b.join(' '))
    }
  }
  console.log('Floor', i, lines.size, 'segments')
  plans.push([...lines].map((line) => line.split(' ').map(Number)))
  lib.dwg_free(ptr)
}
fs.writeFileSync('src/plans.json', JSON.stringify(plans))
