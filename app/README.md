# Dramatis, the app

The creator as a native app for iOS, iPadOS, macOS and Android, built with
[tosijs-native](https://native.tosijs.net/) from the site's build. Not for the stores until
it is considerably more than the website.

```sh
bun run build                                   # the site, into www/
bun run app                                     # stage it (build.ts) and build every target
cd app && bunx tosijs-native run --target ios   # or android: build, install and open
```

- `tosijs-native.config.ts`: the app's id (`com.loewald.dramatis`) and what it may do: fetch
  from the CDN, share, keep files, open https links outside itself.
- `main.ts`: the page's glue. It sets the creator's host (`site/creator/host.ts`), so an
  export goes to the share sheet, a link to the browser, and View in three.js shows the
  bundled viewer over the creator.
- `build.ts`: what is staged from `www/` into `dist/`: the creator, the clips and art it loads
  by path, the three.js viewer, and the starting character's CDN files under `/cdn/`.
- `offline.json`: those CDN files (77, 5.2 MB: the MakeHuman body, its outfit, hair and
  textures). When the CDN does not answer at start, the app points tosijs-3d's asset base at
  its own copy and says it is offline; other bodies, clothes and hair still need the network.
  The files are named by their content, so a copy never goes stale; when the starting
  character changes, `bun app/offline-list.ts` records the new list (build.ts refuses a list
  the CDN no longer serves). Downloads are cached in `.cache/app-offline/`.
