import { shopAngle, shopPoint, dormDoors, fromDoor } from './approach.js'
// Metres. X to the right on the rotated site plan, +Z toward the field.
// X=0 and Z=0 are the left edge and front of the classroom building.
export const levels = [0, 4.2, 7.8, 11.4, 15]
export const wings = [
  [2.5, 22.5, 50],
  [43.5, 60, 58],
  [84.5, 101, 58],
  [117, 145.9, 29],
]
export const blocks = [[0, 145.9, 17], ...wings]
export const residences = [
  [163, -34, 195, -74],
  [195, -74, 254, -77],
  [213, 35, 213, -8],
  [215, -12.5, 249, -43],
  [212, 50, 212, 86],
]
export const sites = [
  { name: '교사동', icon: 'School', pin: [54, 18, -2], start: [51, 10.1, 0, 0] },
  { name: '운동장', icon: 'Goal', pin: [90, 1, 48], start: [92, 43, -0.105, 0, 0.02] },
  { name: '다목적강당', icon: 'Volleyball', pin: [166, 15, 63], start: [141, 52, -1.57, 0, 0.15] },
  { name: '기숙사', icon: 'BedDouble', pin: [206, 25, -53], start: [163, -4, -0.78, 0, 0.145] },
  { name: '한얼문', icon: 'Landmark', pin: [17, 6, 34], start: [7.1, 43.18, -1.02, 0, 0.03] },
  { name: '중앙 로비', icon: 'DoorOpen', start: [47.34, -13.12, -0.03, 0, -0.061] },
  { name: '도서관', icon: 'BookOpen', start: [96.56, -2.46, -1.23, 1] },
  { name: '국어교실', icon: 'Pencil', start: [91.64, -17.58, 0.58, 1] },
  { name: '중앙 계단', icon: 'Footprints', start: [59.5, -13.94, -Math.PI / 2, 0, 0.12] },
  { name: '영어동 복도', icon: 'School', start: [12.36, -15.3, 0, 1] },
  { name: '비전홀', icon: 'School', start: [10.45, -23.5, 0, 0, -0.32] },
  { name: '학생식당', icon: 'School', start: [118.2, -9.14, -1.57, 0] },
  { name: '문구점', icon: 'Pencil', start: [107.12, -13.51, -1.24, 0, -0.09] },
  { name: '홈베이스', icon: 'School', start: [27, -10.28, -0.78, 1, -0.1] },
  { name: '미술실', icon: 'Pencil', start: [50.96, -25.5, 0.57, 0, -0.14] },
  { name: '과학실', icon: 'School', start: [70.96, -7.7, 2.56, 2, -0.13] },
  { name: '규장각 계단', icon: 'BookOpen', start: [98.58, -6.91, -Math.PI / 2, 1, 0.17] },
  { name: '음악실', icon: 'School', start: [134.49, -14.44, -0.66, 1, -0.1] },
  { name: '영어 끝 계단', icon: 'Footprints', start: [12.24, -41.44, -0.52, 1] },
  { name: '수학 끝 계단', icon: 'Footprints', start: [53.09, -50, -0.51, 1] },
  { name: '국어 끝 계단', icon: 'Footprints', start: [93.73, -50, -0.51, 1] },
  { name: '농구장', icon: 'Volleyball', pin: [166, 3, 17], start: [170.36, 21.42, 1.152, 0, -0.06] },
  { name: '중앙 단상', icon: 'Footprints', start: [95, 14.89, Math.PI, 0, -0.17] },
  { name: '트랙', icon: 'Goal', start: [111.62, 18.69, 1.26, 0, -0.06] },
  { name: '마루재 계단', icon: 'Footprints', start: [191.1, -1.34, -1.28, 0, 0.12] },
  { name: '곡선 경사로', icon: 'Footprints', start: [181.1, -4.98, -1.09, 0, 0.08] },
  { name: '보행 경사로', icon: 'Footprints', start: [202.02, 20.25, 0, 0, 0.02] },
  {
    name: '매점 입구',
    icon: 'DoorOpen',
    start: [...shopPoint(-10, -1.9), shopAngle - Math.PI / 2, 0, 0.045],
  },
  {
    name: '매점',
    icon: 'ShoppingBasket',
    start: [...shopPoint(-3.54, -11.8), shopAngle + Math.PI - 0.07, 0, -0.035],
  },
  { name: '아름재 쪽 길', icon: 'Footprints', start: [...shopPoint(-7.22, 13.8), shopAngle - 0.23, 0, 0.07] },
  { name: '매점 옆 계단', icon: 'Footprints', start: [...shopPoint(-9, 1.97), shopAngle, 0, 0.23] },
  { name: '기숙사 윗광장', icon: 'Footprints', start: [203, -44, -1.17, 0, -0.035] },
  { name: '아름재 입구', icon: 'DoorOpen', start: fromDoor(dormDoors[0], 7) },
  { name: '마루재 통로 입구', icon: 'DoorOpen', start: fromDoor(dormDoors[1], 6), height: 0 },
  { name: '마루재 현관', icon: 'DoorOpen', start: fromDoor(dormDoors[2], 4) },
  { name: '마루재 호실', icon: 'BedDouble', start: fromDoor(dormDoors[2], 3), tour: [2, 'room'] },
  { name: '아름재 호실', icon: 'BedDouble', start: fromDoor(dormDoors[0], 3), tour: [0, 'room'] },
  { name: '마루재 면학실', icon: 'School', start: fromDoor(dormDoors[2], 3), tour: [2, 'study'] },
  { name: '아름재 면학실', icon: 'School', start: fromDoor(dormDoors[3], 3), tour: [3, 'study'] },
  { name: '식당 옆 데크', icon: 'Footprints', start: [154.6, -10.96, 1.24, 0, -0.09] },
  { name: '식당 출구', icon: 'DoorOpen', start: [141, -22.94, -Math.PI / 2, 0, -0.08] },
  { name: '계단 옆 통로', icon: 'Footprints', start: [194, -7.1, -0.76, 0, 0] },
  { name: '흔들의자', icon: 'Footprints', start: [196, -48.5, -0.38, 0, -0.1] },
  { name: '아름재 1층 입구', icon: 'DoorOpen', start: fromDoor(dormDoors[3], 6), height: 0 },
  { name: '기숙사 연결 통로', icon: 'Footprints', start: [208, -21, -0.48, 0, 0.04], height: 0 },
  { name: '매점 뒷벽', icon: 'ShoppingBasket', start: [...shopPoint(-9, -12), shopAngle - 1.58, 0, -0.21] },
  { name: '마루재 2층 복도', icon: 'Footprints', start: fromDoor(dormDoors[2], 3), tour: [2, 'hall'] },
]
export { inBuilding as inside } from './structure.js'
export const paths = [
  [
    [-60, 40],
    [14, 36],
    [37, 78],
    [44, 83],
    [197, 83],
    [195, 31],
    [195, 23],
  ],
  [
    [166, -30],
    [146, -39],
    [106, -39],
    [106, -66],
    [-6, -66],
    [-11, -54],
    [-11, -5],
    [15, 36],
  ],
]
export function localPoint(x, z, box) {
  const [cx, cz, w, d, a = 0] = box,
    c = Math.cos(a),
    s = Math.sin(a)
  return [c * (x - cx) - s * (z - cz), s * (x - cx) + c * (z - cz)]
}
export function blocked(x, z, boxes, r = 0.31, y) {
  return boxes.some((box) => {
    if (y < box.minY || y > box.maxY) return false
    const [u, v] = localPoint(x, z, box)
    return Math.abs(u) < box[2] / 2 + r && Math.abs(v) < box[3] / 2 + r
  })
}
export function move(player, dx, dz, boxes, radius = 0.31) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18))
  for (let i = 0; i < steps; i++) {
    const x = player.x + dx / steps,
      z = player.z + dz / steps
    if (!blocked(x, player.z, boxes, radius)) player.x = x
    if (!blocked(player.x, z, boxes, radius)) player.z = z
  }
}
export function seeded(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
