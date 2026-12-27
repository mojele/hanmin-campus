import { lounge } from './lounge.js'
import { PI } from './kit.js'
import { lit, glass } from './finishes.js'
import { dining, vision } from './hall.js'

// Each row lists the far end of the room, its drawing label and its fit-out.
// Positions are in metres from the west and front reference lines.
function front(ctx, start, rooms) {
  const { wallX, wallZ, classroom, light, table } = ctx
  let l = start
  for (const [r, name, kind] of rooms) {
    const w = r - l,
      x = (r + l) / 2
    wallZ(l, 0, 8.5)
    wallX(8.5, l, r, w > 7.4 ? [l + 1.03, r - 1.03] : [x], name, -1, kind ? 'class' : '')
    if (kind === 'lab' || kind === 'class') classroom(l, r, 0, 8.5, kind)
    else {
      for (let i = l + 1.6; i < r; i += 3) for (let j of [2.3, 6.2]) light(i, -j, PI / 2)
      if (kind === 'office' && w > 4)
        for (let i = l + 1.4; i < r - 0.94; i += 2.5)
          for (let j of [2.2, 4.7]) table(i, -j, 1.43, 0.72, 0xdec49b, 0, 1)
    }
    l = r
  }
  wallZ(l, 0, 8.5)
}
function wing(ctx, x, seq, extra) {
  const { b, f, wallZ, wallX, light, classroom, column, lockers, boxes } = ctx
  const eng = x === 2.55,
    r = x + 8.35,
    d = eng ? 48.45 : 56.55
  const rear = eng ? 13.93 : x === 43.25 ? 54.74 : 95.46
  for (let i = 0; i < seq.length; i++) {
    const t = 16.85 + i * 7.94,
      end = i === seq.length - 1 ? d : t + 7.94,
      name = seq[i]
    if (i || !name.includes('홈베이스')) wallX(t, x, r)
    if (name === '홈베이스') {
      lockers(x + 3, -20.5, 9, PI / 2)
      lockers(x + 5.3, -20.5, 9, PI / 2)
      continue
    }
    wallZ(r, t, end, [t + 1.04, end - 1.05], name, 1, eng ? 'english' : 'class')
    if (!name.includes('교사실')) classroom(x, r, t, end)
    else
      for (const z of [-t - 2, -t - 5.1]) {
        light(x + 4, z)
        for (const u of [x + 1.68, x + 4.55]) ctx.table(u, z, 1.55, 0.76, 0xd1a371, 0, 1)
      }
    column(r - 0.1, -t)
  }
  for (let z = 18; z < d; z += 3.25) light(r + 1.43, -z, PI / 2)
  const east = eng ? 22.12 : x + 19.4
  wallZ(rear, 16.85, 24.42, [23.31], extra, -1)
  wallX(24.42, rear, east)
  for (let z of [18.6, 22.1]) for (let u = rear + 2; u < east; u += 3.5) light(u, -z)
  wallZ(rear, 24.42, 29.5, [25.66], '화장실', -1)
  wallX(29.5, rear, east)
  ctx.washroom(rear, east, 24.42, 29.5)
  const back = eng ? 38.2 : 46
  wallZ(rear, back, back + 5, [back + 1.27], '화장실', -1)
  wallX(back, rear, eng ? 18.3 : x + 15.9)
  ctx.washroom(rear, eng ? 18.3 : x + 15.9, back, back + 5, true)
  for (let z = 31; z < back - 1; z += 4.2) {
    const u = (eng ? 15.2 : x + 12.85) - 0.58
    for (let j = -1; j <= 1; j++) b.box(u + j * 0.148, 0.45, -z, 0.133, 0.079, 2.76, 0xce995b)
    for (const j of [-1, 1]) b.box(u, 0.22, -z + j, 0.37, 0.43, 0.087, 0x474e4f)
    boxes.push([u, -z, 0.46, 2.77])
  }
}
function clubs({ wallZ, wallX, light }) {
  wallX(8.5, 124.7, 144.2, [132.36, 135.2])
  for (const x of [130.8, 136.45]) wallZ(x, 0, 8.5, [7.1])
  wallX(4.27, 124.7, 130.8)
  wallX(4.27, 136.45, 144.2)
  wallX(12, 124.7, 144.2, [132.65], '동아리실')
  for (const [l, r] of [
    [124.7, 131.82],
    [134.22, 144.2],
  ]) {
    const x = l === 124.7 ? r : l
    for (const [t, d] of [
      [12, 16.9],
      [16.9, 20.73],
      [20.73, 27.25],
    ]) {
      wallZ(x, t, d, [t + 1.03], '동아리실', x === r ? 1 : -1)
      if (t > 12) wallX(t, l, r)
      light((l + r) / 2, -(t + d) / 2)
    }
  }
  for (let z = 2; z < 27; z += 3.5) light(133, -z, PI / 2)
}
export function upperPlan(ctx) {
  const { b, f, light, wallX, wallZ, library, table, music, lockers, wood, sign } = ctx
  const eng = f === 1 ? [1, 2, 3, 4] : f === 2 ? [8, 7, 6, 5] : [14, 13, 12, 11]
  wing(
    ctx,
    2.55,
    eng.map((n) => '영어교실 ' + n),
    ['', '교사휴게실', '영어교사실', '소회의실'][f],
  )
  wing(
    ctx,
    43.25,
    [
      [],
      ['수학교실 1', '수학교실 3', '수학교사실', '수학 미디어실', '수학교실 4'],
      ['수학교실 9', '수학교실 8', '수학교실 7', '수학교실 6', '공용교실'],
      ['수학교실 13', '수학교실 12', '수학교실 11', '수학교실 10', '공용교실'],
    ][f],
    ['', '수학교실 2', '교사휴게실', '공용교실'][f],
  )
  wing(
    ctx,
    84,
    [
      [],
      ['국어교실 1', '국어교실 3', '국어교사실', '국어 미디어실', '국어교실 4'],
      ['홈베이스', '국어교실 10', '국어교실 9', '국어교실 8', '국어교실 7'],
      ['국어교실 14', '국어교실 13', '국어교실 12', '국어교실 11', '공용교실'],
    ][f],
    ['', '국어교실 2', '사회교실 4', '사회교실 5'][f],
  )
  for (const [l, r] of [
    [106.17, 111.54],
    [111.54, 117],
  ]) {
    wallZ(l, 12.95, 16.85)
    wallX(12.95, l, r, [(l + r) / 2], '화장실')
  }
  wallZ(117, 12.95, 16.85)
  for (let x = 119; x < 144; x += 3.1) light(x, -10.7)
  if (f === 1) {
    front(ctx, 0, [
      [10.8, '사회교실 1', 'class'],
      [18.8, '사회교사실', 'office'],
      [26.8, '사회교실 2', 'class'],
      [35.1, '사회교실 3', 'class'],
      [43.5, '도덕교실', 'class'],
    ])
    front(ctx, 59, [
      [67.25, '과학교실 1', 'class'],
      [76.3, '체육교실', 'class'],
      [84.2, '공용교실 1', 'class'],
    ])
    wallX(8.5, 43.5, 59)
    for (let x = 25; x < 43; x += 2.65) lockers(x, -14.87, 5, PI / 2)
    for (let x = 69.7; x < 83; x += 2.6) lockers(x, -14.87, 5, PI / 2)
    for (const x of [85.6, 88.1, 90.6]) lockers(x, -4.25, 11, PI / 2)
    for (const x of [33, 75, 88]) {
      const z = x === 88 ? -8.32 : -12.91
      b.face(x, 2.46, z, 1.71, 0.386, sign('홈베이스'), x === 88 ? PI : 0)
      for (const k of [-1, 1]) b.box(x + k * 0.65, 2.955, z, 0.023, 0.69, 0.023, 0x3e4951)
    }
    wallX(8.5, 116.6, 133.4, [123.1], 'M-ZONE', -1, 'glass')
    wallZ(133.4, 0, 8.5)
    wood(125, -4.3, 16.35, 8.25)
    for (let j = 0; j < 32; j++) b.box(117.1 + j * 0.51, 1.49, -0.26, 0.49, 2.95, 0.066, 0xb9824f)
    for (let x of [119.5, 126.7, 131])
      for (let z of [-2.3, -5.6]) {
        table(x, z, 3.69, 0.91, 0xe7c49a, 0, 8, 0x915d45)
        light(x, z)
      }
    wallX(8.5, 133.4, 145.9, [134.6])
    wallX(15, 124.7, 131.3, [130.3], '학생회의실')
    wallX(22.35, 124.7, 131.3)
    wallX(24.66, 124.7, 131.3)
    wallZ(131.3, 15, 22.35)
    wallZ(131.3, 22.35, 24.66, [23.43], '연습실 2')
    wallZ(131.3, 24.66, 27.25, [25.73], '연습실 1')
    wallZ(133.6, 12, 27.25, [23.59, 25.8], '음악실', -1)
    wallX(12, 133.6, 144.2)
    music()
  } else {
    if (f === 2) {
      front(ctx, 0, [
        [10.8, '영어교실 9', 'class'],
        [18.8, '영어교사실', 'office'],
        [27.2, '영어교실 10', 'class'],
        [31.45, '준비실'],
        [43.3, '기술·가정실', 'lab'],
        [51.55, '과학교실 1', 'class'],
        [59.25, '과학교사실', 'office'],
        [71.9, '생물실험실', 'lab'],
        [75.8, '준비실'],
        [80, '준비실'],
        [92.1, '화학실험실', 'lab'],
      ])
    } else {
      front(ctx, 0, [
        [18.7, '다목적실'],
        [35.25, '대회의실'],
        [43.65, '교사연구실', 'office'],
        [59.4, '3학년 교사연구실', 'office'],
        [63.65, '준비실'],
        [76, '물리실험실', 'lab'],
        [84.2, '과학교실 2', 'class'],
      ])
      front(ctx, 92.2, [
        [100.65, '과학교실 3', 'class'],
        [112.9, '지구과학실', 'lab'],
        [117.2, '준비실'],
      ])
    }
    clubs(ctx)
  }
  if (f <= 2) {
    wallZ(92.1, 0, 8.5)
    wallX(8.5, 92.1, 116.6, [f === 1 ? 109.28 : 96.95], '규장각   도서관', -1, 'wide')
    wallZ(116.6, 0, 8.5)
    library(f)
  }
}

