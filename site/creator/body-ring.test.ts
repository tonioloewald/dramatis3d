import { describe, expect, test } from 'bun:test'
import { partOfMesh, ringFor, type RingSource } from './body-ring'

const SLOTS = ['top', 'bottom', 'outfit', 'shoes', 'hat']
const settings = {
  hair: 'short02',
  brows: 'eyebrow001',
  beard: 'none',
  top: 'tshirt',
  shoes: 'sneakers',
  tone: 0.5,
}

describe('partOfMesh', () => {
  test('a proxy is the setting that wears it', () => {
    expect(partOfMesh('proxy-short02', settings, SLOTS)).toEqual({
      kind: 'hair',
      key: 'hair',
    })
    expect(partOfMesh('proxy-eyebrow001', settings, SLOTS)).toEqual({
      kind: 'hair',
      key: 'brows',
    })
    expect(partOfMesh('proxy-sneakers', settings, SLOTS)).toEqual({
      kind: 'garment',
      key: 'shoes',
    })
  })
  test('Quaternius hair, the eyes, and the rest', () => {
    expect(partOfMesh('hair-3', settings, SLOTS)).toEqual({
      kind: 'hair',
      key: 'hair',
    })
    expect(partOfMesh('eye_left', settings, SLOTS)).toEqual({ kind: 'eyes' })
    expect(partOfMesh('body', settings, SLOTS)).toEqual({ kind: 'body' })
    // A proxy nothing wears (teeth, lashes) is the body's.
    expect(partOfMesh('proxy-teeth', settings, SLOTS)).toEqual({
      kind: 'body',
    })
  })
})

describe('ringFor', () => {
  const made = (over: Partial<RingSource> = {}) => {
    const s: Record<string, unknown> = { ...settings, hairBase: '#000' }
    const src: RingSource = {
      get: (k) => s[k],
      set: (k, v) => {
        s[k] = v
      },
      choices: (k) =>
        k === 'shoes' ? ['none', 'sneakers', 'boots'] : ['none', 'short02'],
      hairColours: [{ name: 'black', base: '#000' }],
      irisColours: [{ name: 'blue', value: '#00f' }],
      eyeStyles: ['basic', 'anime'],
      skinTones: ['#fff', '#888', '#000'],
      madeHuman: true,
      ...over,
    }
    return { s, src }
  }
  const sub = (item: { items?: unknown }) =>
    typeof item.items === 'function' ? item.items() : item.items

  test('a garment: another one, or take it off (set apart)', () => {
    const { s, src } = made()
    const ring = ringFor({ kind: 'garment', key: 'shoes' }, src)
    expect(ring.map((i) => i.label)).toEqual(['other shoes', 'take off'])
    const others = sub(ring[0]!)
    expect(others.map((i: any) => [i.label, i.checked])).toEqual([
      ['sneakers', true],
      ['boots', false],
    ])
    others[1].handleSelect()
    expect(s.shoes).toBe('boots')
    expect(ring[1]!.apart).toBe(true)
    ring[1]!.handleSelect!()
    expect(s.shoes).toBe('none')
  })
  test('hair: style, colour, none', () => {
    const { s, src } = made()
    const ring = ringFor({ kind: 'hair', key: 'hair' }, src)
    expect(ring.map((i) => i.label)).toEqual(['style', 'colour', 'none'])
    expect(sub(ring[1]!)[0].checked).toBe(true)
    ring[2]!.handleSelect!()
    expect(s.hair).toBe('none')
  })
  test('skin: a slice per tone, MakeHuman only', () => {
    const { s, src } = made()
    const ring = ringFor({ kind: 'body' }, src)
    expect(ring.map((i) => i.checked)).toEqual([false, true, false])
    ring[2]!.handleSelect!()
    expect(s.tone).toBe(1)
    expect(ringFor({ kind: 'body' }, made({ madeHuman: false }).src)).toEqual(
      []
    )
  })
})
