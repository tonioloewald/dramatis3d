// A static host for the browser tests: www/ as GitHub Pages serves it (a path,
// its .html, or its index.html), plus any directories mounted under a prefix.

import { existsSync, statSync } from 'node:fs'
import { join, normalize } from 'node:path'

function fileIn(dir: string, path: string): string | null {
  const full = normalize(join(dir, decodeURIComponent(path)))
  if (!full.startsWith(dir)) return null
  for (const candidate of [full, `${full}.html`, join(full, 'index.html')])
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate
  return null
}

/** Serve `root` on a free port, with `mounts` (prefix -> directory) beside it. */
export function serveDir(
  root: string,
  mounts: Record<string, string> = {}
): ReturnType<typeof Bun.serve> {
  return Bun.serve({
    port: 0,
    fetch(req: Request) {
      const { pathname } = new URL(req.url)
      const mount = Object.keys(mounts).find((p) => pathname.startsWith(p))
      const found = mount
        ? fileIn(mounts[mount]!, pathname.slice(mount.length))
        : fileIn(root, pathname)
      return found
        ? new Response(Bun.file(found))
        : new Response('not found', { status: 404 })
    },
  })
}
