import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { schrijfSeo } from './genereer.mjs'

const css = readFileSync(join(__dirname, '../../src/index.css'), 'utf8')
const kleur = (naam: string) => {
  const m = css.match(new RegExp(`--color-${naam}:\\s*(#[0-9a-f]{6})`, 'i'))
  if (!m) throw new Error(`kleur ${naam} ontbreekt`)
  return m[1]
}
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

describe('huisstijl: merkgeel + werkblauw-inkt', () => {
  it('het merkgeel is #FFC41F en de inkt is donkerblauw', () => {
    expect(kleur('gold-400').toLowerCase()).toBe('#ffc41f')
    expect(kleur('ink').toLowerCase()).toBe('#12263a')
  })
  it('knoptekst op merkgeel haalt AAA-contrast (≥ 7:1)', () => {
    expect(contrast(kleur('ink'), kleur('gold-400'))).toBeGreaterThanOrEqual(7)
  })
  it('lopende tekst en kleine labels halen minstens AA (≥ 4,5:1) op wit en op de zachte achtergronden', () => {
    for (const fg of ['ink', 'ink-soft', 'ink-muted', 'gold-700']) {
      expect(contrast(kleur(fg), kleur('paper')), `${fg} op paper`).toBeGreaterThanOrEqual(4.5)
    }
    expect(contrast(kleur('gold-700'), kleur('gold-100'))).toBeGreaterThanOrEqual(4.5)
    expect(contrast(kleur('ink-muted'), kleur('sand-100'))).toBeGreaterThanOrEqual(4.5)
  })
  it('gebruikt geen sierlettertype meer (Cormorant) in de CSS', () => {
    expect(css).not.toMatch(/cormorant/i)
  })
  it('de statische SEO-pagina’s dragen dezelfde huisstijl als de app (geel, inkt, duimstok)', () => {
    const uit = mkdtempSync(join(tmpdir(), 'merk-'))
    schrijfSeo(uit, '/', false)
    const html = readFileSync(join(uit, 'badkamer-offerte-maken-app/index.html'), 'utf8')
    expect(html).toContain('#FFC41F')
    expect(html).toContain('class="strook"')
    expect(html).toContain('<b>klaar</b>')
    expect(html).not.toContain('#F5EFE6')
    expect(html).not.toContain('#2B2623')
  })
})
