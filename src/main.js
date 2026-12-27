import '@fontsource-variable/noto-sans-kr'
import './style.css'
import * as T from 'three'
import {
  createElement,
  Orbit,
  Footprints,
  Sun,
  ChevronDown,
  Maximize,
  Minimize,
  Expand,
  ShoppingBasket,
  MapPin,
  Plus,
  Minus,
  Scan,
  X,
  CircleHelp,
  School,
  Goal,
  Volleyball,
  BedDouble,
  Landmark,
  BookOpen,
  DoorOpen,
  Pencil,
  Sunset,
  Sunrise,
  Moon,
  Mouse,
  Move,
  MousePointerClick,
  Rotate3d,
  Map as MapIcon,
} from 'lucide'
import { environment, lighting } from './environment.js'
import { architecture, lightWindows } from './architecture.js'
import { interior } from './interiors.js'
import { levels, sites, inside, blocked } from './site.js'
import { makeInterior, interiorMap } from './dormRooms.js'
import { move, localPoint } from './site.js'
import { inShop, dormDoors, fromDoor } from './approach.js'
import { groundY, outdoorName } from './terrain.js'
import { walk, stairs } from './stairs.js'
import { drawMap } from './map.js'
const $ = (s) => document.querySelector(s)
const icons = {
  Orbit,
  Footprints,
  Sun,
  ChevronDown,
  Maximize,
  Minimize,
  Expand,
  ShoppingBasket,
  MapPin,
  Plus,
  Minus,
  Scan,
  X,
  CircleHelp,
  School,
  Goal,
  Volleyball,
  BedDouble,
  Landmark,
  BookOpen,
  DoorOpen,
  Pencil,
  Sunset,
  Sunrise,
  Moon,
  Mouse,
  Move,
  MousePointerClick,
  Rotate3d,
  MapIcon,
}
function icon(s) {
  return createElement(icons[s]).outerHTML
}
document.querySelectorAll('[data-i]').forEach((e) => (e.outerHTML = icon(e.dataset.i)))
const canvas = $('#scene'),
  mini = $('#map canvas'),
  modal = $('#modal'),
  hints = $('#hints')
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(45, 1, 0.15, 1140)
let renderer
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
} catch (err) {
  $('#loading').textContent =
    'WebGL 2를 시작할 수 없습니다. Chrome 또는 Edge에서 그래픽 가속을 켜고 다시 열어 주세요.'
  throw err
}
const { sky, setTime } = lighting(scene, renderer)
const fill = new T.AmbientLight(0xfff9f0, 0)
scene.add(fill)
const bounce = new T.PointLight(0xffefdc, 0, 16, 1.5)
scene.add(bounce)
const boxes = [[], [], [], []],
  outside = boxes[0]
environment(scene, outside)
architecture(scene, boxes, outside)
outside.push([-28, 0, 1, 202], [266, 0, 1, 202], [120, -91, 300, 1], [120, 95, 300, 1])
const rooms = boxes.map((list, f) => interior(scene, f, list))
const clamp = T.MathUtils.clamp,
  keys = new Set()
let dirty = true,
  walking = false,
  labels = true,
  last = 0,
  spawn = 0,
  at = null
const initial = () => ({
  x: 95,
  z: 14,
  a: -0.239,
  p: innerWidth < 680 ? 0.46 : 0.329,
  r: 174 * Math.max(0.85, 1.69 / Math.max(0.67, innerWidth / innerHeight)),
})
const orbit = initial(),
  player = { x: 49, z: 10, a: 0, p: 0, f: 0, y: 0, core: null }
function button(parent, html, fn, cls = '') {
  const el = document.createElement('button')
  el.innerHTML = html
  el.onclick = fn
  el.className = cls
  parent.append(el)
  return el
}
const interiors = {}
let tour = null,
  doorIndex = -1
