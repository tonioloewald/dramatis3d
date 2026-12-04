// The creator in an emulated headset (tosijs-3d/xr-emulate: Meta's iwer as a
// fake Quest 3, in headless Chromium on SwiftShader). What differs from flat
// is where a press comes from: in a headset the ray starts at a hand, so this
// checks that a controller's held trigger on the body opens the body's ring.
//
//   DRAMATIS_BROWSER=1 DRAMATIS_NETWORK=1 bun test site/creator/headset
//
// Without both, every test here is skipped: NOT RUN, never passed. The site is
// built first (`bun run build`); the creator loads its body from the CDN.

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Browser, Page } from 'playwright-core'
import { xrEmulatorScript } from 'tosijs-3d/xr-emulate'
import { serveDir } from '../e2e-serve'

const RUN =
  process.env.DRAMATIS_BROWSER === '1' && process.env.DRAMATIS_NETWORK === '1'
const ROOT = join(import.meta.dir, '..', '..')
const WWW = join(ROOT, 'www')

if (!RUN)
  console.log(
    'headset e2e: NOT RUN (set DRAMATIS_BROWSER=1 and DRAMATIS_NETWORK=1)'
  )

let browser: Browser
let server: ReturnType<typeof Bun.serve>

// The page side of the emulator (iwer's helpers), as the page sees them.
declare const __xrTest: {
  b3d(): any
  enter(): Promise<boolean>
  frames(): number
  hold(hand: string, dx?: number, dy?: number, dz?: number): Promise<void>
  aim(hand: string, point: unknown): Promise<void>
  press(hand: string, ms?: number): Promise<void>
  trigger(hand: string, value: number): void
  wait(ms: number): Promise<void>
}

/**
 * Point a controller's ray through a world point, in a headset whose room is
 * turned about y from the scene (the creator's starts facing the character, as
 * the flat camera does). tosijs-3d's `__xrTest.aim` steers in the scene's frame
 * and goes astray when the room is turned (upstream #4714). Assumes the head
 * looks straight ahead, as iwer's does until it is turned.
 */
const AIM_TURNED = `
globalThis.aimTurned = async (b, hand, point) => {
  const c = window.__xr.controllers[hand]
  const fwd = b.scene.activeCamera.getForwardRay().direction
  const th = Math.atan2(fwd.x, fwd.z)
  const cs = Math.cos(-th), sn = Math.sin(-th)
  const toRoom = (v) => [v.x * cs + v.z * sn, v.y, -(-v.x * sn + v.z * cs)]
  const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l) }
  const arc = (u, v) => {
    u = norm(u); v = norm(v)
    const q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0], 1 + u[0] * v[0] + u[1] * v[1] + u[2] * v[2]]
    return norm(q)
  }
  const mul = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ]
  let q = [c.quaternion.x, c.quaternion.y, c.quaternion.z, c.quaternion.w]
  for (let i = 0; i < 5; i++) {
    const r = __xrTest.ray(hand)
    const want = { x: point.x - r.origin.x, y: point.y - r.origin.y, z: point.z - r.origin.z }
    q = norm(mul(arc(toRoom(r.direction), toRoom(want)), q))
    c.quaternion.set(q[0], q[1], q[2], q[3])
    await __xrTest.wait(350)
  }
}
`

describe.skipIf(!RUN)('the creator in a headset', () => {
  let page: Page
  const errors: string[] = []

  beforeAll(async () => {
    if (!existsSync(join(WWW, 'creator-app', 'app.js'))) {
      const build = Bun.spawnSync(['bun', 'bin/site.ts', '--build'], {
        cwd: ROOT,
        stdout: 'inherit',
        stderr: 'inherit',
      })
      if (build.exitCode !== 0) throw new Error('site build failed')
    }
    server = serveDir(WWW)
    const { chromium } = await import('playwright-core')
    browser = await chromium.launch({
      args: [
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
        '--autoplay-policy=no-user-gesture-required',
      ],
    })
    page = await browser.newPage({ viewport: { width: 900, height: 640 } })
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript({ content: await xrEmulatorScript() })
    // Past the intro: the ring is what this checks.
    await page.addInitScript(() =>
      localStorage.setItem('dramatis-creator-intro-seen', '1')
    )
    await page.goto(`${server.url.href}creator/`)
    await page.waitForSelector('dramatis-creator[data-ready]', {
      timeout: 120_000,
    })
  }, 180_000)

  afterAll(async () => {
    const closed = browser?.close().then(() => true) ?? Promise.resolve(true)
    await Promise.race([
      closed,
      new Promise<false>((r) => setTimeout(() => r(false), 20_000)),
    ])
    server?.stop(true)
  }, 30_000)

  test('enters a session that keeps drawing', async () => {
    expect(await page.evaluate(() => __xrTest.enter())).toBe(true)
    // A session that is not ticking makes every later reading a lie.
    const f = await page.evaluate(() => __xrTest.frames())
    await page.waitForTimeout(1000)
    expect(await page.evaluate(() => __xrTest.frames())).toBeGreaterThan(f)
  }, 60_000)

  test("a held trigger on the outfit opens the body's ring", async () => {
    await page.addScriptTag({ content: AIM_TURNED })
    const opened = await page.evaluate(async () => {
      const aimTurned = (globalThis as any).aimTurned
      const b = __xrTest.b3d()
      const outfit = b.scene.meshes.find(
        (m: any) => m.name.startsWith('proxy-') && m.name.includes('suit')
      )
      if (!outfit) return 'no outfit'
      const at = outfit.getBoundingInfo().boundingSphere.centerWorld.clone()
      await __xrTest.hold('right')
      // The first press after entry may make no pointer-down.
      await __xrTest.press('right', 100)
      await aimTurned(b, 'right', at)
      const ray = (__xrTest as any).ray('right')
      const hit = b.scene.pickWithRay(ray)?.pickedMesh?.name ?? null
      __xrTest.trigger('right', 1)
      await __xrTest.wait(1200)
      const open = b.radialOpen
      const took = b.uiHolds('right')
      __xrTest.trigger('right', 0)
      await __xrTest.wait(600)
      return { hit, open, took }
    })
    expect(opened).toEqual({
      hit: expect.stringContaining('proxy-'),
      open: true,
      took: true,
    })
    expect(errors).toEqual([])
  }, 60_000)
})
