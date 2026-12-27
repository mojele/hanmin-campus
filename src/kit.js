import * as T from 'three'
import { seeded } from './site.js'
export const rand = seeded(572)
export const pick = (a) => a[Math.floor(rand() * a.length)]
export const PI = Math.PI
const geo = {
  box: new T.BoxGeometry(),
  ball: new T.DodecahedronGeometry(0.5, 0),
  pine: new T.ConeGeometry(0.5, 1, 8),
  cylinder: new T.CylinderGeometry(0.5, 0.5, 1, 20),
  quad: new T.PlaneGeometry(),
  soft: new T.IcosahedronGeometry(0.5, 1),
}
const colorMat = new T.MeshLambertMaterial({ flatShading: true })
export function texture(w, h, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}
export function material(map, opt = {}) {
  return new T.MeshLambertMaterial({ map, ...opt })
}
const shade = new T.MeshBasicMaterial({
  map: texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#141a28a0')
    g.addColorStop(0.6, '#131f383e')
    g.addColorStop(1, '#10183700')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  }),
  transparent: true,
  depthWrite: false,
})
export class Batch {
  constructor(parent) {
    this.root = new T.Group()
    parent.add(this.root)
    this.items = new Map()
  }
  add(type, x, y, z, w, h, d, color, a = 0, tilt = 0, roll = 0, shadow = true) {
    const mat = color.isMaterial ? color : colorMat
    const key = type + mat.uuid + shadow
    if (!this.items.has(key)) this.items.set(key, { type, mat, shadow, values: [] })
    this.items.get(key).values.push([x, y, z, w, h, d, color, a, tilt, roll])
  }
  box(...args) {
    this.add('box', ...args)
  }
  post(x, y, z, w, h, c) {
    this.add('cylinder', x, y, z, w, h, w, c)
  }
  face(x, y, z, w, h, c, a = 0, tilt = 0) {
    this.add('quad', x, y, z, w, h, 1, c, a, tilt, 0, false)
  }
  flat(x, y, z, w, h, c, a = 0) {
    this.face(x, y, z, w, h, c, a, -PI / 2)
  }
  ao(x, z, w, h, y = 0.055) {
    this.flat(x, y, z, w, h, shade)
  }
  line(x, z, u, v, y, w, h, c) {
    this.box((x + u) / 2, y, (z + v) / 2, Math.hypot(x - u, z - v) + 0.03, h, w, c, Math.atan2(z - v, u - x))
  }
  flush(cellSize = 0) {
    // Keep dense interior furniture in spatial batches for frustum culling.
    if (cellSize)
      for (const [key, item] of [...this.items]) {
        if (item.values.length < 450) continue
        this.items.delete(key)
        for (const value of item.values) {
          const cell = key + '@' + Math.floor(value[0] / cellSize) + ',' + Math.floor(value[2] / cellSize)
          if (!this.items.has(cell)) this.items.set(cell, { ...item, values: [] })
          this.items.get(cell).values.push(value)
        }
      }
    const o = new T.Object3D(),
      col = new T.Color()
    for (const { type, mat, shadow, values } of this.items.values()) {
      const mesh = new T.InstancedMesh(geo[type], mat, values.length)
      mesh.castShadow = shadow
      mesh.receiveShadow = mat !== shade
      values.forEach(([x, y, z, w, h, d, c, a, tilt, roll], i) => {
        o.position.set(x, y, z)
        o.rotation.set(tilt, a, roll, 'YXZ')
        o.scale.set(w, h, d)
        o.updateMatrix()
        mesh.setMatrixAt(i, o.matrix)
        if (!c.isMaterial) mesh.setColorAt(i, col.set(c))
      })
      this.root.add(mesh)
    }
    this.items.clear()
    return this.root
  }
}
export function label(str, bg = '#233d56', fg = '#ffffff', ratio = 5) {
  return material(
    texture(128 * ratio, 128, (c, w, h) => {
      if (bg) {
        c.fillStyle = bg
        c.fillRect(0, 0, w, h)
      }
      c.fillStyle = fg
      c.font = 'bold 85px "Malgun Gothic",sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(str, w / 2, h * 0.52, w * 0.94)
    }),
    { alphaTest: 0.4 },
  )
}
export function frame(b, x, z, a) {
  const xy = (u, v) => [x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v]
  function draw(type, u, y, v, w, h, d, c, angle = 0, tilt = 0) {
    const [xx, zz] = xy(u, v)
    if (type === 'face') b.face(xx, y, zz, w, h, c, a + angle, tilt)
    else b.box(xx, y, zz, w, h, d, c, a + angle, tilt)
  }
  return {
    box: (...args) => draw('box', ...args),
    face: (u, y, v, w, h, c, ang = 0) => draw('face', u, y, v, w, h, 1, c, ang),
    xy,
  }
}
