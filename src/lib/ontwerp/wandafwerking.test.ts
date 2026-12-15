import { describe, expect, it } from 'vitest'
import { compact, leegOntwerp, MUURKLEUREN, normWandAfwerking, normaliseerOntwerp, PANELEN, uitCompact, type Kamer } from './model'

const k: Kamer = { L: 400, B: 300, H: 260, tegelH: 0, type: 'schilderwerk' }

describe('muurkleur en akoestische panelen', () => {
  it('heeft populaire muurkleuren en paneeluitvoeringen', () => {
    expect(MUURKLEUREN.length).toBeGreaterThanOrEqual(8)
    expect(MUURKLEUREN.every((m) => /^#[0-9A-F]{6}$/.test(m.kleur))).toBe(true)
    expect(PANELEN.map((p) => p.id)).toContain('eiken-zwart')
    expect(PANELEN.map((p) => p.id)).toContain('walnoot-zwart')
  })
  it('normaliseert alleen geldige keuzes', () => {
    expect(normWandAfwerking(null)).toBeUndefined()
    expect(normWandAfwerking({ kleur: 'rood', accentWand: 'plafond', accentKleur: '#C07A57', paneelWand: 'boven', paneel: 'onbekend' })).toBeUndefined()
    expect(normWandAfwerking({ kleur: '#9db29a', accentWand: 'links', accentKleur: '#c07a57', paneelWand: 'boven', paneel: 'eiken-zwart' })).toEqual({
      kleur: '#9DB29A',
      accentWand: 'links',
      accentKleur: '#C07A57',
      paneelWand: 'boven',
      paneel: 'eiken-zwart',
    })
    // accent/paneel zonder wand of kleur valt weg
    expect(normWandAfwerking({ accentKleur: '#C07A57', paneel: 'eiken-zwart' })).toBeUndefined()
  })
  it('blijft bewaard via normaliseren en de offerte-link', () => {
    const wa = { kleur: '#9DB29A', accentWand: 'links', accentKleur: '#C07A57', paneelWand: 'boven', paneel: 'walnoot-zwart' } as const
    const o = { ...leegOntwerp('schilderwerk'), wandAfwerking: { ...wa } }
    expect(normaliseerOntwerp(JSON.parse(JSON.stringify(o)), 'schilderwerk').wandAfwerking).toEqual(wa)
    expect(uitCompact(JSON.parse(JSON.stringify(compact(o, k))))!.ontwerp.wandAfwerking).toEqual(wa)
    // oude links zonder wandafwerking
    expect(uitCompact(JSON.parse(JSON.stringify(compact(leegOntwerp('schilderwerk'), k))))!.ontwerp.wandAfwerking).toBeUndefined()
  })
})
