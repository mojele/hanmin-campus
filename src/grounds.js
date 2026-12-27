import * as T from 'three'
import { PI, material, texture, label, pick, rand } from './kit.js'
import { fieldY as y, grade, court } from './terrain.js'

function chips(c, w, h, n) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 2 ? '#fefefc27' : '#201a191c'
    c.fillRect(rand() * w, rand() * h, rand() * 2.5, rand() * 2.5)
  }
}
export function paving(kind) {
  const map = texture(512, 512, (c, w, h) => {
    c.fillStyle = kind === 'road' ? '#797a79' : '#96928d'
    c.fillRect(0, 0, w, h)
    if (kind !== 'road')
      for (let i = 0; i < 16; i++)
        for (let j = -1; j < 8; j++) {
          c.fillStyle =
            i % 8 === 0 ? '#999895' : pick(['#c3bdb4', '#c7c2ba', '#c9c6be', '#bbb9b3', '#cac6bf'])
          c.fillRect(64 * j + (i % 2) * 32, 32 * i, 62.6, 30.8)
        }
    chips(c, w, h, kind === 'road' ? 63000 : 23500)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const m = material(map)
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      '#include <uv_vertex>\nvMapUv=(instanceMatrix*vec4(position,1.)).xz/4.0;',
    )
  }
  return m
}
function apron(b) {
  // A continuous graded rim skirts the sunken pitch. Match the walking sampler.
  const verts = [],
    colors = []
  const emit = (x, z, col) => {
    verts.push(x, grade(x, z) - 0.012, z)
    colors.push(...new T.Color(col).toArray())
  }
  const xs = [40, 45, 135, 149],
    zs = [12, 14, 16.5, 73, 78]
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++) {
      const l = xs[i],
        r = xs[i + 1],
        a = zs[j],
        d = zs[j + 1]
      const col = i !== 1 && j === 2 ? 0x85935a : 0xc2bcb0
      for (let k = 0; k < 6; k++)
        for (let m = 0; m < 6; m++) {
          for (const [u, v] of [
            [0, 0],
            [0, 1],
            [1, 1],
            [1, 1],
            [1, 0],
            [0, 0],
          ])
            emit(l + ((r - l) * (k + u)) / 6, a + ((d - a) * (m + v)) / 6, col)
        }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true }))
  mesh.receiveShadow = true
  b.root.add(mesh)
  for (const [l, r] of [
    [45, 90],
    [100, 135],
  ]) {
    for (let i = 0; i < 4; i++) {
      const z = 14.3125 + 0.625 * i,
        h = -0.35 - (1.05 * i) / 4
      b.box((l + r) / 2, h - 0.21, z, r - l, 0.42, 0.625, i % 2 ? 0x918578 : 0x998d7f)
      b.box((l + r) / 2, h - 0.033, z + 0.272, r - l, 0.06, 0.08, 0xc7bcab)
      for (let x = l + 2.5; x < r; x += 2.5) b.box(x, h + 0.002, z, 0.014, 0.006, 0.614, 0x6c675e)
    }
  }
}
function stand(b, boxes) {
  const gray = 0x8c979e,
    white = 0xe1e4de
  b.box(95, -0.731, 14.25, 10, 1.45, 4.5, white)
  b.box(95, -0.71, 17.4, 4.4, 1.41, 1.8, 0xb1b8b6)
  b.box(95, -0.025, 14.31, 10.07, 0.066, 4.57, 0xc4c2b8)
  boxes.push([95, 18.33, 4.45, 0.11])
  for (const s of [-1, 1]) {
    const x = 95 + s * 5
    boxes.push([x, 14.24, 0.13, 4.54], [95 + s * 3.62, 18.3, 2.83, 0.09], [95 + s * 3.64, 16.5, 2.8, 0.075])
    for (let i = 0; i < 9; i++) {
      const a = 95 + s * (2.2 + ((i + 0.5) * 2.8) / 9),
        h = (y * (i + 0.45)) / 9
      b.box(a, (h - 1.43) / 2, 17.4, 2.8 / 9 + 0.006, h + 1.43, 1.8, white)
      b.box(a, h, 17.4, 2.8 / 9 + 0.007, 0.042, 1.8, 0xb1b7b5)
      for (const z of [16.55, 18.28]) b.post(a, h + 0.47, z, 0.034, 0.96, gray)
    }
    for (const z of [16.55, 18.28])
      b.box(95 + s * 3.6, 0.29, z, 3.17, 0.063, 0.062, gray, 0, 0, s * Math.atan2(y, 2.8))
    for (let i = 0; i <= 22; i++) b.post(x, 0.498, 12 + i * 0.2, 0.035, 1, gray)
    b.box(x, 1.01, 14.24, 0.063, 0.062, 4.56, gray)
    const px = 95 + s * 3.24
    b.box(px, 2.41, 13.56, 0.42, 4.82, 0.46, 0xa4aaac)
    boxes.push([px, 13.56, 0.46, 0.46])
    for (const sign of [-1, 1]) {
      const end = 14.9 + sign * 2.75,
        run = end - 13.56
      b.box(
        px,
        4.22,
        (end + 13.56) / 2,
        0.048,
        0.047,
        Math.hypot(run, 1.02),
        0x7a8587,
        0,
        Math.atan(1.02 / run),
      )
    }
  }
  for (let i = 0; i < 19; i++) b.post(92.83 + i * 0.24, 0.505, 18.3, 0.035, 1.01, gray)
  b.box(95, 1.02, 18.3, 4.4, 0.056, 0.065, gray)
  b.box(95, 3.64, 14.95, 10.6, 0.19, 5.8, gray)
  for (let i = -4; i <= 4; i++) b.box(95 + 1.15 * i, 3.52, 14.96, 0.12, 0.145, 5.68, white)
  b.box(95, 3.64, 17.87, 10.65, 0.22, 0.07, white)
  for (let i = -1; i <= 1; i++) {
    const x = 84.5 + i * 2.9,
      h = i === 0 ? 9.2 : 8.22
    b.post(x, h / 2 - 0.053, 12.34, 0.088, h, 0xa1a9b2)
    b.post(x, 0.09, 12.34, 0.44, 0.37, white)
    b.add('soft', x, h, 12.34, 0.164, 0.164, 0.164, 0xd7b263)
    b.box(x + 0.94, h - 0.88, 12.34, 1.84, 1.19, 0.024, i === 0 ? 0xf6f6f4 : i === 1 ? 0x483879 : 0xe8edf0)
    if (i === 0) {
      const tae = material(
        texture(240, 160, (c) => {
          c.fillStyle = '#fff'
          c.fillRect(0, 0, 240, 160)
          c.translate(120, 80)
          c.rotate(0.55)
          for (const [a, color] of [
            [0, '#184581'],
            [PI, '#c22b40'],
          ]) {
            c.fillStyle = color
            c.beginPath()
            c.arc(0, 0, 40, a, a + PI)
            c.fill()
            c.beginPath()
            c.arc(a ? -20 : 20, 0, 20, 0, PI * 2)
            c.fill()
          }
          c.rotate(-0.55)
          c.fillStyle = '#23272e'
          for (const u of [-1, 1])
            for (const v of [-1, 1]) {
              c.save()
              c.translate(u * 68, v * 45)
              c.rotate(-u * v * 0.98)
              for (let k = -1; k <= 1; k++) {
                const split = u > 0 ? v > 0 || k !== 0 : v > 0 && k === 0
                c.fillRect(-20, k * 10 - 3, split ? 18 : 40, 6)
                if (split) c.fillRect(2, k * 10 - 3, 18, 6)
              }
              c.restore()
            }
        }),
        { side: T.DoubleSide },
      )
      for (const k of [-1, 1]) b.face(x + 0.94, h - 0.88, 12.34 + k * 0.016, 1.84, 1.19, tae, k > 0 ? 0 : PI)
    } else
      b.face(x + 0.94, h - 0.88, 12.36, 1.22, 0.48, label('HANMIN', null, i === 1 ? '#ffffff' : '#304486', 4))
    boxes.push([x, 12.34, 0.31, 0.31])
  }
}
function pitch(b, boxes) {
  const turf = texture(2160, 1356, (c, w, h) => {
    c.fillStyle = '#539dd2'
    c.fillRect(0, 0, w, h)
    c.scale(24, 24)
    c.strokeStyle = '#eaeff3'
    c.lineWidth = 0.065
    for (let i = 0; i < 4; i++) {
      const k = 0.55 + i * 1.06
      c.beginPath()
      c.roundRect(k, k, 90 - k * 2, 56.5 - k * 2, 4.2 - i * 0.94)
      c.stroke()
    }
    c.fillStyle = '#557f48'
    c.fillRect(4, 4, 82, 48.5)
    for (let j = 0; j < 16; j++) {
      c.fillStyle = j % 2 ? '#688a50' : '#537749'
      c.fillRect(4 + (j * 82) / 16, 4, 82 / 16 + 0.02, 48.5)
    }
    c.strokeStyle = '#fffef7'
    c.lineWidth = 0.114
    c.strokeRect(6, 6.25, 78, 44)
    c.beginPath()
    c.moveTo(45, 6.25)
    c.lineTo(45, 50.25)
    c.stroke()
    c.beginPath()
    c.arc(45, 28.25, 7.25, 0, 2 * PI)
    c.stroke()
    for (let j = 0; j < 2; j++) {
      c.strokeRect(6, 14.2, 13, 28.1)
      c.strokeRect(6, 21.2, 5, 14.1)
      c.beginPath()
      c.arc(14, 28.25, 7, -0.775, 0.775)
      c.stroke()
      for (const x of [14, 45]) {
        c.fillStyle = '#fff'
        c.beginPath()
        c.arc(x, 28.25, 0.17, 0, 2 * PI)
        c.fill()
      }
      for (let i = 0; i < 4; i++) {
        c.fillStyle = '#f4f6ff'
        c.fillRect(1, 0.65 + i * 1.06, 0.09, 1.04)
      }
      c.translate(90, 0)
      c.scale(-1, 1)
    }
    c.setTransform(1, 0, 0, 1, 0, 0)
    chips(c, w, h, 240000)
  })
  b.flat(90, y + 0.013, 44.75, 90, 56.5, material(turf))
  for (const s of [-1, 1]) {
    const x = 90 + 39 * s
    for (const z of [41.05, 48.45]) {
      b.post(x, y + 1.23, z, 0.11, 2.46, 0xfafafa)
      b.box(x + s, y + 2.46, z, 2, 0.063, 0.063, 0xffffff)
      b.post(x + 2 * s, y + 1.23, z, 0.055, 2.46, 0xffffff)
      boxes.push([x + s, z, 2, 0.07])
    }
    b.box(x, y + 2.46, 44.75, 0.12, 0.12, 7.5, 0xffffff)
    for (let i = 0; i < 16; i++) b.box(x + s * 2, y + 0.16 * i + 0.06, 44.75, 0.011, 0.014, 7.4, 0xe1e4db)
    for (let i = 0; i <= 46; i++)
      b.box(x + s * 2, y + 1.23, 41.05 + (i * 7.4) / 46, 0.013, 2.46, 0.014, 0xe1e4db)
    boxes.push([x + s * 2, 44.75, 0.075, 7.4])
  }
  const net = material(
    texture(256, 256, (c) => {
      c.strokeStyle = '#396c5a'
      c.lineWidth = 1.8
      for (let i = -256; i <= 512; i += 14)
        for (let j of [-1, 1]) {
          c.beginPath()
          c.moveTo(i, 0)
          c.lineTo(i + 256 * j, 256)
          c.stroke()
        }
    }),
    { transparent: true, opacity: 0.71, side: T.DoubleSide, depthWrite: false },
  )
  for (let i = 0; i <= 9; i++) {
    const z = 25 + i * 4.4
    b.post(134.9, y + 2.54, z, 0.092, 5.08, 0x759f81)
    if (i < 9) {
      b.face(134.9, y + 2.56, z + 2.2, 4.4, 5, net, PI / 2)
      b.box(134.9, y + 5.08, z + 2.2, 0.046, 0.046, 4.44, 0x729778)
    }
  }
  boxes.push([134.9, 44.8, 0.088, 39.65])
  for (const z of [39.86, 49.63]) {
    for (let i = -2; i <= 2; i++) {
      b.box(45.5, y + 0.52, z + i * 0.61, 0.52, 0.12, 0.585, 0xe3ece7)
      b.box(45.22, y + 0.89, z + i * 0.61, 0.105, 0.69, 0.587, 0xe3ece7)
    }
    for (const k of [-1, 1]) b.box(45.5, y + 0.26, z + k, 0.4, 0.52, 0.085, 0x75847f)
    boxes.push([45.5, z, 0.64, 3.05])
  }
}
export function grounds(b, boxes) {
  apron(b)
  pitch(b, boxes)
  stand(b, boxes)
  basketball(b, boxes)
}

