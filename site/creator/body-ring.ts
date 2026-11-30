// Press and hold on the character for a ring of what the part pressed can
// change (tosijs-3d's b3d.meshMenu): its hair, a garment, the eyes, the skin.
// It works by mouse, touch, pad and in a headset, where it is how the creator
// is driven without its panel.
//
// Which part a mesh is comes from how tosijs-3d's character names them: a
// MakeHuman proxy is `proxy-<name>` (hair, brows, a garment: the setting whose
// value is that name), Quaternius hair is `hair-<n>`, the eyes `eye_<side>`,
// and anything else of the character's is the body. tosijs-3d has no public
// "which part is this mesh" yet: upstream ask #4454.

import type { RadialItem } from 'tosijs-3d/radial-menu'

/** The settings a hold on hair offers, in the order they are looked for. */
export const HAIR_KEYS = ['hair', 'beard', 'moustache', 'brows'] as const

export type BodyPart =
  | { kind: 'hair'; key: string }
  | { kind: 'garment'; key: string }
  | { kind: 'eyes' }
  | { kind: 'body' }

/**
 * Which part of the character a mesh is, from its name and the settings it
 * was dressed from (`slots`: the clothing slots).
 */
export function partOfMesh(
  name: string,
  settings: Record<string, unknown>,
  slots: readonly string[]
): BodyPart {
  if (name.startsWith('eye_')) return { kind: 'eyes' }
  if (name.startsWith('hair-')) return { kind: 'hair', key: 'hair' }
  if (name.startsWith('brows-')) return { kind: 'hair', key: 'brows' }
  if (name.startsWith('proxy-')) {
    const worn = name.slice('proxy-'.length)
    const hair = HAIR_KEYS.find((k) => settings[k] === worn)
    if (hair) return { kind: 'hair', key: hair }
    const slot = slots.find((k) => settings[k] === worn)
    if (slot) return { kind: 'garment', key: slot }
  }
  return { kind: 'body' }
}

/** What a ring needs from the creator: read and write a setting, and the lists. */
export interface RingSource {
  get(key: string): unknown
  set(key: string, value: unknown): void
  choices(key: string): string[]
  hairColours: Array<{ name: string; base: string }>
  irisColours: Array<{ name: string; value: string }>
  eyeStyles: readonly string[]
  skinTones: readonly string[]
  /** A mesh body is as made: no skin ring. */
  madeHuman: boolean
}

const words = (s: string) => s.replace(/[_-]+/g, ' ')

/** One choice of a setting per slice, the current one checked. */
function pickFrom(
  src: RingSource,
  key: string,
  options: readonly string[]
): RadialItem[] {
  return options.map((o) => ({
    label: words(o),
    checked: src.get(key) === o,
    handleSelect: () => src.set(key, o),
  }))
}

/** The ring for a part, or none (nothing to change there). */
export function ringFor(part: BodyPart, src: RingSource): RadialItem[] {
  switch (part.kind) {
    case 'hair': {
      const key = part.key
      const styles = src.choices(key).filter((c) => c !== 'none')
      return [
        {
          label: key === 'hair' ? 'style' : words(key),
          icon: 'hair',
          items: () => pickFrom(src, key, styles),
        },
        {
          label: 'colour',
          icon: 'colorPicker',
          items: () =>
            src.hairColours.map((c) => ({
              label: words(c.name),
              color: c.base,
              checked: src.get('hairBase') === c.base,
              handleSelect: () => src.set('hairBase', c.base),
            })),
        },
        {
          label: 'none',
          icon: 'close',
          apart: true,
          handleSelect: () => src.set(key, 'none'),
        },
      ]
    }
    case 'garment': {
      const key = part.key
      return [
        {
          label: `other ${words(key)}`,
          icon: 'clothing',
          items: () =>
            pickFrom(
              src,
              key,
              src.choices(key).filter((c) => c !== 'none')
            ),
        },
        {
          label: 'take off',
          icon: 'close',
          apart: true,
          handleSelect: () => src.set(key, 'none'),
        },
      ]
    }
    case 'eyes':
      return [
        {
          label: 'eye colour',
          icon: 'colorPicker',
          items: () =>
            src.irisColours.map((c) => ({
              label: c.name,
              color: c.value,
              checked: src.get('irisColour') === c.value,
              handleSelect: () => src.set('irisColour', c.value),
            })),
        },
        {
          label: 'eye art',
          icon: 'eyes',
          items: () => pickFrom(src, 'eyeStyle', src.eyeStyles),
        },
      ]
    case 'body': {
      if (!src.madeHuman) return []
      const last = src.skinTones.length - 1
      const tone = Number(src.get('tone'))
      return src.skinTones.map((color, i) => ({
        label: `tone ${i + 1}`,
        color,
        checked: Math.round(tone * last) === i,
        handleSelect: () => src.set('tone', i / last),
      }))
    }
  }
}
