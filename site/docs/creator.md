# Creator

<!--{"pin": "top", "order": 0, "description": "Make a character in the browser, then download it as a GLB, view it in three.js, or share it as a link."}-->

<dramatis-creator></dramatis-creator>

## Using it

- **Shape** the character in the scene's panel (the owl on the bar at the
  top left opens and closes it), a tab for each part: body (vital stats, shape and ancestry), skin, eyes, face,
  hair and clothes, and **hold**. **Motion** sets them walking, dancing or standing still,
  and **character** names it, saves, loads and moves the file. Drag to turn the
  camera, scroll or pinch to zoom.
- **Clips in the file.** By default an exported GLB carries no animation:
  UAL's clips play on it by name in any engine. **in exported GLBs**, a table in
  the Motion tab, picks clips for the file to carry instead (tick each one), each retargeted onto
  the character (Walk, Dance and the rest; CC0, by Quaternius). The viewer
  plays them, and the character file and share links keep the choice. VRM
  files carry none.
- **Trim a clip.** Under the clip in the Motion tab is its playback bar:
  play, scrub, speed, and two trim handles that set where the loop starts
  and ends. The preview loops over the trim, and an exported GLB carries the
  trimmed range under the clip's own name. **best loop** moves the trim's
  ends to where the poses match (UAL's clips already loop cleanly whole, so
  it matters once you have trimmed); **whole clip** drops the trim. Each
  clip keeps its own trim, in the character file and share links.