const nav = document.createElement('div')
nav.id = 'dormnav'
document.body.append(nav)
const visit = button(nav, '', () => enterDorm(doorIndex))
const switchRooms = button(nav, '', () =>
  enterDorm(doorIndex, tour.kind === 'study' ? 'room' : 'study', true),
)
const leave = button(nav, '밖으로', leaveDorm)
function enterDorm(i, kind = i === 2 ? 'study' : 'room', direct = false) {
  doorIndex = i
  tour = interiors[kind] ??= makeInterior(kind)
  const hall = kind === 'study'
  const [x, z, a, p] = direct
    ? hall
      ? [0, -1.08, 0, -0.1]
      : [0, -3.22, 0, -0.153]
    : hall
      ? [-5.95, 1.47, -Math.PI / 2, 0]
      : [0, 1.85, 0, -0.04]
  Object.assign(player, { x, z, a, p, y: 0, f: 0, core: null })
  dirty = true
}
function leaveDorm() {
  const [x, z, a] = fromDoor(dormDoors[doorIndex], 2.5)
  Object.assign(player, { x, z, a: a + Math.PI, p: 0, y: groundY(x, z) })
  tour = null
  keys.clear()
  dirty = true
}
function nearDoor(p, max) {
  return dormDoors.findIndex(({ x, z, a, y }) => {
    const [u, v] = localPoint(p.x, p.z, [x, z, 0, 0, a])
    return Math.abs(p.y - y) < 0.12 && Math.abs(u) < 1.16 && v > 0 && v < max
  })
}
function showDormNav() {
  if (!tour) doorIndex = walking ? nearDoor(player, 4.6) : -1
  nav.hidden = doorIndex < 0
  if (nav.hidden) return
  visit.hidden = !!tour
  switchRooms.hidden = leave.hidden = !tour
  if (tour) switchRooms.textContent = tour.kind === 'study' ? '4인실 예시' : '면학실 예시'
  else visit.textContent = dormDoors[doorIndex].name + ' 들어가기' + (doorIndex === 2 ? '' : ' · 위치 추정')
}
const pinnedSites = sites.filter((s) => s.pin)
const pins = pinnedSites.map((s) => {
  const i = sites.indexOf(s)
  const e = button($('#pins'), '<b>' + icon(s.icon) + '</b>' + s.name, () => go(i), 'pin')
  e.title = s.name + '에서 걷기'
  return e
})
const floors = rooms.map((_, i) => button($('#floors'), i + 1 + '층', () => changeFloor(i)))
function changeFloor(f) {
  if (tour || !walking || !inside(player.x, player.z, player.f) || f === player.f) return
  Object.assign(player, { x: 51, z: -11, a: -Math.PI / 2, p: 0, f, y: levels[f], core: null })
  dirty = true
}
const times = [
  ['아침', '08:00', 'Sunrise'],
  ['오후', '14:00', 'Sun'],
  ['노을', '18:00', 'Sunset'],
  ['밤', '21:00', 'Moon'],
]
times.forEach(([name, time, ic], i) =>
  button(
    $('#times'),
    icon(ic) + name + '<span>' + time + '</span>',
    () => {
      setTime(i)
      lightWindows(i)
      $('#times').hidden = true
      $('#time').innerHTML = icon(ic) + '<span>' + time + '</span>' + icon('ChevronDown')
      Array.from($('#times').children).forEach((el, j) => el.classList.toggle('active', i === j))
      dirty = true
    },
    i === 1 ? 'active' : '',
  ),
)
$('#time').onclick = () => ($('#times').hidden = !$('#times').hidden)
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('#time,#times')) $('#times').hidden = true
})
$('#full').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
document.onfullscreenchange = () =>
  ($('#full').innerHTML = icon(document.fullscreenElement ? 'Minimize' : 'Maximize'))
