// The app's page: the creator, with tosijs-native as its host (site/creator/host.ts).
// An export goes to the share sheet, a link to the browser, and the three.js
// viewer, bundled with the app, opens over the creator.
import { createNative, nativeBridge } from 'tosijs-native'
import { setCreatorHost } from '../site/creator/host'
import config from './tosijs-native.config'

/** Where the site's own pages are, for links the app does not carry. */
const SITE = 'https://dramatis.tosijs.net'
/** Pages bundled with the app (build.ts), shown in it. */
const IN_APP = ['/viewer/']

const native = await createNative(
  config,
  nativeBridge({ capabilities: config.capabilities })
)

/** One of the app's own pages, over the creator, with Done to come back. */
function showPage(url: string) {
  document.querySelector('.app-page')?.remove()
  const page = document.createElement('div')
  page.className = 'app-page'
  const done = document.createElement('button')
  done.textContent = 'Done'
  done.onclick = () => page.remove()
  const header = document.createElement('header')
  header.append(done)
  const frame = document.createElement('iframe')
  frame.src = url
  page.append(header, frame)
  document.body.append(page)
}

setCreatorHost({
  async save(bytes, name, type) {
    const data =
      typeof bytes === 'string' ? new TextEncoder().encode(bytes) : bytes
    if (native.can('share')) {
      const { status } = await native.share({
        title: name,
        files: [{ name, type, data }],
      })
      if (status !== 'unavailable') return status === 'shared'
    }
    return native.files.write(name, data)
  },
  open(href) {
    if (IN_APP.some((p) => href.startsWith(p))) return showPage(href)
    void native.openExternal(href.startsWith('/') ? SITE + href : href)
  },
  view: showPage,
  async shareUrl(url, title) {
    const { status } = await native.share({ title, url })
    return status === 'shared'
  },
})

// After the host is set: the element reads it as the creator mounts.
await import('../site/creator/element')
await native.ready()