export function groundPlan(ctx) {
  const { b, boxes, wallZ, wallX, light, column, wood, table, shelves, classroom, height, sign } = ctx
  for (const d of [5.74, 8.55]) wallX(d, 2.8, 10.3, [4.94, 7.86], '', 1, 'glass')
  wallX(2.63, 109.1, 116.8, [111.38, 114.16], '', 1, 'glass')
  lounge(ctx)
  for (const x of [4.94, 7.86]) b.flat(x, 0.025, -7.14, 1.85, 1.56, 0x495057)
  // Two lines of glazed doors and the wood slat soffit of the central lobby.
  for (const d of [0.2, 4.54]) wallX(d, 43, 59, [48.9, 51, 53.1], '', 1, 'glass')
  for (const x of [43.7, 58.36]) wallZ(x, 0, 8.5)
  for (const x of [47.56, 54.5]) wallZ(x, 0, 4.54, [], '', 1, 'glass')
  for (let j = 0; j < 98; j++)
    b.box(43.8 + 0.149 * j, height - 0.107, -10.08, 0.103, 0.19, 10.9, j % 3 ? 0xc1a17c : 0xb68f6a)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++) {
      const x = 44.7 + i * 2.48,
        z = -5.76 - j * 2.16
      b.post(x, height - 0.21, z, 0.23, 0.049, 0x69442b)
      b.post(x, height - 0.239, z, 0.18, 0.023, lit)
    }

  for (const z of [-2.5, -4.96]) b.flat(51, 0.026, z, 6.3, 1.38, 0x47505a)
  wallX(8.5, 10.3, 14.25, [11.59], '소회의실', -1)
  wallZ(14.25, 0, 8.5)
  wallX(8.5, 14.25, 18.4, [17.5], '이사장실', -1)
  wallX(8.5, 18.4, 22.75, [19.65], '접견실', -1)
  wallZ(22.75, 0, 8.5, [1.14])
  wallX(8.5, 22.75, 27, [25.82], '교장실', -1)
  wallZ(27, 5.3, 8.5)
  wallX(5.3, 27, 29.4, [28.24])
  wallZ(29.4, 5.3, 8.5)
  wallX(8.5, 27, 35.52)
  wallX(5.3, 29.4, 35.52)
  wallZ(31.1, 0, 5.3)
  wallZ(35.52, 0, 5.3, [4.28], '탕비실')
  wallZ(35.52, 5.3, 8.5, [6.27], '문서고')
  wallX(8.5, 35.52, 43.7, [36.51, 42.56], '행정실', -1)
  for (const x of [12.15, 16.1, 20.7, 24.3, 28.8, 33.1, 38.2, 41.42])
    for (const z of [-2.55, -6.44]) light(x, z, PI / 2)
  for (const x of [38.18, 41.28]) table(x, -4.05, 4.65, 1.04, 0xe4c198, PI / 2, 8)
  front(ctx, 59.1, [
    [76.3, '교무센터', 'office'],
    [80.3, '성적처리실'],
    [84.45, '인쇄실'],
    [88.5, '방송실'],
    [92.7, '스튜디오'],
  ])
  wallZ(59.1, 0, 8.5)
  front(ctx, 92.7, [
    [96.4, '서버실'],
    [104.75, '방재실'],
    [109.1, '숙직실'],
  ])
  wallX(11.48, 22.7, 43.65, [31.88, 42.23], '특수학급')
  for (const x of [22.7, 26.1, 30, 43.65]) wallZ(x, 11.48, 16.9)
  wallX(11.48, 67.85, 76.1, [73.6], '보건실')
  wallX(11.48, 76.1, 80.4, [77.21], '생활지원실')
  wallX(11.48, 80.4, 84.6, [83.42], '진학상담실')
  wallX(11.48, 84.6, 92.73, [85.62], '상담실')
  for (const x of [67.85, 76.1, 80.4, 84.6, 92.73]) wallZ(x, 11.48, 16.9)
  for (const [t, d, name] of [
    [24.42, 36.65, '미술실'],
    [36.65, 40.68, '준비실'],
    [40.68, 44.82, '준비실'],
    [44.82, 56.6, '무용실'],
  ]) {
    wallX(t, 43.25, 51.81)
    wallZ(51.81, t, d, [t + 1.11, d - 1.11].slice(0, d - t < 6 ? 1 : 2), name)
  }
  classroom(43.25, 51.81, 24.42, 36.65, 'art')
  wood(47.56, -50.56, 8.15, 11.2)
  wallX(21.58, 54.74, 63, [55.94], '교사휴게실')
  wallZ(54.74, 16.85, 21.58, [18.57], '교사휴게실', -1)
  wallZ(54.74, 21.58, 29.5, [25.8], '화장실', -1)
  wallX(29.5, 54.74, 63)
  ctx.washroom(54.74, 63, 24.42, 29.5)
  wallZ(54.74, 46, 51.9, [47.12], '화장실', -1)
  wallX(46, 54.74, 59.2)
  ctx.washroom(54.74, 59.2, 46, 51.9, true)
  for (let z = 18; z < 56; z += 3.1) light(53.12, -z, PI / 2)
  for (let x of [45.6, 49.8]) for (let z = 18; z < 56; z += 3.4) light(x, -z, PI / 2)
  wallX(20.34, 0.15, 20.6, [4.3, 16.65], '비전홀', 1, 'wide')
  wallZ(20.6, 16.9, 46.95, [18.24])
  wallX(20.34, 20.6, 22.5)
  wallX(46.74, 13.65, 22.5)
  for (const x of [4.4, 10, 16.6]) light(x, -22.47)
  vision(ctx)
  wallX(12.9, 106.17, 116.8, [106.99], '문구점')
  wallZ(116.8, 2.63, 23.97, [5.76, 10.1], '학생식당', -1, 'wide')
  for (let x of [110.2, 113.86]) {
    shelves(x, -16.26, 3.42, 0, true)
    light(x, -14.7)
  }
  table(113.61, -13.82, 3.6, 0.67)
  for (const x of [110.65, 115.2]) for (const z of [-4, -8]) light(x, z)
  wallX(24.06, 116.8, 145, [119.1, 143.36], '조리실')
  for (const x of [129.3, 138.55]) wallZ(x, 24.06, 36.05)
  dining(ctx)
}
