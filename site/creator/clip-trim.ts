// Trimming the clips an export carries (tosijs-3d's clip-edit). A trim is
// where the loop starts and ends, as fractions of the clip (0..1), so it
// reads the same on the preview's frames and on the clip file's seconds. It is
// kept per clip in the character (settings.clipTrims); an export carries the
// trimmed range under the clip's own name, so engines still play it by name.

import { bestLoop, trimClip } from 'tosijs-3d/clip-edit'
import type { GlbClip, GlbClipSource } from 'tosijs-3d/glb-clips'
import { ualClips, type ExportClip } from '../../src/clips'

export interface ClipTrim {
  /** Where the loop starts, as a fraction of the clip. */
  from: number
  /** Where it ends, as a fraction of the clip. */
  to: number
}

export type ClipTrims = Record<string, ClipTrim>

/** A trim worth keeping: inside the clip, in order, and not the whole clip. */
export function cleanTrim(trim: ClipTrim): ClipTrim | null {
  const from = Math.max(0, Math.min(1, trim.from))
  const to = Math.max(0, Math.min(1, trim.to))
  if (!(to > from) || (from <= 1e-3 && to >= 1 - 1e-3)) return null
  return { from, to }
}

const at = (clip: GlbClip, f: number) =>
  clip.start + f * (clip.end - clip.start)
const fraction = (clip: GlbClip, t: number) =>
  (t - clip.start) / (clip.end - clip.start || 1)

/**
 * The export's clips (UAL's, by name), each trimmed as `trims` says. A trimmed
 * clip is added to a copy of the source beside the clip it came from, and
 * exported under the clip's own name.
 */
export function trimmedClips(
  source: GlbClipSource,
  names: readonly string[],
  trims: ClipTrims
): ExportClip[] {
  const cut: GlbClip[] = []
  for (const name of names) {
    const trim = trims[name] && cleanTrim(trims[name]!)
    const clip = source.clips.find((c) => c.name === name)
    if (trim && clip)
      cut.push(
        trimClip(clip, at(clip, trim.from), at(clip, trim.to), `${name} trim`)
      )
  }
  if (cut.length === 0) return ualClips(source, names)
  const withCuts: GlbClipSource = {
    ...source,
    clips: [...source.clips, ...cut],
  }
  return ualClips(withCuts, names).map((e) =>
    cut.some((c) => c.name === `${e.clip} trim`)
      ? { ...e, clip: `${e.clip} trim`, name: e.clip }
      : e
  )
}

/** The best loop near a trim (bestLoop), as a trim; null if none is found. */
export function bestTrim(
  source: GlbClipSource,
  name: string,
  trim: ClipTrim | null
): ClipTrim | null {
  const clip = source.clips.find((c) => c.name === name)
  if (!clip) return null
  const r = bestLoop(source, clip, {
    from: at(clip, trim?.from ?? 0),
    to: at(clip, trim?.to ?? 1),
  })
  if (!Number.isFinite(r.cost)) return null
  return { from: fraction(clip, r.from), to: fraction(clip, r.to) }
}
