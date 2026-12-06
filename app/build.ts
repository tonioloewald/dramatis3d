// Stages the app's web build in app/dist/ from the site's (`bun run build`
// first): the page and its glue, the creator's heavy half, the files it loads
// from the site root, the three.js viewer, and the starting character's CDN
// files (offline.json) under /cdn/ for when the CDN cannot be reached.
// tosijs-native wraps what is here.
import { cp, mkdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'

const APP = import.meta.dir
const WWW = join(APP, '..', 'www')
const DIST = join(APP, 'dist')
const CDN = 'https://cdn.tosijs.net/'
/** Fetched once: the files are named by their content, so a copy never goes stale. */
const CACHE = join(APP, '..', '.cache', 'app-offline')

/** From the site build: what the creator and the viewer load by path. */
const FROM_SITE = [
  'creator-app/app.js',
  'clips',
  'art',
  'creator-ground.svg',
  'favicon.svg',
  'viewer/index.html',
  'viewer/main.js',
  'viewer/ual-walk.glb',
]

if (!existsSync(join(WWW, 'creator-app', 'app.js'))) {
  console.error('app: no site build in www/; run `bun run build` first')
  process.exit(1)
}
await rm(DIST, { recursive: true, force: true })
await mkdir(DIST, { recursive: true })
const result = await Bun.build({
  entrypoints: [join(APP, 'main.ts')],
  outdir: DIST,
  format: 'esm',
  target: 'browser',
  minify: true,
})
if (!result.success) {
  for (const log of result.logs) console.error(log)
  process.exit(1)
}
await cp(join(APP, 'index.html'), join(DIST, 'index.html'))
for (const path of FROM_SITE)
  await cp(join(WWW, path), join(DIST, path), { recursive: true })

// The starting character, offline. A path's ?v= is the CDN's cache key; the
// file is stored without it, and a static server ignores the query.
const offline: string[] = await Bun.file(join(APP, 'offline.json')).json()
let bytes = 0
for (const path of offline) {
  const file = path.replace(/\?.*$/, '')
  const cached = join(CACHE, file)
  if (!existsSync(cached)) {
    const r = await fetch(CDN + path)
    if (!r.ok) {
      console.error(
        `app: ${CDN + path} is ${r.status}; run \`bun app/offline-list.ts\``
      )
      process.exit(1)
    }
    await mkdir(dirname(cached), { recursive: true })
    await Bun.write(cached, await r.arrayBuffer())
  }
  bytes += Bun.file(cached).size
  await mkdir(dirname(join(DIST, 'cdn', file)), { recursive: true })
  await cp(cached, join(DIST, 'cdn', file))
}
console.log(
  `app: staged ${DIST} (offline: ${offline.length} files, ${(
    bytes / 1e6
  ).toFixed(1)} MB)`
)
