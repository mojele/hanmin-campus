import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import fs from 'node:fs'
const browser = await chromium.launch({
  channel: process.env.BROWSER || 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
// Deterministic keyboard travel even on software WebGL renderers.
// Freeze only the simulator animation loop during the walking check.
await page.addInitScript(() => {
  const raf = window.requestAnimationFrame.bind(window)
  let sim = null,
    t = 0,
    manual = false
  window.requestAnimationFrame = (fn) => {
    if (!sim && document.querySelector('#scene')) sim = fn
    if (fn !== sim) return raf(fn)
    if (manual) return 0
    return raf((now) => {
      if (!manual) {
        t = now
        fn(now)
      }
    })
  }
  window.drive = (key, n) => {
    manual = true
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Key' + key, key: key.toLowerCase() }))
    for (let i = 0; i < n; i++) sim((t += 101))
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Key' + key, key: key.toLowerCase() }))
    if (key === '') {
      manual = false
      window.requestAnimationFrame(sim)
    }
  }
})
const errors = []
page.on('console', (m) => {
  if (['warning', 'error'].includes(m.type())) {
    console.log(m.text().slice(0, 500))
    if (m.type() === 'error' || m.text().includes('겹침')) errors.push(m.text())
  }
})
page.on('pageerror', (e) => {
  console.log(e)
  errors.push(e)
})
fs.mkdirSync('captures', { recursive: true })
try {
  const offline = process.argv.includes('--offline')
  if (offline) await page.context().setOffline(true)
  await page.goto(
    offline ? pathToFileURL('dist/Hanmin3D.html').href : process.env.URL || 'http://127.0.0.1:5173',
  )
  await page.waitForSelector('#loading', { state: 'detached', timeout: 20000 })
  async function shot(name) {
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(420)
    await page.screenshot({ path: 'captures/' + name + '.png', timeout: 30000 })
    console.log('Saved', name)
  }
  await shot('campus')
  if (!process.argv.includes('--quick')) {
    await page.click('#labels')
    await page.waitForSelector('.pin:visible', { state: 'hidden', timeout: 5000 })
    assert.equal(await page.locator('.pin:visible').count(), 0)
    await page.click('#labels')
    await page.locator('.pin').first().click()
    await shot('gate')
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await page.waitForSelector('#floors:visible', { timeout: 16000 })
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
    for (let n of [2, 3, 4, 1]) {
      await page.keyboard.press(String(n))
      await page.waitForFunction((n) => document.querySelector('#status').textContent.includes(n + '층'), n)
    }
    await page.keyboard.press('Escape')
    await page.click('#walk')
    await page.click('#reset')
    for (const [i, name] of [
      [3, 'dorm'],
      [24, 'maru'],
      [25, 'driveway'],
      [26, 'ramp'],
      [27, 'shop-entry'],
      [28, 'snacks'],
      [29, 'areum'],
      [30, 'shop-stairs'],
      [31, 'court-yard'],
      [32, 'areum-door'],
      [33, 'maru-low'],
      [34, 'maru-front'],
      [35, 'bedroom'],
      [36, 'areum-room'],
      [37, 'study'],
      [38, 'areum-study'],
      [39, 'deck'],
      [40, 'exit'],
      [41, 'gap'],
      [42, 'swings'],
      [43, 'areum-low'],
      [44, 'passage'],
      [45, 'rear-shop'],
      [46, 'upper-hall'],
      [6, 'library'],
      [7, 'classroom'],
      [8, 'stairs'],
      [9, 'english'],
      [10, 'vision'],
      [11, 'dining'],
      [12, 'stationery'],
      [13, 'lockers'],
      [14, 'art'],
      [15, 'lab'],
      [16, 'bookstairs'],
      [17, 'music'],
      [18, 'back-english'],
      [19, 'back-math'],
      [20, 'back-korean'],
      [1, 'pitch'],
      [21, 'basketball'],
      [22, 'stage'],
      [23, 'track'],
      [4, 'gatehouse'],
      [5, 'lobby'],
    ]) {
      await page.click('#map')
      if (i === 7) await shot('directory')
      await page.locator('.places button').nth(i).click()
      await shot(name)
      if ([24, 25, 26, 27, 30].includes(i)) {
        const [n, name] = {
          24: [24, '마루재 현관'],
          25: [12, '곡선 경사로'],
          26: [50, '마루재 현관'],
          27: [11, '매점'],
          30: [24, '매점 옆 계단'],
        }[i]
        const start = await page.locator('#status').innerText()
        await page.evaluate((n) => window.drive('W', n), n)
        assert.ok((await page.locator('#status').innerText()).trim().endsWith(name), name)
        await page.evaluate((n) => window.drive('S', n), n)
        assert.equal(await page.locator('#status').innerText(), start)
        await page.evaluate(() => window.drive('', 0))
      }
      if ([32, 33, 34, 43].includes(i)) {
        const drive = (key, n) => page.evaluate(([k, n]) => window.drive(k, n), [key, n])
        const check = async (name) => {
          const actual = await page.locator('#status').innerText()
          assert.ok(actual.includes(name), actual + ' / ' + name)
        }
        // Cross the actual exterior threshold before testing the connected interior.
        await drive('W', { 32: 13, 33: 11, 34: 6, 43: 11 }[i])
        if (i === 33) {
          await check('마루재 · 1층 복도')
          await drive('S', 3)
          await check('연결 통로')
        } else {
          await check(i === 32 ? '2층 현관' : '1층 현관')
          if (i === 34) {
            await shot('dorm-entry')
            await drive('W', 11)
            await check('1층 복도')
            await drive('A', 18)
            await drive('W', 8)
            await check('1층 면학실')
            await drive('S', 8)
            await drive('D', 18)
            await drive('W', 13)
            await check('계단참')
            await drive('D', 5)
            // Turn around on the landing to show both flights in the reference shot.
            await page.mouse.move(1080, 420)
            await page.mouse.down()
            await page.mouse.move(382, 508, { steps: 5 })
            await drive('', 0)
            await shot('dorm-landing')
            await page.mouse.move(1080, 420, { steps: 5 })
            await page.mouse.up()
            await drive('S', 13)
            await check('2층 복도')
            await drive('A', 14)
            await drive('W', 11)
            await check('2층 4인실')
          } else {
            await drive('S', 4)
            await check(i === 32 ? '윗광장' : '연결 통로')
          }
        }
        await drive('', 0)
      }
      if (i === 22) {
        // From the podium walk forward to the central landing, then take the west flight.
        const drive = (key, n) => page.evaluate(([k, n]) => window.drive(k, n), [key, n])
        await drive('W', 6)
        await drive('D', 13)
        assert.ok((await page.locator('#status').innerText()).includes('트랙'))
        await drive('A', 13)
        await drive('S', 6)
        assert.ok((await page.locator('#status').innerText()).includes('단상'))
        await drive('', 0)
      }
      if (i === 8) {
        const press = (key, n) => page.evaluate(([k, n]) => window.drive(k, n), [key, n])
        const check = async (text) =>
          assert.ok((await page.locator('#status').innerText()).includes(text), text)
        await press('W', 12)
        await check('계단참')
        await shot('landing')
        await press('A', 4)
        await press('S', 12)
        await check('교사동 · 2층')
        await shot('stairs-up')
        await press('W', 12)
        await press('D', 4)
        await press('S', 12)
        await check('교사동 · 1층')
        await press('', 0)
      }
    }
    await page.keyboard.press('4')
    await shot('hall')
    await page.keyboard.press('Escape')
    await page.click('#time')
    await page.locator('#times button').nth(2).click()
    await shot('sunset')
    await page.click('#time')
    await page.locator('#times button').nth(3).click()
    await shot('night')
    await page.click('#time')
    await page.locator('#times button').nth(1).click()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.click('#reset')
    await shot('mobile')
  }
  if (errors.length) throw new Error(errors.length + ' browser issues')
} finally {
  await browser.close()
}