- **Something in the hand.** **Hold** puts one of Tonio's weapons (guns,
  blades, a plasma blade, a buckler, a game controller; CC0) in the right
  hand. The grip is set per kind of item: adjust it on one sword and every
  one-handed blade follows. Exported GLBs carry the item on a `weapon_r`
  joint under the hand, where Unity and Unreal attach items of their own; it
  adds about 7 MB (the weapons' texture atlas). VRM files carry none.
- **Press and hold on the character** for a ring of what that part can
  change: the hair (style, colour, none), a garment (another one, or take it
  off), the eyes (colour, eye art) or the skin (its tone). Drag toward a
  slice and let go; a quick press or a drag turns the camera as usual. It
  works with a mouse, a finger, a gamepad and in a headset. On a gamepad,
  holding D-pad up shows the bar's menus as a ring too.
- **Undo and redo** are the arrows at the top right of the panel, or ⌘Z and
  ⇧⌘Z (Ctrl on Windows and Linux). A slider's drag is one step; loading a
  character or rigging a body is one too.
- **Bring your own hero.** **body**, at the top of the panel, is
  MakeHuman's (shaped with the sliders) or a mesh: one of the AI-made cast,
  or **open a mesh file (.glb)…** of your own (from Meshy, Tripo, a modeller).
  The cast come rigged by hand. **rig** opens
  [tosijs-3d](https://3d.tosijs.net)'s rig tool on the body: on a mesh of
  your own it guesses where the joints go, you drag any that are wrong while
  it plays a clip, and **done** makes it the body, rigged. It exports like any other
  character, GLB and VRM, on the same skeleton. Your own mesh is kept in
  this browser and goes into exported files and character files, but **a
  share link can't carry it** (a link holds settings, not meshes): the link
  says so, and opens with MakeHuman's body. Its licence is yours to know, so
  the export marks it as not stated (`NOASSERTION`).
- **Export** (the arrow out of a tray, on the bar) views, downloads and shares
  the character, and picks the skeleton's joint names. **Dramatis** (the menu beside it) has the intro shown on
  a first visit, the demos, tosijs-3d's character builder and these docs.
  The square at the end of the bar makes the scene fill the screen.
- **View in three.js** exports a GLB and opens it in Dramatis's three.js
  viewer in a new tab. The file goes to the viewer through this browser's
  storage, not over the network, and is deleted after a day.
- **View in Unity** does the same in the [Unity player](/unity/): Unity 6's
  Web player loads the export with glTFast, and you walk the character
  round, as in the three.js demo.
- **Download GLB** saves the same file. It follows the
  [export format](/export-format/): metres, Y-up, a UE-named skeleton (or
  Mixamo names, from **Skeleton names** in the Export menu) and the face's
  expressions as morph targets, with every asset's licence written inside.
- **Pictures**, in the Export menu, makes the file's pictures smaller: at
  most 2048, 1024 or 512 pixels on a side, and **Compress** turns pictures
  with no see-through parts into JPEGs where that is smaller. The default
  character's pictures are already 1024, so at 512 its GLB goes from 4.9 to
  3.1 MB. GLB and VRM downloads and both viewers follow it; as made is the
  default.
- **Share link** makes a link that opens this character here. It holds the
  settings and nothing else, so it works without an account; the link is
  copied to the clipboard when the browser allows it.
- **Character** (in the panel) keeps characters in this browser: the one you
  are working on comes back when you return. **Save…** asks for a name and
  keeps it; **rename…** renames the saved one you picked. **Export character
  (.json)** saves a `tosijs-character` file, which **import character
  (.json)** reads back here or in tosijs-3d. (To open a GLB, use the
  [viewer](/viewer/) or the [demo](/demo/).)
- **[Walk them round](/demo/)**: the three.js demo offers every character
  saved in this browser, the one you are working on first.

When an export cannot be made, a note over the scene says why, and your
character is kept.

**Download VRM** saves a [VRM 1.0](/vrm/) avatar, for VTuber apps and VRM
viewers: the GLB plus VRM's bone map, expressions and licence terms, always
in the T-pose with UE names (the naming choice does not apply). It has been
checked with three-vrm and run in VCam, a macOS VTuber app.

## What it is made of

Every asset the creator shows is CC0 (public domain), except the skin
tones, which are CC BY 4.0 and credited in every export:

| Asset | Source | Licence |
| --- | --- | --- |
| The body, its shapes, eyes, teeth, hair, brows, clothes | [MakeHuman](http://www.makehumancommunity.org) (hm08 and its system assets) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| More clothes: t-shirts, a sweater, a bodice top, wool trousers, cargo trousers, denim shorts, a dinner suit, a bodysuit, three pairs of shoes, gloves and a cloche hat | MakeHuman community authors (Margaret Toigo, Cortu, Elvaerwyn, Joel Palmius, MatCreator, Aethelraed_Unraed), from MakeHuman's asset packs, each checked one by one | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| The eye art (**eye art**: basic or anime), its iris recoloured | Tonio Loewald, original | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| More hairstyles and brows (not exportable yet) | [Quaternius](https://quaternius.com) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| The weapons (**Hold**) | Tonio Loewald, original | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| The skin tones | [Monk Skin Tone Scale](https://skintone.google), by Dr. Ellis Monk and Google | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| The AI-made cast (**body**: the four meshes besides MakeHuman's), rigged here | Tonio Loewald, with Gemini (reference sheets) and Meshy (meshes, on a paid plan) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| The skeleton, and the animations (the preview's, and the clips you pick to export) | Quaternius' Universal Animation Library | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

MakeHuman's data is used as published; its code is not (Dramatis
reimplements what it needs from the file formats). An exported file lists
the assets it actually contains, each with its source and licence, in
`asset.extras.dramatis.licences`. The full list is on the
[licences page](/licences/).

The creator runs on [tosijs-3d](https://3d.tosijs.net)'s character system,
the same one as its [character builder](https://3d.tosijs.net/character-builder/),
whose rig tool it hosts for mesh bodies. The builder's tailor is not here
yet: garments made with it don't export yet.

## Size

The page itself is small. The creator loads its 3D engine and the body data
when it opens: about 2.6 MB of script (compressed; the build fails past
2.66 MB), 1.5 MB of animation clips from this site, and about 19 MB of models
from `cdn.tosijs.net`, most of it a hair library the default character
doesn't wear. All of it is cached after the first visit. It works best on a desktop
or a recent flagship phone (it runs well on an iPhone 17 Pro). On a mid-range
phone over slow 4G that first visit takes well over a minute, and a repeat
visit about 9 s, so on a phone or tablet the creator says so while it loads.

## Known issues

- **Quaternius hairstyles and brows do not export yet.** The panel offers
  them (they are CC0), but **View in three.js**, **View in Unity** and **Download GLB** then
  stop with "Quaternius hair does not export yet". MakeHuman's hairstyles
  and brows (the default) export.
- **Layering is not checked yet.** Each garment was tested alone at the
  slider extremes, not in pairs: the wool trousers' waistband shows through
  the sweater's hem.
- The export is plainer than the scene: the skin is one colour (no lips),
  the lashes a dark card, and the creator's skin, hair and cloth shading
  stay behind. The eyes match: the creator paints the same eye art the
  export carries. [Export](/export/) lists what does not travel yet.
- **A mesh body exports as it is made.** No face expressions (a mesh has
  none of MakeHuman's face units), no hair or clothes beyond its own, and its
  height as the file has it: Meshy makes every model 1.9 units tall, so an
  AI-made character exports 1.9 m tall.
- The creator's bundle carries its own copy of tosijs beside the site's, so
  the console notes a few elements "already defined". It is harmless.