function basketball(b, boxes) {
  const { x, z, w, d } = court
  const map = texture(1800, 1020, (c, W, H) => {
    c.scale(60, 60)
    c.fillStyle = '#6ea56a'
    c.fillRect(0, 0, w, d)
    c.strokeStyle = '#fbfff4'
    c.lineWidth = 0.067
    c.fillStyle = '#53a7d3'
    for (let j = 0; j < 2; j++) {
      c.beginPath()
      c.moveTo(1, 1.9)
      c.lineTo(2.6, 1.9)
      c.arc(2.6, 8.5, 6.6, -PI / 2, PI / 2)
      c.lineTo(1, 15.1)
      c.fill()
      c.stroke()
      c.strokeRect(1, 6.05, 5.8, 4.9)
      c.beginPath()
      c.arc(6.8, 8.5, 1.8, 0, 2 * PI)
      c.stroke()
      c.beginPath()
      c.arc(2.6, 8.5, 1.24, -PI / 2, PI / 2)
      c.stroke()
      c.translate(w, 0)
      c.scale(-1, 1)
    }
    c.strokeRect(1, 1, 28, 15)
    c.beginPath()
    c.arc(15, 8.5, 1.8, 0, 2 * PI)
    c.fill()
    c.stroke()
    c.beginPath()
    c.moveTo(15, 1)
    c.lineTo(15, 16)
    c.stroke()
    c.setTransform(1, 0, 0, 1, 0, 0)
    chips(c, W, H, 145000)
  })
  b.flat(x, 0.045, z, w, d, material(map))
  for (const k of [-1, 1]) {
    b.box(x, 0.061, z + (k * d) / 2, w, 0.122, 0.122, 0x38674c)
    b.box(x + (k * w) / 2, 0.061, z, 0.128, 0.122, d, 0x38674c)
  }
  const steel = 0x196261,
    pad = 0x2364a0
  const glass = new T.MeshPhongMaterial({
    color: 0xd0e9ed,
    opacity: 0.56,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  for (const s of [-1, 1]) {
    const bx = x + s * 12.82,
      rx = bx - s * 0.42
    for (const k of [-1, 1]) {
      const p = bx + s * 2.55,
        v = z + k * 0.715
      b.post(p, 1.97, v, 0.113, 3.95, steel)
      b.post(p, 0.93, v, 0.177, 1.81, pad)
      b.post(p, 1.28, v, 0.181, 0.14, 0xf2f3ef)
      b.box(p + s * 0.43, 1.14, v, 0.088, 2.27, 0.09, steel, 0, 0, s * 0.39)
      for (const h of [3.03, 3.88]) b.box(bx + 1.28 * s, h, v, 2.59, 0.068, 0.068, steel)
      boxes.push([p + s * 0.17, v, 0.72, 0.2])
      b.box(bx, 3.47, z + k * 0.918, 0.071, 1.113, 0.06, 0xabb8b7)
      b.box(bx, 3.47 + k * 0.557, z, 0.071, 0.066, 1.9, 0xabb8b7)
      b.box(bx - 0.053 * s, 3.345, z + k * 0.301, 0.02, 0.464, 0.042, 0xf7f7f7)
      b.box(bx - 0.053 * s, 3.345 + k * 0.232, z, 0.021, 0.043, 0.63, 0xf7f7f7)
    }
    b.box(bx + 2.55 * s, 3.31, z, 0.088, 0.089, 1.52, steel)
    b.face(bx, 3.47, z, 1.8, 1.1, glass, PI / 2)
    b.box(bx - s * 0.117, 3.09, z, 0.24, 0.153, 0.202, 0xa3402b)
    for (let i = 0; i < 24; i++) {
      const a = (i * PI) / 12
      b.box(rx + Math.sin(a) * 0.24, 3.115, z + Math.cos(a) * 0.24, 0.067, 0.028, 0.029, 0xc3482b, a)
      if (i % 2) continue
      for (const k of [-1, 1]) {
        const u = a + k * 0.38
        b.box(
          rx + Math.sin(u) * 0.195,
          2.902,
          z + Math.cos(u) * 0.195,
          0.011,
          0.486,
          0.012,
          0xf7f9ed,
          u,
          0.23,
          k * 0.39,
        )
      }
      for (let j = 0; j < 4; j++)
        b.box(
          rx + Math.sin(a) * (0.226 - j * 0.022),
          3.035 - 0.111 * j,
          z + Math.cos(a) * (0.226 - j * 0.022),
          0.122 - 0.01 * j,
          0.012,
          0.011,
          0xf6f5e8,
          a,
        )
    }
  }
  for (const i of [-1, 0, 1]) {
    const u = x + i * 8.1,
      v = 4.4,
      trim = i ? 0xe2c882 : 0x68a8d5
    for (const k of [-1, 1]) {
      b.box(u + 1.42 * k, 1.21, v, 0.185, 2.28, 0.32, trim)
      b.box(u, 1.21 + k * 1.09, v, 2.96, 0.17, 0.34, trim)
    }
    boxes.push([u, v, 3, 0.34])
  }
  for (const u of [149, 184]) {
    b.post(u, 2.05, 6, 0.082, 4.1, 0x808585)
    for (const k of [-1, 1]) {
      b.box(u + k * 0.395, 4.055, 6, 0.82, 0.042, 0.046, 0x717979, 0, 0, -k * 0.33)
      b.post(u + k * 0.77, 3.786, 6, 0.055, 0.36, 0x808585)
      b.post(u + k * 0.77, 3.591, 6, 0.43, 0.09, 0x879591)
      b.add('soft', u + k * 0.77, 3.42, 6, 0.39, 0.39, 0.39, 0xfff4d9)
    }
    boxes.push([u, 6, 0.12, 0.12])
  }
}
