import { panels } from './stairs.js'
import * as T from 'three'
import { material, texture, label, pick, rand } from './kit.js'
export const lit = new T.MeshBasicMaterial({ color: 0xfffef6 })
export const glass = new T.MeshPhongMaterial({
  color: 0x87b8c4,
  transparent: true,
  opacity: 0.24,
  depthWrite: false,
  side: T.DoubleSide,
})
const signs = new Map()
export function sign(text, bg = '#18547a', ratio = 4) {
  const key = [text, bg, ratio].join('/')
  if (!signs.has(key)) signs.set(key, label(text, bg, '#ffffff', ratio))
  return signs.get(key)
}
function surface(size, draw, gloss) {
  const map = texture(512, 512, draw)
  map.wrapS = map.wrapT = T.RepeatWrapping
  const m = new T.MeshPhongMaterial({
    map,
    shininess: gloss,
    specular: gloss ? 0x474747 : 0,
    side: T.DoubleSide,
  })
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      '#include <uv_vertex>\nvMapUv=(instanceMatrix*vec4(position,1.)).xz/' + size.toFixed(2) + ';',
    )
  }
  m.customProgramCacheKey = () => String(size)
  return m
}
export const tile = surface(
  4.8,
  (c) => {
    c.fillStyle = '#a8aeae'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        c.fillStyle = pick(['#c9cecc', '#c7ccca', '#cacece', '#c3c8c7'])
        c.fillRect(i * 64 + 0.6, j * 64 + 0.6, 63, 63)
      }
    for (let i = 0; i < 19000; i++) {
      c.fillStyle = i % 2 ? '#ffffff2b' : '#67635723'
      c.fillRect(rand() * 512, rand() * 512, 1.4, 1)
    }
  },
  42,
)
export const acoustic = surface(
  4.8,
  (c) => {
    c.fillStyle = '#bbbdb7'
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#f7f7ef'
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) c.fillRect(i * 64 + 1, j * 64 + 1, 62.7, 62.7)
    for (let i = 0; i < 14000; i++) {
      c.fillStyle = '#67635733'
      c.fillRect(rand() * 512, rand() * 512, 1.2, 1.7)
    }
  },
  0,
)
export const parquet = surface(
  3.2,
  (c) => {
    c.fillStyle = '#a67c4c'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 24; i++)
      for (let j = -1; j < 3; j++) {
        const x = (j + (i % 3) / 3) * 256,
          y = (i * 512) / 24
        c.fillStyle = pick(['#e4bc85', '#e8c694', '#deb781', '#e7c28d'])
        c.fillRect(x, y, 255, 20.8)
        for (let k = 0; k < 25; k++) {
          c.fillStyle = '#94522110'
          c.fillRect(x + rand() * 150, y + rand() * 20, rand() * 100, 0.84)
        }
      }
  },
  25,
)
export const spines = material(
  texture(1024, 512, (c) => {
    c.fillStyle = '#252c32'
    c.fillRect(0, 0, 1024, 512)
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 1024; ) {
        const w = 7 + Math.floor(rand() * 12),
          y = j * 102.4,
          h = 69 + rand() * 31
        c.fillStyle = pick([
          '#9f4649',
          '#31465c',
          '#e9bb65',
          '#557c76',
          '#f1dfbb',
          '#6199a9',
          '#f9d69e',
          '#f8f6ef',
        ])
        c.fillRect(i, y + 102 - h, w - 1, h)
        c.fillStyle = '#fffffb'
        c.fillRect(i, y + 79, w - 1, 13)
        c.fillStyle = '#1111117f'
        c.fillRect(i + 2, y + 82, w - 5, 2)
        c.fillRect(i + 3, y + 41, w - 6, 3)
        i += w
      }
  }),
)
// Stylized landscape treatment for the English corridor.
export const mural = material(
  texture(1024, 384, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 384)
    g.addColorStop(0, '#5d99c9')
    g.addColorStop(0.7, '#fdf3d5')
    c.fillStyle = g
    c.fillRect(0, 0, 1024, 384)
    c.fillStyle = '#fffbe6'
    c.beginPath()
    c.arc(340, 122, 48, 0, Math.PI * 2)
    c.fill()
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ['#88abaf', '#779886', '#345e65'][j]
      c.beginPath()
      c.moveTo(0, 384)
      for (let i = 0; i <= 1024; i += 12)
        c.lineTo(i, 192 + j * 52 + 47 * Math.sin(i / 103 + j * 6.9) + rand() * 10)
      c.lineTo(1024, 384)
      c.fill()
    }
    for (let i = 0; i < 250; i++) {
      c.fillStyle = pick(['#edb339', '#ffedbe', '#ea8a57'])
      c.beginPath()
      c.arc(rand() * 1024, 302 + rand() * 82, rand() * 4, 0, Math.PI * 2)
      c.fill()
    }
  }),
)

// Bake soft contact shadows only once per floor, including the perimeter.
// A single transparent pass over the floor leaves all stair openings intact.
export function contacts(b, rects, holes, boxes) {
  const map = texture(2048, 1024, (c, w, h) => {
    c.scale(w / 150, h / 75)
    c.translate(2, 65)
    for (const [x, z, dx, dz, a = 0] of boxes) {
      if (x < 0 || x > 146 || z > 0.01 || z < -61) continue
      c.save()
      c.translate(x, z)
      c.rotate(-a)
      const wall = dx < 0.26 || dz < 0.26
      for (let i = 0; i < 7; i++) {
        const d = (i + 1) * (wall ? 0.087 : 0.063)
        c.fillStyle = wall
          ? 'rgba(23,21,22,' + (0.085 - i * 0.012) + ')'
          : 'rgba(29,21,13,' + (0.054 - i * 0.008) + ')'
        c.fillRect(-dx / 2 - d, -dz / 2 - d, dx + d * 2, dz + d * 2)
      }
      c.restore()
    }
  })
  const shade = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  shade.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      '#include <uv_vertex>\nvMapUv=((instanceMatrix*vec4(position,1.)).xz+vec2(2.,65.))/vec2(150.,75.);vMapUv.y=1.-vMapUv.y;',
    )
  }
  for (const rect of rects) for (const [x, z, w, d] of panels(rect, holes)) b.flat(x, 0.031, z, w, d, shade)
}
export const shadedWalls = new T.MeshLambertMaterial({ flatShading: true })
shadedWalls.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec3 vLocal;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nvLocal=(instanceMatrix*vec4(position,1.)).xyz;',
    )
  shader.fragmentShader =
    'varying vec3 vLocal;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
 #include <color_fragment>
 float y = abs(vLocal.y);
 float ao = .68+.32*smoothstep(0.,.85,y);
 float lamp = .5+.5*cos(vLocal.x*1.904-1.34)*cos(vLocal.z*1.93);
 diffuseColor.rgb *= ao*(.92+.115*lamp*smoothstep(1.3,2.8,y));
 `,
    )
}