function close() {
  modal.close()
  keys.clear()
}
$('.modalHead button').onclick = close
modal.onclick = (e) => {
  const r = modal.getBoundingClientRect()
  if (
    e.target === modal &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    close()
}
function show(map) {
  if (modal.open) {
    close()
    return
  }
  keys.clear()
  $('h2').textContent = map ? '캠퍼스 지도' : '조작 방법'
  const box = $('#content')
  modal.classList.toggle('directory', map)
  const indoorMap = !tour && walking && inside(player.x, player.z, player.f)
  if (map) {
    if (indoorMap) $('h2').textContent = '교사동 ' + (player.f + 1) + '층'
    box.innerHTML =
      '<canvas width="640" height="410"></canvas><div class="places"></div><p>장소를 선택하면 해당 지점에서 걷기를 시작합니다.</p>'
    const pos = tour ? dormDoors[doorIndex] : walking ? player : orbit
    if (tour)
      box.lastChild.textContent =
        '지도에는 들어온 출입구가 표시됩니다. 기숙사 내부는 공개 자료로 재구성한 예시입니다.'
    if (indoorMap) {
      box.firstChild.width = 1600
      box.firstChild.height = 820
    }
    drawMap(box.firstChild, pos.x, pos.z, pos.a, player.f, indoorMap)
    if (indoorMap)
      box.lastChild.textContent = '주황색은 걸어서 이동할 수 있는 계단입니다. 숫자는 도면의 계단 번호입니다.'
    sites.forEach((s, i) =>
      button(
        $('.places'),
        icon(s.icon) +
          s.name +
          (inside(s.start[0], s.start[1], s.start[3]) ? '<small>' + (s.start[3] + 1) + '층</small>' : ''),
        () => go(i),
      ),
    )
  } else {
    box.innerHTML =
      '<dl><dt>조감도</dt><dd>드래그로 회전 · 휠로 확대 및 축소<br>오른쪽 드래그로 중심 이동</dd><dt>장소 이동</dt><dd>장소 이름이나 왼쪽 아래 지도 선택</dd><dt>걷기</dt><dd>W A S D 또는 방향키로 이동<br>드래그로 시선 조절 · Shift로 달리기</dd><dt>층 이동</dt><dd>계단을 따라 걸어 올라가고 계단참에서 돌아서세요. M 지도에서 주황색 표시를 찾을 수 있습니다.<br>1~4 키 또는 층 버튼으로 중앙 복도로 바로 이동</dd><dt>단축키</dt><dd>M 지도 · R 시점 초기화<br>Esc 조감도로 복귀</dd><dt>터치</dt><dd>한 손가락으로 회전 · 두 손가락으로 확대 및 축소 · 화살표로 걷기</dd></dl><p>도면과 공개 사진을 바탕으로 재구성한 탐방용 모델입니다. 공간 이름은 도면 기준이며 가구와 마감은 영상에 따라 근사했습니다. 마루재는 계단과 보행 경사로로, 매점은 HANMIN 화단 왼쪽 아름재 쪽 길로 들어가세요. 기숙사 문 가까이 걸어가면 실내로 이동합니다. 마루재 현관에서 왼쪽으로 돌면 면학실입니다. 양쪽 윗문 위치는 추정이며 호실과 아름재 면학실은 실제 층별 배치가 확인되지 않아 예시로 연결했습니다.</p>'
  }
  modal.showModal()
  modal.scrollTop = 0
}
$('#map').onclick = () => show(true)
$('#help').onclick = () => show(false)
function setMode(v) {
  if (tour) leaveDorm()
  walking = v
  keys.clear()
  dirty = true
  at = null
  document.body.classList.toggle('walk', v)
  $('#walk').classList.toggle('active', v)
  $('#aerial').classList.toggle('active', !v)
  $('#cross').hidden = !v
  $('#touch').hidden = !v || (!matchMedia('(pointer:coarse)').matches && innerWidth > 760)
  hints.innerHTML = (
    v
      ? [
          '<kbd>W A S D</kbd> 이동',
          icon('Mouse') + '드래그로 시선 조절',
          '<kbd>Shift</kbd> 달리기',
          '<kbd>Esc</kbd> 조감도',
        ]
      : [
          icon('Rotate3d') + '드래그로 회전',
          icon('Mouse') + '휠로 확대·축소',
          icon('MousePointerClick') + '장소 선택',
        ]
  )
    .map((t) => '<span>' + t + '</span>')
    .join('<em></em>')
}
function go(i) {
  close()
  const [x, z, a, f, p] = sites[i].start
  spawn = i
  Object.assign(player, {
    x,
    z,
    a,
    f,
    y: f ? levels[f] : groundY(x, z),
    core: null,
    p: p ?? (i === 7 ? -0.12 : 0),
  })
  tour = null
  setMode(true)
  if (sites[i].tour) enterDorm(...sites[i].tour, true)
}
$('#walk').onclick = () => {
  if (!walking) setMode(true)
}
$('#aerial').onclick = () => setMode(false)
$('#labels').onclick = () => {
  $('#labels').setAttribute('aria-pressed', String((labels = !labels)))
  dirty = true
}
function zoom(m) {
  orbit.r = clamp(orbit.r * m, 35, 475)
  dirty = true
}
$('#plus').onclick = () => zoom(0.82)
$('#minus').onclick = () => zoom(1 / 0.82)
$('#reset').onclick = () => {
  if (walking) go(spawn)
  else {
    Object.assign(orbit, initial())
    dirty = true
  }
}
function resize() {
  camera.aspect = innerWidth / innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7, 2100 / innerWidth))
  renderer.setSize(innerWidth, innerHeight, false)
  dirty = true
}
window.onresize = () => {
  resize()
  $('#touch').hidden = !walking || (!matchMedia('(pointer:coarse)').matches && innerWidth > 760)
}
resize()
setMode(false)
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (e.code === 'KeyM' && !e.repeat) {
    show(true)
    return
  }
  if (modal.open) return
  if (e.code === 'Escape') {
    if (!$('#times').hidden) $('#times').hidden = true
    else setMode(false)
  }
  if (e.code === 'KeyR') $('#reset').click()
  if (e.key >= '1' && e.key <= '4' && e.key.length === 1) changeFloor(Number(e.key) - 1)
  keys.add(e.code)
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => {
  keys.clear()
  touches.clear()
})
document.querySelectorAll('#touch button').forEach((e) => {
  e.onpointerdown = (ev) => {
    e.setPointerCapture(ev.pointerId)
    keys.add(e.dataset.key)
  }
  e.onlostpointercapture = () => keys.delete(e.dataset.key)
})
const touches = new Map()
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onwheel = (e) => {
  e.preventDefault()
  if (!walking) zoom(Math.exp(e.deltaY * 0.0012))
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  touches.set(e.pointerId, [e.clientX, e.clientY])
}
canvas.onlostpointercapture = (e) => touches.delete(e.pointerId)
canvas.onpointermove = (e) => {
  const prev = touches.get(e.pointerId)
  if (!prev) return
  const dx = e.clientX - prev[0],
    dy = e.clientY - prev[1]
  if (touches.size === 2 && !walking) {
    const [x, y] = [...touches].find(([id]) => id !== e.pointerId)[1]
    zoom(
      Math.max(1, Math.hypot(prev[0] - x, prev[1] - y)) /
        Math.max(1, Math.hypot(e.clientX - x, e.clientY - y)),
    )
  } else if (walking) {
    player.a -= dx * 0.0045
    player.p = clamp(player.p - dy * 0.0045, -1.47, 1.47)
  } else if (e.buttons === 2 || e.shiftKey) {
    const c = Math.cos(orbit.a),
      s = Math.sin(orbit.a),
      k = orbit.r / innerHeight
    orbit.x = clamp(orbit.x - (dx * c + dy * s) * k, 0, 226)
    orbit.z = clamp(orbit.z - (dy * c - dx * s) * k, -64, 72)
  } else {
    orbit.a -= dx * 0.005
    orbit.p = clamp(orbit.p + dy * 0.004, 0.15, 1.48)
  }
  touches.set(e.pointerId, [e.clientX, e.clientY])
  dirty = true
}
function tick(dt) {
  if (!walking || !keys.size) return
  const has = (a, b) => +(keys.has(a) || keys.has(b))
  const right = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft'),
    forward = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown')
  if (!(right || forward)) return
  const d = ((has('ShiftLeft', 'ShiftRight') ? 9 : 4.4) * dt) / Math.hypot(right, forward)
  const c = Math.cos(player.a),
    s = Math.sin(player.a)
  const dx = (right * c - forward * s) * d,
    dz = (-right * s - forward * c) * d
  if (tour) {
    move(player, dx, dz, tour.boxes, tour.radius)
    // Leave a full movement substep between the trigger and the solid door.
    const atExit =
      tour.kind === 'study' ? player.z > 0 && player.x < -6.3 : player.z > 2 && Math.abs(player.x) < 1.15
    if (atExit) leaveDorm()
  } else {
    walk(player, dx, dz, boxes)
    const i = nearDoor(player, 1.39)
    if (i >= 0 && dx * Math.sin(dormDoors[i].a) + dz * Math.cos(dormDoors[i].a) < -0.001) enterDorm(i)
  }
  dirty = true
}
function projectPins() {
  const used = []
  pins.forEach((e, i) => {
    const pos = new T.Vector3(...pinnedSites[i].pin).project(camera)
    const x = ((pos.x + 1) * innerWidth) / 2,
      y = ((1 - pos.y) * innerHeight) / 2
    const hidden =
      walking ||
      !labels ||
      Math.abs(pos.z) > 1 ||
      x < 52 ||
      x > innerWidth - 52 ||
      y < (innerWidth < 680 ? 161 : 120) ||
      y > innerHeight - 24 ||
      used.some(([a, b]) => Math.abs(a - x) < 112 && Math.abs(b - y) < 62)
    e.hidden = hidden
    if (!hidden) {
      used.push([x, y])
      e.style.left = x + 'px'
      e.style.top = y + 'px'
    }
  })
}
function render() {
  let indoor = false
  if (walking) {
    const { x, z, a, p, f } = player
    indoor = !tour && inside(x, z, f)
    camera.fov = 72
    camera.near = 0.055
    camera.position.set(x, player.y + 1.64, z)
    camera.rotation.set(p, a, 0, 'YXZ')
    const name = tour
      ? dormDoors[doorIndex].name +
        ' · ' +
        (z > 0
          ? '복도 예시'
          : tour.kind === 'room'
            ? '4인실 예시'
            : doorIndex === 0
              ? '면학실 예시'
              : '1층 면학실')
      : indoor
        ? player.core
          ? (typeof player.core.id === 'number' ? '계단실 ' + player.core.id : player.core.id) +
            ' · ' +
            (player.core.lower + 1) +
            '층 ↔ ' +
            (player.core.upper + 1) +
            '층' +
            (player.core.t === 0.5 && player.core.id !== '규장각' ? ' · 계단참' : '')
          : '교사동 · ' + (f + 1) + '층'
        : outdoorName(x, z)
          ? outdoorName(x, z)
          : x > 155 && z < 13
            ? '기숙사 앞'
            : x > 140 && z > 20
              ? '다목적강당 앞'
              : x < 28 && z > 20
                ? '한얼문'
                : '교정'
    if (at !== name || player.core) {
      at = name
      $('#status').innerHTML = icon('MapPin') + name
      floors.forEach((e, j) => e.classList.toggle('active', f === j))
    }
  } else {
    const { x, z, a, p, r } = orbit
    camera.fov = 44
    camera.near = 0.45
    camera.position.set(
      x + Math.sin(a) * Math.cos(p) * r,
      4 + Math.sin(p) * r,
      z + Math.cos(a) * Math.cos(p) * r,
    )
    camera.lookAt(x, 4, z)
  }
  const nearby = new Set()
  if (indoor)
    for (const s of stairs) {
      if (Math.hypot(s.x - player.x, s.z - player.z) < 10 && player.f >= s.lo && player.f <= s.hi) {
        if (player.f > s.lo) nearby.add(player.f - 1)
        if (player.f < s.hi) nearby.add(player.f + 1)
      }
    }
  rooms.forEach(
    (m, i) =>
      (m.visible =
        walking &&
        (player.f === i || nearby.has(i)) &&
        (indoor || (player.z < 16 && player.z > -69 && player.x > -12 && player.x < 156))),
  )
  $('#floors').hidden = !indoor
  $('#status').hidden = !walking
  bounce.position.copy(camera.position)
  bounce.position.y += 1.12
  const shopping = walking && inShop(player.x, player.z)
  bounce.intensity = indoor || shopping ? 3.2 : 0
  fill.intensity = indoor || shopping ? 1.13 : 0
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  sky.position.copy(camera.position)
  projectPins()
  const v = walking ? player : orbit
  showDormNav()
  if (tour) {
    interiorMap(mini, tour, player)
    tour.fill.position.copy(camera.position)
    tour.fill.position.y += 0.57
  } else drawMap(mini, v.x, v.z, v.a, player.f, indoor)
  renderer.render(tour?.scene ?? scene, camera)
  dirty = false
}
function loop(t) {
  const dt = Math.min(0.1, (t - last) / 1000)
  last = t
  tick(dt)
  if (dirty) render()
  requestAnimationFrame(loop)
}
for (const {
  name,
  start: [x, z, , f],
} of sites)
  if (blocked(x, z, boxes[f])) console.warn('이동 지점 겹침', name)
render()
$('#loading').remove()
requestAnimationFrame(loop)
