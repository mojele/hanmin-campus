import { rearEdge, plaza, dormDoors, onDrive, arcLength, shopPoint, shopAngle } from './approach.js'
import { blocks, paths, residences, seeded } from './site.js'
import { stairs, point } from './stairs.js'
import { footprints } from './structure.js'
import plans from './plans.json'
const pi = Math.PI
export function drawMap(canvas, x, z, a, f, indoor) {
  const c = canvas.getContext('2d'),
    r = seeded(427)
  const detailed = indoor && canvas.width > 640
  c.resetTransform()
  if (detailed) c.setTransform(2.5, 0, 0, 2.5, 0, -100)
  c.fillStyle = indoor ? '#e9edf4' : '#b3d59a'
  c.fillRect(0, 0, 640, 410)
  c.save()
  const scale = indoor ? 3.95 : 2.09
  c.translate(320, 205)
  c.scale(scale, scale)
  c.translate(indoor ? -73 : -114, indoor ? 29 : 0)
  function rect(x, z, w, h, color) {
    c.fillStyle = color
    c.fillRect(x, z, w, h)
  }
  function path(points, width, color) {
    c.lineWidth = width
    c.strokeStyle = color
    c.beginPath()
    for (let p of points) c.lineTo(...p)
    c.stroke()
  }
  if (!indoor) {
    for (let i = 0; i < 600; i++) {
      c.fillStyle = ['#a4ca8d', '#9dc68d', '#92be80'][i % 3]
      c.beginPath()
      c.arc(r() * 310 - 39, r() * 200 - 100, 3 + 6 * r(), 0, 2 * pi)
      c.fill()
    }
    rect(-9, -63, 191, 141, '#d9e5c4')
    rect(24, 0, 168, 77, '#e7e5d7')
    c.lineJoin = 'round'
    for (let p of paths) path(p, 8, '#fffdf7')
    c.fillStyle = '#dcd9cd'
    c.beginPath()
    for (const p of plaza) c.lineTo(...p)
    c.fill()
    rect(146, -24, 5, 23, '#ae7852')
    for (let [x, z, u, v] of residences) {
      path(
        [
          [x, z],
          [u, v],
        ],
        18,
        '#929fa9',
      )
      path(
        [
          [x, z],
          [u, v],
        ],
        15,
        '#f9f6ed',
      )
    }
    path(
      Array.from({ length: 32 }, (_, i) => onDrive((i * arcLength) / 31)),
      5,
      '#767e83',
    )
    path(
      [
        [196, -4.75],
        [202, -4.75],
        [202, 19],
      ],
      3,
      '#cf914e',
    )
    c.setLineDash([1.7, 1.25])
    path(
      [
        [195, -7],
        [205, -16],
        [211, -31],
        [221, -40],
        [211, -45],
        [202, -48],
        [192, -51],
        shopPoint(-13.5, -7),
        shopPoint(-13.5, -2),
        shopPoint(-9, -2),
      ],
      1.55,
      '#436688',
    )
    path(
      [
        [221, -40],
        [225, -32],
      ],
      1.55,
      '#436688',
    )
    path(
      [
        [192, -51],
        [189, -54],
      ],
      1.55,
      '#436688',
    )
    c.setLineDash([])
    for (const { x, z } of dormDoors) rect(x - 1.65, z - 1.65, 3.3, 3.3, '#b06938')
    path([shopPoint(-9, 18), shopPoint(-9, -16), [200, -39]], 3.8, '#c88654')
    c.save()
    c.translate(...shopPoint(0, 0))
    c.rotate(-shopAngle)
    c.fillStyle = '#256390'
    c.beginPath()
    for (const p of [[-7, 0], ...rearEdge, [7, 0]]) c.lineTo(...p)
    c.fill()
    rect(-7, -3, 2, 2, '#ffe4a6')
    rect(-4, 10.5, 13.5, 9, '#789647')
    c.restore()
    if (canvas.width >= 640) {
      c.font = 'bold 5.4px "Malgun Gothic", sans-serif'
      c.fillStyle = '#163c5a'
      c.fillText('매점', 169, -39)
      c.fillText('아름재', 153, -49)
      c.fillText('마루재', 206, -2)
    }
    rect(45, 16.5, 90, 56.5, '#5289c8')
    rect(45, 13, 90, 3.4, '#a79b88')
    rect(90, 12, 10, 6, '#545f6d')
    rect(151, 7.5, 30, 17, '#398bc8')
    for (const u of [152, 174]) {
      c.beginPath()
      c.arc(u + 3, 16, 4, 0, 2 * pi)
      c.strokeStyle = 'white'
      c.lineWidth = 0.61
      c.stroke()
    }
    c.strokeStyle = 'white'
    c.lineWidth = 0.64
    c.strokeRect(152, 8.5, 28, 15)
    path(
      [
        [166, 8.5],
        [166, 23.5],
      ],
      0.6,
      '#fff',
    )
    rect(48, 20, 84, 50, '#80bd69')
    c.lineWidth = 1.05
    c.strokeStyle = 'white'
    c.strokeRect(51, 23, 78, 44)
    path(
      [
        [90, 23],
        [90, 67],
      ],
      1,
      '#fff',
    )
    c.beginPath()
    c.arc(90, 45, 7.6, 0, pi * 2)
    c.stroke()
    for (let j of [51, 119]) c.strokeRect(j, 32, 10, 26)
    rect(152, 31, 29, 42, '#8d9ea9')
    rect(153, 32, 27, 40, '#f7f2e6')
  }
  if (!indoor)
    for (let [x, u, d] of blocks) rect(x - 1, -d - 1, u - x + 2, d + 2, indoor ? '#adbed0' : '#98a5ad')
  if (!indoor) for (let [x, u, d] of blocks) rect(x, -d, u - x, d, '#fffdf6')
  if (indoor) {
    for (const [l, r, t, b] of footprints[f]) rect(l, -b, r - l, b - t, '#fffdf6')
    c.beginPath()
    for (const [a, b, u, v] of plans[f]) {
      c.moveTo(a / 10, b / 10)
      c.lineTo(u / 10, v / 10)
    }
    c.strokeStyle = '#7791a8'
    c.lineWidth = 0.35
    c.stroke()
    c.textAlign = 'center'
    c.font = 'bold 4.1px Arial'
    for (const s of stairs) {
      if (f < s.lo || f > s.hi) continue
      const [cx, cz] = point(s, s.end / 2, 0)
      c.fillStyle = '#cd5915'
      c.beginPath()
      c.arc(cx, cz, 3.13, 0, 2 * pi)
      c.fill()
      c.fillStyle = '#fff'
      c.fillText(s.straight ? '↗' : String(s.id), cx, cz + 1.49)
    }
    if (detailed) {
      c.font = 'bold 2.74px "Malgun Gothic",sans-serif'
      const tags =
        f === 0
          ? [
              [10, -35, '비전홀'],
              [48, -30, '미술실'],
              [48, -50, '무용실'],
              [51, -4.5, '로비'],
              [111.7, -18.75, '문구점'],
              [130, -11, '식당'],
              [68, -4, '교무센터'],
            ]
          : [
              [6.9, -32, '영어'],
              [47.5, -34, '수학'],
              [88.4, -34, '국어'],
              ...(f < 3 ? [[106, -2.5, '규장각']] : []),
              ...(f === 1
                ? [
                    [125, -4, 'M존'],
                    [139, -19, '음악실'],
                    [33, -15, '홈베이스'],
                  ]
                : [[135, -18, '동아리실']]),
            ]
      for (const [u, v, label] of tags) {
        const w = c.measureText(label).width + 2.4
        rect(u - w / 2, v - 2, w, 4, '#194065')
        c.fillStyle = 'white'
        c.fillText(label, u, v + 1)
      }
    }
    c.textAlign = 'left'
    c.fillStyle = '#23466c'
    c.font = detailed ? 'bold 6px Arial' : 'bold 9px Arial'
    c.fillText(f + 1 + 'F', 0, -65)
  }
  c.translate(x, z)
  c.rotate(-a)
  c.scale(1 / scale, 1 / scale)
  if (detailed) c.scale(0.5, 0.5)
  c.beginPath()
  c.arc(0, 0, 32, 0, 2 * pi)
  c.fillStyle = '#236fff33'
  c.fill()
  c.beginPath()
  c.moveTo(0, -26)
  c.lineTo(-17, 17)
  c.lineTo(0, 11)
  c.lineTo(17, 17)
  c.closePath()
  c.fillStyle = '#1869eb'
  c.lineWidth = 6
  c.strokeStyle = 'white'
  c.stroke()
  c.fill()
  c.restore()
}
