// Site plan axes in metres. The curved driveway follows an arc then a tangent.
// Distances, landing heights and step count are estimates from the tour.
export const landing = 1.65,
  steps = 11,
  run = 3.52
const halfPi = Math.PI / 2
const first = Math.asin(12 / 31),
  bend = 31 * (halfPi - first)
export const arcLength = bend
export const driveLength = bend + 12.6,
  driveWidth = 4.6
export function onDrive(s, offset = 0) {
  const a = first + Math.min(s, bend) / 31
  return [171 + (31 + offset) * Math.sin(a), -34.4 + (31 + offset) * Math.cos(a) - Math.max(0, s - bend)]
}
export const driveLevel = (s) => 5.1 * Math.min(1, Math.max(0, s / bend))
function station(x, z) {
  if (z < -34.4 || z > 1 || x < 181 || x > 204.31) return null
  const distance = Math.hypot(x - 171, z + 34.4)
  const s = 31 * (Math.atan2(x - 171, z + 34.4) - first)
  if (s >= -1e-6 && Math.abs(distance - 31) <= driveWidth / 2) return s
  return null
}
export const shopAngle = -Math.atan2(4, 3),
  shopY = 1.2
export const shopPoint = (u, v) => [186 + 0.6 * u - 0.8 * v, -29 + 0.8 * u + 0.6 * v]
export function shopUV(x, z) {
  return [0.6 * (x - 186) + 0.8 * (z + 29), -0.8 * (x - 186) + 0.6 * (z + 29)]
}
// Back wall meets the stair landing and follows the inside curb at its east end.
const [cu, cv] = shopUV(171, -34.4)
export const shopRear = (u) => (u <= 3.9 ? -14.2 : cv - Math.sqrt((31 - driveWidth / 2) ** 2 - (u - cu) ** 2))
export const rearEdge = [-7, 3.9, 4.7, 5.5, 6.3, 7].map((u) => [u, shopRear(u)])
export function inShop(x, z) {
  const [u, v] = shopUV(x, z)
  return Math.abs(u) <= 7 && v <= 0 && v >= shopRear(u)
}
export function backHeight(v) {
  const t = Math.min(9.2, Math.max(0, -5 - v))
  return shopY + 0.15 * (Math.min(13, t / 0.3) + Math.max(0, (t - 5.3) / 0.3))
}
// Only Areumjae connects to the upper terrace. Floor 2 is provisional.
export const dormDoors = [
  { name: '아름재', x: 216, z: -67.05, a: Math.atan2(3, 59), y: 5.1 },
  { name: '마루재', x: 225, z: -32.18, a: -halfPi - 0.84, y: 0 },
  { name: '마루재', x: 205, z: -4.75, a: -halfPi, y: landing },
  { name: '아름재', x: 189.25, z: -53.99, a: Math.atan2(40, 32), y: 0 },
]
export const fromDoor = ({ x, z, a }, v) => [x + Math.sin(a) * v, z + Math.cos(a) * v, a, 0]
// The lower lip aligns with the staircase and both curved driveway edges.
export const plaza = [
  shopPoint(-11, -14.2),
  shopPoint(-7, -14.2),
  [199.7, -34.4],
  [204.3, -34.4],
  [220, -27.1],
  [238, -42],
  [238, -68.3],
  [198, -66.3],
  [186.6, -49.44],
]
export function inPlaza(x, z) {
  if (z > -27.09 || z < -68.4 || x < 186 || x > 238) return false
  if (Math.abs(z + 34.4) < 0.00001 && x >= 199.7 && x <= 204.3) return true
  let hit = false
  for (let i = 0, j = plaza.length - 1; i < plaza.length; j = i++) {
    const [a, b] = plaza[i],
      [c, d] = plaza[j]
    if (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b)) hit = !hit
  }
  return hit
}
export function approach(x, z, previousY = 5.1) {
  if (x < 150 || x > 246 || z > 24 || z < -70) return null
  if (inPlaza(x, z)) return previousY > 3 ? [5.1, '기숙사 윗광장'] : [0, '기숙사 연결 통로']
  const [u, v] = shopUV(x, z)
  if (Math.abs(u) <= 7 && v >= shopRear(u) && v <= 5.2) {
    if (v <= 0) return [shopY, '매점']
    return [shopY * Math.min(1, (5.2 - v) / 2.6), '매점 앞 석단']
  }
  if (u >= -13.4 && u < -11 && v >= -5 && v <= -0.7) return [(u + 13.4) * 0.5, '아름재 쪽 통로']
  if (u >= -11 && u < -7 && v >= -5 && v <= 13)
    return [shopY * Math.min(1, (13 - v) / 13), '아름재 쪽 매점 입구']
  if (u >= -11 && u <= -7 && v >= -14.2 && v < -5) return [backHeight(v), '매점 옆 계단']

  if (x >= 197 && x <= 205.1) {
    if (z >= -8.5 && z <= -1) {
      if (x < 197 + run) return [(landing * (x - 197)) / run, '마루재 계단']
      return [landing, '마루재 현관']
    }
    if (z > -1 && z <= 19 && x >= 200.52 && x <= 203.52)
      return [(landing * (19 - z)) / 20, '마루재 보행 경사로']
  }
  const s = station(x, z)
  if (s !== null) return [driveLevel(s), '기숙사 곡선 경사로']

  return null
}
