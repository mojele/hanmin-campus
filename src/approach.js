// Site plan axes in metres. The curved driveway follows an arc then a tangent.
// Distances, landing heights and step count are estimates from the tour.
export const landing = 1.65,
  steps = 11,
  run = 3.52
const halfPi = Math.PI / 2
const first = Math.asin(12 / 31),
  bend = 31 * (halfPi - first)
export const driveLength = bend + 17,
  driveWidth = 4.6
export function onDrive(s, offset = 0) {
  const a = first + Math.min(s, bend) / 31
  return [171 + (31 + offset) * Math.sin(a), -30 + (31 + offset) * Math.cos(a) - Math.max(0, s - bend)]
}
export const driveLevel = (s) => 5.1 * Math.min(1, Math.max(0, s / (driveLength - 13)))
function station(x, z) {
  if (z < -47 || z > 1 || x < 181 || x > 204.31) return null
  const distance = z < -30 ? x - 171 : Math.hypot(x - 171, z + 30)
  const s = z < -30 ? bend - z - 30 : 31 * (Math.atan2(x - 171, z + 30) - first)
  if (s >= -1e-6 && Math.abs(distance - 31) <= driveWidth / 2) return s
  return null
}
export const shopAngle = -Math.atan2(4, 3),
  shopY = 1.2
export const shopPoint = (u, v) => [186 + 0.6 * u - 0.8 * v, -29 + 0.8 * u + 0.6 * v]
export function shopUV(x, z) {
  return [0.6 * (x - 186) + 0.8 * (z + 29), -0.8 * (x - 186) + 0.6 * (z + 29)]
}
export function inShop(x, z) {
  const [u, v] = shopUV(x, z)
  return Math.abs(u) <= 7 && v <= 0 && v >= -9.5
}
export function backHeight(v) {
  const t = Math.min(9.2, Math.max(0, -5 - v))
  return shopY + 0.15 * (Math.min(13, t / 0.3) + Math.max(0, (t - 5.3) / 0.3))
}
export function approach(x, z) {
  if (x < 150 || x > 208 || z > 24 || z < -53) return null
  const [u, v] = shopUV(x, z)
  if (Math.abs(u) <= 7 && v >= -9.5 && v <= 5.2) {
    if (v <= 0) return [shopY, '매점']
    return [shopY * Math.min(1, (5.2 - v) / 2.6), '매점 앞 석단']
  }
  if (u >= -11 && u < -7 && v >= -5 && v <= 13)
    return [shopY * Math.min(1, (13 - v) / 13), '아름재 쪽 매점 입구']
  if (u >= -11 && u <= -7 && v >= -14.2 && v < -5) return [backHeight(v), '매점 옆 계단']
  if (u >= -11 && v >= -19 && v < -14.2 && x <= 199.7) return [5.1, '기숙사 위쪽 길']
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
  if (x >= 199.7 && x <= 204.3 && z >= -52 && z < -47) return [5.1, '경사로 상부']
  return null
}
