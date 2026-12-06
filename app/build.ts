// Stages the app's web build in app/dist/ from the site's (`bun run build`
// first): the page and its glue, the creator's heavy half, the files it loads
// from the site root, and the three.js viewer. tosijs-native wraps what is here.
import { cp, mkdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const APP = import.meta.dir
const WWW = join(APP, '..', 'www')
const DIST = join(APP, 'dist')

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
console.log(`app: staged ${DIST}`)
