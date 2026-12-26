import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { schrijfSeo, seoPaginas } from './genereer.mjs'

type Pagina = {
  pad: string
  titel: string
  meta: string
  h1: string
  inhoud: string
  faq: [string, string][]
  links: [string, [string, string][]][]
}

describe('vakpagina inmeetsoftware', () => {
  const paginas = seoPaginas() as Pagina[]
  const pad = 'inmeetsoftware/'
  const pagina = paginas.find((p) => p.pad === pad)!
  const uit = mkdtempSync(join(tmpdir(), 'seo-inmeetsoftware-'))
  schrijfSeo(uit, '/', false)
  const html = readFileSync(join(uit, pad, 'index.html'), 'utf8')

  it('staat één keer in de pagina’s en in de sitemap, met titel, H1 en meta op de zoekterm', () => {
    expect(paginas.filter((p) => p.pad === pad)).toHaveLength(1)
    expect(pagina.titel).toBe('Inmeetsoftware voor aannemers en installateurs | Maatklaar')
    expect(pagina.h1).toBe('Inmeetsoftware voor aannemers en installateurs')
    expect(pagina.meta.toLowerCase()).toContain('inmeetsoftware voor aannemers en installateurs')
    expect(html).toContain('<link rel="canonical" href="https://maatklaar.nl/inmeetsoftware/">')
    expect(html).not.toContain('noindex')
    expect(readFileSync(join(uit, 'sitemap.xml'), 'utf8')).toContain('<loc>https://maatklaar.nl/inmeetsoftware/</loc>')
  })

  it('toont de hele keten, eerlijke vergelijking en merkvoet', () => {
    for (const tekst of [
      'Offerte klaar voor je wegrijdt.',
      'Maak gratis je eerste offerte',
      'Word Founding Tester',
      'Gratis te testen · geen account nodig · geen betaalgegevens',
      'Van inmeten tot factuur, in één keten',
      'Inmeten bij de klant',
      'Plattegrond',
      '3D met kleuren',
      'Offerte met je eigen prijzen',
      'Klant tekent via WhatsApp',
      'Meerwerk vastleggen',
      'Factuur',
      'Eerlijk: papier en Excel kunnen ook',
      'Gemaakt met Maatklaar',
    ]) expect(html, tekst).toContain(tekst)
    expect(html).toContain('zo-ziet-maatklaar-eruit/img/1-opmeten.webp')
    expect(html).toContain('zo-ziet-maatklaar-eruit/img/2-ontwerp.webp')
    expect(html).toContain('zo-ziet-maatklaar-eruit/img/3-3d.webp')
  })

  it('knoppen leiden naar de gratis route, Founding Tester, WhatsApp en de belknop', () => {
    expect(html).toContain('href="/#/nieuw"')
    expect(html).toContain('href="#tester"')
    expect(html).toContain('Ik wil Founding Tester worden')
    expect(html).toContain('levenslang het laagste tarief')
    expect(html).toContain('data-wa=')
    expect(html).not.toMatch(/wa\.me\/\d/)
    expect(html).toContain('href="tel:+31640210974"')
    expect(html).toContain('Bel Maatklaar · 06 40210974')
    expect(html).toContain('17.00–20.00')
    expect(html).toContain('dezelfde avond teruggebeld')
  })

  it('heeft FAQ met gratis testen en dag-1 prijzen, ook als FAQPage structured data', () => {
    const vragen = pagina.faq.map(([q]) => q)
    expect(vragen).toContain('Moet ik een account aanmaken?')
    expect(vragen).toContain('Is Maatklaar echt gratis?')
    expect(JSON.stringify(pagina.faq)).toContain('Dag 1')
    const blokken = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]))
    const faq = blokken.find((b) => b['@type'] === 'FAQPage')
    expect(faq.mainEntity).toHaveLength(pagina.faq.length)
    expect(JSON.stringify(blokken)).not.toMatch(/aggregateRating|"review"|"offers"|"price"/)
  })

  it('belooft niets wat niet mag en linkt intern naar homepage en vakpagina', () => {
    const tekst = (pagina.inhoud + JSON.stringify(pagina.faq) + pagina.meta + pagina.titel).toLowerCase()
    expect(tekst).not.toMatch(/slimmer wonen|afbouw|tekent meteen|kvk/)
    expect(tekst).not.toMatch(/\d+\s*(gebruikers|reviews|sterren)/)
    expect(html).toContain('href="/badkamer-offerte-maken/"')
    expect(html).toContain('href="/"')
    const bestaand = new Set(paginas.map((p) => p.pad))
    for (const [, ls] of pagina.links) for (const [h] of ls) expect(bestaand.has(h), h).toBe(true)
  })
})
