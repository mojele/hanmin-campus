import { approach } from './approach.js'
// outdoor.dwg section: 72.39 (1FL), 71.628 (terrace), 69.511 (field).
// The four risers span 2.117 drawing units. Scale calibrated on the building.
export const fieldY = -1.4,
  pit = [94.5, 45, 109, 66]
export const court = { x: 166, z: 16, w: 30, d: 17 }
const clamp = (t) => Math.max(0, Math.min(1, t))
export function grade(x, z) {
  const edge = clamp(Math.min((x - 40) / 5, (149 - x) / 14, (78 - z) / 5))
  const down = 0.35 * clamp((z - 12) / 2) + 1.05 * clamp((z - 14) / 2.5)
  return edge * down > 0 ? -edge * down : 0
}
const onDeck = (x, z) => x >= (z < -16.9 ? 145 : 145.9) && x <= 151 && z >= -24.1 && z <= -0.7
export function groundY(x, z, previousY) {
  const raised = approach(x, z, previousY)
  if (onDeck(x, z)) return 0.067
  if (raised) return raised[0]
  if (z >= 12 && z <= 16.5 && Math.abs(x - 95) <= 5) return 0
  if (z >= 16.5 && z <= 18.3 && Math.abs(x - 95) <= 5) {
    return Math.abs(x - 95) <= 2.2 ? 0 : fieldY * clamp((Math.abs(x - 95) - 2.2) / 2.8)
  }
  return grade(x, z)
}
export function outdoorName(x, z, previousY) {
  const raised = approach(x, z, previousY)
  if (onDeck(x, z)) return '학생식당 출구 · 나무 데크'
  if (raised) return raised[1]
  if (x > 198 && x < 205 && z >= 19 && z < 23) return '마루재 보행 경사로 입구'
  if (x > 190 && x < 197 && z > -8.5 && z < -1) return '마루재 계단 앞'
  if (x > 179 && x < 185 && z >= -6 && z < -2) return '곡선 경사로 입구'
  if (Math.abs(x - court.x) <= court.w / 2 && Math.abs(z - court.z) <= court.d / 2) return '농구장'
  if (Math.abs(x - 95) <= 5 && z > 11 && z < 18.3) return '운동장 단상'
  if (x > 45 && x < 135 && z > 14 && z < 73)
    return z < 16.5 ? '스탠드' : z < 21 || z > 69 || x < 49 || x > 131 ? '운동장 트랙' : '운동장'
  return null
}
