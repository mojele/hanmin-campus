// Rectangular strips digitized in plan coordinates (depth measured inward).
// Avoid bridging the courtyards between the three classroom wings.
const upper = [
  [0, 145.9, 0, 8.55],
  [2.55, 144.2, 8.55, 14.8],
  [2.55, 119, 14.8, 16.9],
  [2.55, 22.12, 16.9, 29.5],
  [2.55, 15.2, 29.5, 38.2],
  [2.55, 18.3, 38.2, 48.45],
  [13.68, 18.3, 48.45, 51.35],
  ...[43.25, 84].flatMap((x) => [
    [x, x + 19.4, 16.9, 29.5],
    [x, x + 12.85, 29.5, 46],
    [x, x + 15.9, 46, 56.55],
    [x + 11.2, x + 15.9, 56.55, 60.1],
  ]),
  [124.7, 144.2, 14.8, 27.25],
]
const ground = [
  [10.3, 109.1, 0, 8.55],
  [109.1, 116.8, 2.63, 8.55],
  [116.8, 145.9, 0, 8.55],
  [2.8, 10.3, 5.74, 8.55],
  [2.25, 145.9, 8.55, 16.9],
  [0.15, 22.5, 16.9, 46.95],
  [13.6, 22.5, 46.95, 51.6],
  [43.25, 63, 16.9, 29.5],
  [43.25, 59.2, 29.5, 56.6],
  [54.45, 59.2, 56.6, 60.1],
  [95.15, 99.85, 40.5, 60.1],
  [116.8, 145, 16.9, 36.05],
]
export const footprints = [ground, upper, upper, upper]
export const inBuilding = (x, z, f = 0) =>
  footprints[f].some(([l, r, t, b]) => x >= l && x <= r && z <= -t && z >= -b)
export const rectOf = ([l, r, t, b]) => [(l + r) / 2, -(t + b) / 2, r - l, b - t]

// Walk each exposed edge, subtracting any interval shared with another strip.
export function outline(rects) {
  const edges = []
  for (const [l, r, t, b] of rects) {
    for (const [axis, p, a, c, k] of [
      [0, t, l, r, 3],
      [0, b, l, r, 2],
      [1, l, t, b, 1],
      [1, r, t, b, 0],
    ]) {
      let intervals = [[a, c]]
      for (const other of rects) {
        if (other[k] !== p) continue
        const u = other[axis * 2],
          v = other[axis * 2 + 1]
        intervals = intervals.flatMap(([i, j]) =>
          [
            [i, Math.min(u, j)],
            [Math.max(v, i), j],
          ].filter(([i, j]) => j - i > 0.001),
        )
      }
      for (const [i, j] of intervals) {
        const o = k === 3 || k === 0 ? i : j,
          e = o === i ? j : i
        edges.push(axis ? [p, -o, p, -e] : [o, -p, e, -p])
      }
    }
  }
  return edges
}
