// Records the CDN files the creator loads for its starting character, into
// offline.json: what the app bundles to work offline (build.ts). Run it after
// the starting character or its packs change; build.ts refuses a list the CDN
// no longer serves.
//
//   bun run build && bun app/offline-list.ts   (headless Chromium, the network)
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { serveDir } from '../site/e2e-serve'

const CDN = 'https://cdn.tosijs.net/'
const server = serveDir(join(import.meta.dir, '..', 'www'))
const browser = await chromium.launch({
  args: [
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
  ],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const paths = new Set<string>()
  page.on('response', (r) => {
    if (r.url().startsWith(CDN) && r.ok()) paths.add(r.url().slice(CDN.length))
  })
  await page.addInitScript(() =>
    localStorage.setItem('dramatis-creator-intro-seen', '1')
  )
  await page.goto(`${server.url.href}creator/`)
  await page.waitForSelector('dramatis-creator[data-ready]', {
    timeout: 120_000,
  })
  // Textures and morphs arrive after ready.
  await page.waitForTimeout(8000)
  const list = [...paths].sort()
  await Bun.write(
    join(import.meta.dir, 'offline.json'),
    JSON.stringify(list, null, 2) + '\n'
  )
  console.log(`offline.json: ${list.length} files`)
} finally {
  await browser.close()
  server.stop(true)
}
