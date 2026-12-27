import { grounds, paving } from './grounds.js'
import { pit } from './terrain.js'
import * as T from 'three'
import { Batch, rand, pick, PI, texture, material, frame, label } from './kit.js'
import { paths } from './site.js'
import { panels, hallPit } from './stairs.js'
export function lighting(scene, renderer) {
  const hemi = new T.HemisphereLight(0xe6f3ff, 0xf1dcc0, 1.64)
  const sun = new T.DirectionalLight(0xffefd0, 2.15)
  scene.add(hemi, sun, sun.target)
  sun.target.position.set(96, 0, 0)
  sun.castShadow = true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  Object.assign(sun.shadow.camera, { left: -171, right: 171, top: 157, bottom: -157, near: 5, far: 630 })
  sun.shadow.mapSize.set(4096, 4096)
  sun.shadow.bias = -0.00018
  sun.shadow.normalBias = 0.07
  const sky = new T.Mesh(
    new T.SphereGeometry(960, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new T.Color() },
        horizon: { value: new T.Color() },
        ray: { value: new T.Vector3() },
      },
      vertexShader: `varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 p; uniform vec3 topColor,horizon,ray;
 float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.54);}
 float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 v=normalize(p);float y=max(0.,v.y);
 vec3 c=mix(horizon,topColor,smoothstep(-.04,.34,y));
 vec2 q=v.xz/(y+.02)*1.6;
 float n=0.,a=.5;
 for(int i=0;i<6;i++){n+=a*noise(q);q=q*2.12+4.;a*=.51;}
 c=mix(c,horizon*1.25,smoothstep(.49,.71,n)*smoothstep(.018,.16,y));
 float d=max(0.,dot(v,normalize(ray)));
 c+=vec3(1.,.77,.46)*(pow(d,15.)*.42+pow(d,700.)*1.7);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  scene.add(sky)
  scene.fog = new T.FogExp2(0xc9e2ef, 0.00199)
  const modes = [
    [0x569be3, 0xffecd1, 0xffdfb0, 2.05, 1.5, -230, 155, 112],
    [0x287cd9, 0xbbe1fa, 0xffefcc, 2.12, 1.65, -156, 230, 138],
    [0x877ab3, 0xffc6a1, 0xffb16c, 2.55, 1.12, 240, 97, 70],
    [0x142249, 0x6381a8, 0x98bcff, 0.72, 0.5, 130, 220, -120],
  ]
  function setTime(i) {
    const [top, base, tint, power, ambient, x, y, z] = modes[i],
      u = sky.material.uniforms
    u.topColor.value.set(top)
    u.horizon.value.set(base)
    u.ray.value.set(x, y, z)
    scene.fog.color.set(base)
    sun.position.copy(sun.target.position).add(u.ray.value)
    hemi.intensity = ambient
    sun.intensity = power
    sun.color.set(tint)
    renderer.shadowMap.needsUpdate = true
  }
  setTime(1)
  return { setTime, sky }
}
const green = [0x628f40, 0x729d3f, 0x97b949, 0x4e883e, 0x90ad43, 0xa2ba45]
function slope(x, z) {
  const d = Math.hypot(Math.max(0, Math.abs(x - 114) - 161), Math.max(0, Math.abs(z) - 101))
  const m =
    Math.sin(x * 0.024 + z * 0.009) +
    Math.sin(z * 0.027 + x * 0.015) +
    Math.cos(x * 0.067 - z * 0.043) * 0.32 +
    Math.sin(x * 0.13 + z * 0.096) * 0.13
  return (
    -0.11 +
    Math.min(1, d / 52) * (Math.min(66, d * 0.215) + m * Math.min(d * 0.1, 12) + Math.sin(d * 0.029) * 7)
  )
}
function hills(scene) {
  const g = new T.PlaneGeometry(1460, 1460, 244, 244)
  g.rotateX(-PI / 2)
  g.translate(100, 0, 0)
  const p = g.attributes.position,
    colors = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      h = slope(x, z)
    p.setY(i, x > -7 && x < 27 && z < -18 && z > -53 ? -7 : x > 33 && x < 156 && z > 5 && z < 85 ? -2.7 : h)
    const c = new T.Color(0x609749)
      .lerp(new T.Color(0x285c54), Math.min(1, Math.max(0, h / 80)))
      .multiplyScalar(0.82 + 0.28 * rand())
    colors.push(...c.toArray())
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }))
  m.receiveShadow = true
  scene.add(m)
  const b = new Batch(scene)
  for (let i = 0; i < 16000; i++) {
    const x = rand() * 850 - 317,
      z = rand() * 790 - 395
    if ((x > -18 && x < 268 && z > -91 && z < 107) || (x < -14 && Math.abs(z - 38) < 7)) continue
    const y = slope(x, z),
      s = 4 + rand() * 9
    const c = new T.Color(pick([0x528443, 0x397c40, 0x649644, 0x477d48, 0x386e48, 0x588948])).lerp(
      new T.Color(0x285962),
      Math.min(0.85, Math.max(0, y / 75)),
    )
    b.add(
      rand() < 0.19 ? 'pine' : 'ball',
      x,
      y + s * 0.24,
      z,
      s,
      s * (0.8 + rand() * 0.6),
      s,
      c,
      rand() * 6,
      0,
      0,
      false,
    )
  }
  b.flush()
}
export function environment(scene, colliders) {
  hills(scene)
  const b = new Batch(scene)
  function tree(x, z, h = 4 + rand() * 3, pink = false) {
    const s = h * 0.67,
      c = pick(pink ? [0xf4b1ac, 0xf5c5bf, 0xffd7ca] : green)
    b.post(x, h * 0.29, z, h * 0.057, h * 0.58, 0x745039)
    b.ao(x, z, s * 1.7, s * 1.4, 0.065)
    for (let j = 0; j < 5; j++) {
      const r = j * 1.57,
        sz = (0.61 + rand() * 0.26) * s
      b.add(
        'ball',
        x + (j ? Math.cos(r) * s * 0.263 : 0),
        h * (j ? 0.58 + rand() * 0.13 : 0.82),
        z + (j ? Math.sin(r) * s * 0.269 : 0),
        sz,
        sz * 1.13,
        sz,
        new T.Color(c).multiplyScalar(0.8 + rand() * 0.29),
        r,
        rand(),
      )
    }
    colliders.push([x, z, 0.36, 0.36])
  }
  const cut = [hallPit, pit],
    pavers = paving('walk'),
    asphalt = paving('road')
  for (const [x, z, w, d] of panels([108, 0, 342, 204], cut)) b.flat(x, -0.04, z, w, d, 0x91b95c)
  for (const [x, z, w, d] of panels([95, -9, 227, 127], cut)) b.flat(x, -0.029, z, w, d, pavers)
  for (const [x, z, w, d] of panels([122, 46, 177, 67], cut)) b.flat(x, -0.022, z, w, d, pavers)
  for (const path of paths) {
    for (let j = 0; j < path.length; j++) {
      const [x, z] = path[j]
      if (j) {
        const [u, v] = path[j - 1],
          len = Math.hypot(u - x, v - z),
          a = Math.atan2(v - z, x - u)
        b.flat((x + u) / 2, 0.008, (z + v) / 2, len, 6.8, asphalt, a)
        if (j > 1 && j < 7)
          for (const k of [-1, 1]) {
            b.box(
              (x + u) / 2 + 3.43 * k * Math.sin(a) + (j === 2 ? 3 * Math.cos(a) : 0),
              0.028,
              (z + v) / 2 + 3.43 * k * Math.cos(a) - (j === 2 ? 3 * Math.sin(a) : 0),
              j === 2 ? len - 6 : len,
              0.082,
              0.149,
              0xbcb4a6,
              a,
            )
          }
      }
      b.post(x, -0.023, z, 6.79, 0.058, 0x777978)
    }
  }
  for (let z of [2.35, 8.48, 10.4]) b.flat(84, 0.002, z, 135, 0.16, 0x999891)
  for (let i = 0; i < 23; i++) b.flat(23 + i * 5.64, 0.003, 6.39, 0.38, 7.94, 0x98948e)
  for (const x of [51, 112]) b.flat(x, 0.012, 5.8, 5.45, 11.56, pavers)
  for (const x of [34, 56, 72, 104, 129])
    for (const k of [-1, 1]) b.flat(x + k * 0.35, 0.01, 6.9, 0.08, 1.75, 0xbdb6a7)
  for (const [x, z, w, d] of [
    [32, -36, 18, 37],
    [72, -36, 22, 37],
    [109, -31, 13, 24],
    [24, 17, 14, 12],
    [24, 54, 14, 17],
    [187, 51, 10, 31],
    [34, 30, 7, 13],
  ]) {
    b.box(x, 0.05, z, w, 0.16, d, 0x96b958)
    for (let j = 0; j < (w * d) / 95; j++)
      tree(x + (rand() - 0.5) * w * 0.88, z + (rand() - 0.5) * d * 0.85, 4 + rand() * 3, rand() < 0.15)
  }
  for (let i = 0; i < 38; i++) tree(i * 7 - 6, -75 - rand() * 11, 6 + rand() * 5)
  for (let i = 0; i < 28; i++) tree(i * 7 + 28, 90 + rand() * 3, 5 + rand() * 4, i % 8 === 2)
  for (let i = 0; i < 19; i++) tree(-16, -62 + i * 5, 6 + rand() * 3)
  for (let i = 0; i < 11; i++) tree(202, 78 - i * 5, 5 + rand() * 3)
  for (let i = 0; i < 12; i++) tree(260, -71 + i * 6, 5 + rand() * 3)
  for (const x of [27, 36, 62, 74, 121, 139]) tree(x, 10.85, 4 + rand() * 2, x === 27 || x === 74)
  for (let i = 0; i < 9; i++) tree(29, 38 + i * 3.8, 4 + rand() * 2, i % 4 === 0)
  for (let i = 0; i < 7; i++) tree(151, 31 + i * 6, 4.4 + rand())
  for (let i = 0; i < 5; i++) tree(59 + i * 14, 78, 4.6, i % 3 === 0)
  for (let x = 5; x < 144; x += 7) {
    if (x < 11 || (x > 41 && x < 62) || (x > 105 && x < 122)) continue
    b.box(x, 0.24, 1.3, 6, 0.46, 1.4, 0xddd5c6)
    for (let i = 0; i < 8; i++) b.add('ball', x - 2.5 + i * 0.71, 0.8, 1.3, 1.3, 1, 1.3, pick(green))
  }
  for (let x = 10; x < 183; x += 14) {
    if (x === 52 || x > 145) continue
    for (let z of [2.5, 79]) {
      b.post(x, 2, z, 0.1, 4, 0x3c4852)
      b.post(x, 4.12, z, 0.4, 0.36, 0xfff4ce)
      b.post(x, 4.35, z, 0.55, 0.09, 0x354955)
    }
  }
  const gate = frame(b, 17, 34, -0.79)
  for (const u of [-6, -3.94, 3.94, 6])
    for (const v of [-1.46, 1.46]) {
      const [x, z] = gate.xy(u, v)
      b.post(x, 2.32, z, 0.37, 4.65, 0xd6d2c7)
      colliders.push([x, z, 0.38, 0.38])
    }
  gate.box(0, 4.86, 0, 15.6, 0.57, 5.55, 0x703e32)
  gate.box(0, 4.56, 0, 15.34, 0.051, 5.27, 0x482e28)
  gate.box(10.9, 1.38, 0, 8.32, 2.76, 0.75, 0x565757)
  gate.box(7.11, 2.35, 0, 0.98, 4.69, 1.37, 0x66362e)
  gate.face(11.3, 1.68, 0.391, 6.3, 0.93, label('한민고등학교', null, 'white', 6))
  gate.box(-5, 1.38, 0, 1.99, 2.76, 2.26, 0xa5a69e)
  gate.box(-5, 1.93, 0, 2.05, 0.96, 2.31, 0x344553)
  for (const u of [-5, 11]) {
    const [x, z] = gate.xy(u, 0)
    colliders.push([x, z, u === 11 ? 8 : 2, 1.9, -0.79])
  }
  grounds(b, colliders)
  for (let x = 4; x < 142; x += 4.25) {
    if ((x > 40 && x < 61) || (x > 112 && x < 120)) continue
    b.ao(x, -0.1, 10, 3.9, 0.03)
  }
  for (let [x, z, w, d] of [
    [11, 10, 18, 4],
    [21, 16, 12, 7],
    [9, 47, 15, 4],

    [191, 46, 2, 21],
  ]) {
    b.box(x, 0.055, z, w, 0.17, d, 0x89af50)
    for (let j = 0; j < Math.round((w * d) / 39); j++)
      tree(x + (rand() - 0.5) * w, z + (rand() - 0.5) * d, 3.8 + rand() * 3, j % 4 === 1)
    for (let j = 0; j < Math.round(w / 1.2); j++)
      b.add('ball', x - w / 2 + 0.6 + j * 1.2, 0.61, z + d / 2, 1.7, 1.33, 1.5, pick(green))
  }
  for (let j = 0; j < 6; j++) tree(150 + rand() * 5, -9 - rand() * 10, 4 + rand() * 3)
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * PI * 2
    tree(224 + 16 * Math.sin(a), -47 + 10 * Math.cos(a), 4.5 + rand() * 3, i % 5 === 0)
  }
  for (let x of [80]) {
    for (let i = -3; i <= 3; i++) b.post(x + i * 2, 1.4, 78.7, 0.1, 2.8, 0x624a39)
    for (let j = 0; j < 28; j++) b.box(x - 6.6 + j * 0.49, 2.9, 78.7, 0.3, 0.24, 3.3, 0xa55b38)
    for (let j of [-1, 1]) b.box(x, 2.74, 78.7 + j, 13.7, 0.21, 0.21, 0x6d4536)
  }
  b.flush()
}
