import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { readGlbClips } from 'tosijs-3d/glb-clips'
import { bestTrim, cleanTrim, trimmedClips } from './clip-trim'

const STARTER = join(
  import.meta.dir,
  '..',
  'static',
  'clips',
  'ual-starter.glb'
)
const source = async () =>
  readGlbClips(new Uint8Array(await Bun.file(STARTER).arrayBuffer()))

describe('clip trims', () => {
  test('cleanTrim clamps, and drops a trim that is the whole clip or empty', () => {
    expect(cleanTrim({ from: -1, to: 0.5 })).toEqual({ from: 0, to: 0.5 })
    expect(cleanTrim({ from: 0, to: 1 })).toBeNull()
    expect(cleanTrim({ from: 0.6, to: 0.4 })).toBeNull()
  })

  test('an export carries the trimmed range under the clip’s own name', async () => {
    const s = await source()
    const walk = s.clips.find((c) => c.name === 'Walk_Loop')!
    const clips = trimmedClips(s, ['Walk_Loop', 'Idle_Loop'], {
      Walk_Loop: { from: 0.25, to: 0.75 },
    })
    expect(clips.map((c) => c.name ?? c.clip)).toEqual([
      'Walk_Loop',
      'Idle_Loop',
    ])
    const cut = clips[0]!.from.clips.find((c) => c.name === clips[0]!.clip)!
    expect(clips[0]!.clip).not.toBe('Walk_Loop')
    expect(cut.end - cut.start).toBeCloseTo((walk.end - walk.start) / 2, 2)
    // The untrimmed clip is UAL's as it was.
    expect(clips[1]!.clip).toBe('Idle_Loop')
    expect(clips[1]!.name).toBeUndefined()
  })

  test('no trims: the clips as ualClips gives them', async () => {
    const s = await source()
    const clips = trimmedClips(s, ['Walk_Loop'], {})
    expect(clips[0]!.from).toBe(s)
  })

  test('bestTrim finds a loop inside the clip', async () => {
    const s = await source()
    const t = bestTrim(s, 'Walk_Loop', { from: 0.1, to: 0.9 })!
    expect(t.from).toBeGreaterThanOrEqual(0)
    expect(t.to).toBeLessThanOrEqual(1)
    expect(t.to).toBeGreaterThan(t.from)
  })
})
