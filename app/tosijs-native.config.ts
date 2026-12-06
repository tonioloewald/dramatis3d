// Dramatis as a native app (tosijs-native): the creator in the platform's own
// web view, for iOS, iPadOS, macOS and Android. Not for the stores until it is
// considerably more than the website (owner, 2026-12-06). `bun run app` stages
// the web build (app/build.ts) and builds the shells into app/native/.
import { defineConfig } from 'tosijs-native'

export default defineConfig({
  appId: 'com.loewald.dramatis',
  name: 'Dramatis',
  shortName: 'Dramatis',
  version: '0.1.0',
  products: [],
  achievements: [],
  targets: ['ios', 'mac-direct', 'android'],
  capabilities: {
    // The body, garments and hair come from the CDN; the clips are bundled.
    network: ['https://cdn.tosijs.net/'],
    // An export goes out through the share sheet (save to Files, AirDrop,
    // another app), or into the app's folder where there is no sheet.
    share: true,
    files: true,
    // The site's other pages, the docs and the licences open in the browser.
    openExternal: ['https://'],
  },
  icon: { square: 'icon.svg', background: '#2a3340' },
  usesNonExemptEncryption: false,
})
