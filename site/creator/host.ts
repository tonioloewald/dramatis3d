// Where the creator runs, when it is not a plain web page. The native apps
// (app/, tosijs-native) set a host before the creator mounts; on the web there
// is none, and the creator saves to the browser's downloads and opens tabs.
//
// It is a global, not a module's state, because the creator is two bundles
// (element.ts in the page's, app.ts in its own), each with its own modules.

export interface CreatorHost {
  /** Hand a file to the person (the share sheet); false if they cancelled. */
  save(bytes: Uint8Array | string, name: string, type: string): Promise<boolean>
  /** Open a link: a site path ('/docs/') or an https URL. */
  open(href: string): void
  /** Show one of this app's own pages (the viewer) over the creator. */
  view(url: string): void
  /** Share a link (the share sheet); false if it was not shared. */
  shareUrl(url: string, title: string): Promise<boolean>
  /**
   * Where tosijs-3d's assets come from, when not the CDN: the app's own copy
   * of the starting character's files, used when the CDN cannot be reached.
   */
  assetBase?: string
  /** Shown once the creator is up, e.g. that it is working offline. */
  notice?: string
}

const KEY = '__dramatisCreatorHost'

/** The host the page set, or undefined on the web. */
export function creatorHost(): CreatorHost | undefined {
  return (globalThis as Record<string, unknown>)[KEY] as CreatorHost | undefined
}

/** Set before the creator mounts. */
export function setCreatorHost(host: CreatorHost): void {
  ;(globalThis as Record<string, unknown>)[KEY] = host
}
