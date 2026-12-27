import * as T from 'three'
import { PI, texture, material, frame } from './kit.js'
import { lit } from './finishes.js'

// The courtyard doors, art room wall and circular column establish the orientation.
function wallFinish() {
  return new T.MeshBasicMaterial({
    map: texture(1536, 660, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h)
      grad.addColorStop(0, '#968979')
      grad.addColorStop(0.39, '#d3b896')
      grad.addColorStop(1, '#bba487')
      c.fillStyle = grad
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 5; i++) {
        const x = 205 + i * 279
        c.save()
        c.translate(x, 156)
        c.scale(1, 2.25)
        const sun = c.createRadialGradient(0, 0, 0, 0, 0, 125)
        sun.addColorStop(0, '#fffcd7')
        sun.addColorStop(0.34, '#ffe5adbd')
        sun.addColorStop(1, '#ffd89200')
        c.fillStyle = sun
        c.fillRect(-126, -126, 252, 252)
        c.restore()
      }
      c.fillStyle = '#4e443739'
      for (let x = 0; x < w; x += 256) c.fillRect(x, 0, 1.5, h)
      for (let j = 0; j < h; j += 165) c.fillRect(0, j, w, 1.7)
      for (const [x, head] of [
        [0, '한민고등학교'],
        [1413, '교훈'],
      ]) {
        c.fillStyle = '#353b6d'
        c.fillRect(x, 42, 123, 563)
        c.fillStyle = '#fff'
        c.font = 'bold 43px Malgun Gothic'
        c.textAlign = 'center'
        ;[...head].forEach((s, i) => c.fillText(s, x + 61, 107 + i * (x ? 52 : 84)))
        if (x)
          for (const [i, t] of ['나라를사랑하고함께나누며', '미래를준비하는한민인'].entries()) {
            c.font = 'bold 26px Malgun Gothic'
            ;[...t].forEach((s, j) => c.fillText(s, x + 39 + 45 * i, 226 + j * 32))
          }
      }
      c.textAlign = 'left'
      c.shadowColor = '#3520087f'
      c.shadowOffsetX = 5
      c.shadowOffsetY = 10
      c.shadowBlur = 7
      c.fillStyle = '#f6f2e9'
      c.font = '900 103px Arial'
      c.fillText('HANMIN', 654, 286, 536)
      c.fillText('ACADEMY', 654, 401, 536)
      c.fillStyle = '#3c3534'
      c.beginPath()
      c.moveTo(415, 211)
      c.lineTo(601, 211)
      c.lineTo(595, 349)
      c.quadraticCurveTo(573, 400, 508, 430)
      c.quadraticCurveTo(443, 400, 421, 349)
      c.closePath()
      c.fill()
      c.shadowColor = 'transparent'
      c.strokeStyle = '#eee3c9'
      c.lineWidth = 6
      c.stroke()
      c.fillStyle = 'white'
      c.font = 'bold 32px Arial'
      c.fillText('HANMIN', 437, 252)
      c.strokeStyle = 'white'
      c.lineWidth = 10
      c.strokeRect(472, 303, 71, 51)
      c.fillRect(503, 278, 10, 108)
    }),
  })
}
function flag(b, x, kind) {
  const pole = 0xaea792,
    z = -23.37
  b.post(x, 0.485, z, 0.388, 0.09, pole)
  b.post(x, 1.77, z, 0.038, 2.62, pole)
  b.add('soft', x, 3.12, z, 0.101, 0.162, 0.101, 0xc49747)
  const canvas = texture(224, 468, (c, w, h) => {
    c.fillStyle = kind ? '#16193c' : '#f6f5eb'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#c8a354'
    c.fillRect(0, h - 12, w, 12)
    c.save()
    c.translate(w / 2, h / 2)
    if (!kind) {
      c.rotate(0.5)
      for (const a of [0, PI]) {
        c.fillStyle = a ? '#c53d49' : '#294e8e'
        c.beginPath()
        c.arc(0, 0, 60, a, a + PI)
        c.fill()
        c.beginPath()
        c.arc(a ? -30 : 30, 0, 30, 0, PI * 2)
        c.fill()
      }
      c.rotate(-0.5)
      c.fillStyle = '#20212c'
      for (const k of [-1, 1])
        for (const s of [-1, 1]) {
          c.save()
          c.translate(k * 68, s * 89)
          c.rotate(-s * k * 0.63)
          for (let i = -1; i <= 1; i++) {
            const split = k === 1 ? s > 0 || i !== 0 : s > 0 && i === 0
            c.fillRect(-29, i * 10 - 3, split ? 27 : 58, 6)
            if (split) c.fillRect(2, i * 10 - 3, 27, 6)
          }
          c.restore()
        }
    } else {
      c.beginPath()
      c.arc(0, 0, 73, 0, 2 * PI)
      c.fillStyle = '#eeecdd'
      c.fill()
      c.fillStyle = '#242948'
      c.font = 'bold 34px Arial'
      c.textAlign = 'center'
      c.fillText(kind === 1 ? 'HANMIN' : 'ROTC', 0, 10, 128)
    }
    c.restore()
  })
  const mat = material(canvas, { side: T.DoubleSide })
  const geo = new T.PlaneGeometry(0.85, 1.95, 20, 10)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = p.getY(i),
      t = 0.5 - v / 1.95
    p.setXYZ(
      i,
      u * (0.32 + 0.68 * Math.sqrt(Math.max(0, t))) - 0.16 * t,
      v - 0.19 * u,
      0.13 * Math.sin(16 * u) * (0.25 + 0.75 * t),
    )
  }
  geo.computeVertexNormals()
  const m = new T.Mesh(geo, mat)
  m.position.set(x, 2.015, z + 0.155)
  b.root.add(m)
}
function globe(b, boxes) {
  const x = 44.48,
    z = -17.77
  b.box(43.49, 1.81, z, 0.28, 3.62, 2.67, 0x776452)
  b.box(x - 0.18, 0.136, z, 1.85, 0.248, 2.27, 0x934930)
  b.post(x, 0.76, z, 0.068, 1, 0x80858b)
  b.post(x, 0.307, z, 0.64, 0.095, 0x7c858a)
  boxes.push([x - 0.18, z, 1.85, 2.27])
  const map = texture(1024, 512, (c, w, h) => {
    c.fillStyle = '#388bd0'
    c.fillRect(0, 0, w, h)
    c.scale(w / 360, h / 180)
    c.translate(180, 90)
    for (const [i, line] of [
      [
        [-10, 36],
        [-10, 44],
        [-1, 49],
        [6, 53],
        [15, 58],
        [10, 63],
        [30, 71],
        [45, 67],
        [63, 72],
        [70, 66],
        [95, 75],
        [112, 73],
        [118, 68],
        [150, 71],
        [176, 66],
        [167, 61],
        [159, 51],
        [153, 60],
        [139, 53],
        [141, 45],
        [131, 43],
        [129, 35],
        [126, 35],
        [123, 40],
        [119, 38],
        [122, 30],
        [113, 22],
        [107, 21],
        [108, 11],
        [104, 9],
        [98, 16],
        [102, 3],
        [95, 16],
        [91, 21],
        [86, 22],
        [78, 8],
        [71, 20],
        [61, 25],
        [49, 30],
        [57, 22],
        [44, 13],
        [40, 21],
        [33, 33],
        [29, 42],
        [19, 40],
        [11, 45],
        [3, 41],
      ],
      [
        [-17, 17],
        [-10, 30],
        [0, 37],
        [12, 37],
        [23, 32],
        [32, 31],
        [42, 12],
        [51, 12],
        [42, 0],
        [38, -16],
        [30, -30],
        [18, -35],
        [12, -16],
        [14, -6],
        [9, 3],
        [-6, 5],
        [-16, 11],
      ],
      [
        [114, -22],
        [130, -12],
        [136, -16],
        [142, -10],
        [153, -27],
        [145, -38],
        [127, -32],
        [116, -34],
      ],
      [
        [-167, 65],
        [-152, 71],
        [-134, 69],
        [-110, 72],
        [-81, 66],
        [-64, 54],
        [-80, 41],
        [-81, 25],
        [-94, 30],
        [-89, 17],
        [-77, 9],
        [-85, 10],
        [-105, 21],
        [-125, 46],
        [-134, 58],
        [-160, 56],
      ],
      [
        [-80, 9],
        [-66, 10],
        [-50, 0],
        [-35, -6],
        [-48, -23],
        [-56, -34],
        [-68, -55],
        [-75, -38],
        [-72, -18],
        [-82, -6],
      ],
      [
        [130, 31],
        [136, 34],
        [142, 43],
        [145, 44],
        [140, 36],
        [136, 32],
      ],
      [
        [97, 6],
        [108, -6],
        [116, -7],
        [106, -8],
      ],
      [
        [111, 5],
        [117, 7],
        [119, -2],
        [112, -4],
      ],
      [
        [129, -3],
        [144, -5],
        [150, -10],
        [137, -8],
      ],
      [
        [-51, 60],
        [-66, 75],
        [-25, 82],
        [-17, 73],
        [-38, 61],
      ],
    ].entries()) {
      c.fillStyle = ['#a4bd62', '#e8ce7c', '#e9bc69', '#9cbe77', '#9eca75'][i % 5]
      c.beginPath()
      for (const [u, v] of line) c.lineTo(u, -v)
      c.closePath()
      c.fill()
    }
    c.lineWidth = 0.32
    c.strokeStyle = '#e6ffff70'
    for (let i = -180; i <= 180; i += 15) {
      c.beginPath()
      c.moveTo(i, -90)
      c.lineTo(i, 90)
      c.stroke()
      c.beginPath()
      c.moveTo(-180, i)
      c.lineTo(180, i)
      c.stroke()
    }
    c.font = 'bold 5px Arial'
    c.fillStyle = '#17426b'
    c.fillText('ASIA', 81, -45)
    c.fillText('PACIFIC', 144, -9)
    c.fillText('INDIAN OCEAN', 60, 23)
  })
  b.face(43.64, 1.95, z, 2.4, 1.39, material(map), PI / 2)
  const m = new T.Mesh(
    new T.SphereGeometry(0.716, 56, 36),
    new T.MeshPhongMaterial({ map, emissive: 0x284d77, emissiveMap: map, shininess: 37 }),
  )
  m.position.set(x, 1.88, z)
  m.rotation.set(0.08, -0.45, -0.19)
  b.root.add(m)
  const ring = new T.Mesh(
    new T.TorusGeometry(0.766, 0.017, 10, 72),
    new T.MeshLambertMaterial({ color: 0xa99f82 }),
  )
  ring.position.copy(m.position)
  ring.rotation.set(0.18, 0, -0.19)
  b.root.add(ring)
}
function cafe(b, boxes, x, z, n) {
  b.post(x, 0.767, z, 1.23, 0.058, 0xfcfaf3)
  b.post(x, 0.391, z, 0.089, 0.717, 0x919699)
  b.post(x, 0.064, z, 0.56, 0.06, 0xa7aba9)
  b.ao(x, z, 3, 3, 0.041)
  for (let i = 0; i < n; i++) {
    const a = (2 * PI * i) / n + 0.34,
      g = frame(b, x, z, a)
    g.box(0, 0.46, 0.871, 0.476, 0.069, 0.44, 0x703d29)
    g.box(0, 0.676, 1.052, 0.443, 0.37, 0.07, 0x613723, 0, 0.21)
    for (const k of [-1, 1]) {
      g.box(k * 0.219, 0.68, 1.013, 0.05, 0.334, 0.126, 0x613723, -k * 0.32, 0.16)
      for (const s of [-1, 1])
        g.box(k * 0.183, 0.244, 0.86 + s * 0.163, 0.026, 0.434, 0.026, 0x838a8a, 0, k * 0.085, s * 0.092)
    }
  }
  boxes.push([x, z, 1.9, 1.88])
}
export function lounge({ b, boxes, wallZ, height, wood }) {
  wallZ(43.25, 19.35, 24.42, [20.65], '', -1, 'glass')
  b.box(43.34, 1.86, -18.12, 0.17, 3.72, 2.46, 0x867769)
  boxes.push([43.34, -18.12, 0.17, 2.46])
  for (const [x, z] of [
    [47.7, -8.22],
    [55.5, -8.22],
    [51.81, -16.82],
  ]) {
    b.post(x, height / 2, z, 0.694, height, 0xeeeae1)
    b.post(x, 0.091, z, 0.705, 0.18, 0xd1d1c8)
    boxes.push([x, z, 0.69, 0.69])
  }
  wood(47.51, -20.34, 8.39, 8.1)
  b.flat(
    47.51,
    0.026,
    -20.34,
    8.39,
    8.1,
    new T.MeshBasicMaterial({ color: 0x612708, transparent: true, opacity: 0.43, depthWrite: false }),
  )
  b.face(47.52, 1.899, -24.32, 8.49, 3.78, wallFinish())
  for (let i = 0; i < 5; i++) {
    const x = 44.4 + 1.55 * i
    b.post(x, 3.43, -23.98, 0.146, 0.235, 0x393b3d)
    b.post(x, 3.306, -23.98, 0.143, 0.02, lit)
  }
  for (let j = 0; j < 45; j++) {
    const z = -16.24 - j * 0.18
    b.box(47.51, 3.615, z, 8.56, 0.199, 0.085, 0xb8946e)
    if (j % 10 === 0) for (const x of [44.8, 47.51, 50.22]) b.box(x, 3.55, z + 0.083, 1.63, 0.037, 0.088, lit)
  }
  for (const [u, z, h, d] of [
    [47.51, -23.21, 0.182, 2.11],
    [47.51, -23.45, 0.385, 1.67],
  ]) {
    b.box(u, h / 2, z, 7.38, h, d, 0x363d46)
    b.box(u, h, z, 7.39, 0.04, d, 0x64636a)
  }
  boxes.push([47.51, -23.22, 7.4, 2.11])
  for (const [x, k] of [
    [44.74, 1],
    [45.46, 0],
    [49.69, 1],
    [50.4, 2],
  ])
    flag(b, x, k)
  globe(b, boxes)
  for (const [x, z, n] of [
    [45.17, -21.04, 3],
    [49.96, -20.96, 4],
    [50.02, -17.94, 4],
  ])
    cafe(b, boxes, x, z, n)
}
