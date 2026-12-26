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

describe('vakpagina badkamer-offerte-maken', () => {
  const paginas = seoPaginas() as Pagina[]
  const pad = 'badkamer-offerte-maken/'
  const pagina = paginas.find((p) => p.pad === pad)!
  const uit = mkdtempSync(join(tmpdir(), 'seo-vakpagina-'))
  schrijfSeo(uit, '/', false)
  const html = readFileSync(join(uit, pad, 'index.html'), 'utf8')

  it('staat één keer in de pagina’s en in de sitemap, met unieke titel en meta', () => {
    expect(paginas.filter((p) => p.pad === pad)).toHaveLength(1)
    expect(pagina.titel).toBe('Badkamer offerte maken | Maatklaar')
    expect(pagina.h1).toBe('Badkamer offerte maken')
    expect(pagina.meta.toLowerCase()).toContain('badkamer offerte maken')
    expect(html).toContain('<link rel="canonical" href="https://maatklaar.nl/badkamer-offerte-maken/">')
    expect(html).not.toContain('noindex')
    expect(readFileSync(join(uit, 'sitemap.xml'), 'utf8')).toContain('<loc>https://maatklaar.nl/badkamer-offerte-maken/</loc>')
  })

  it('toont de goedgekeurde hero, stappen, voorbeeld-offerte en merkvoet', () => {
    for (const tekst of [
      'VOOR BADKAMERINSTALLATEURS EN TEGELZETTERS',
      'Offerte klaar voor je wegrijdt.',
      'Maak gratis je eerste offerte',
      'Word tester',
      'Gratis te testen · geen account nodig · geen betaalgegevens',
      'Zo maak je de offerte',
      'Meten bij de klant',
      'Plattegrond en 3D',
      'Offerte met je eigen prijzen',
      'Dit is wat je klant ontvangt',
      'FICTIEF VOORBEELD',
      'Eerlijk over de prijzen in het voorbeeld',
      'Gemaakt met Maatklaar',
      'Offerte klaar voor je wegrijdt · ',
    ]) expect(html, tekst).toContain(tekst)
    expect(html).toContain('foto/badkamer-impressie-1000.webp')
    expect(html).toContain('Beeld: AI-impressie; de plattegrond en maten blijven leidend')
    expect(html).toContain('<meta property="og:image" content="https://maatklaar.nl/deelbeeld.jpg">')
    expect(html).toContain('<meta name="twitter:image" content="https://maatklaar.nl/deelbeeld.jpg">')
    expect(html).toContain('zo-ziet-maatklaar-eruit/img/2-ontwerp.webp')
    expect(html).toContain('zo-ziet-maatklaar-eruit/img/3-3d.webp')
  })

  it('voorbeeldbedragen zijn gelijk aan de demo in de app (testerroute-fix)', () => {
    for (const bedrag of ['€ 5.243,37', 'Arbeid: 74 uur × € 72,50', '€ 5.365,00', 'Onvoorzien (5%)', '€ 530,42', '€ 11.138,79', 'grondslag € 9.205,61 · btw € 1.933,18'])
      expect(html, bedrag).toContain(bedrag)
    expect(html).not.toContain('13.257')
    expect(html).not.toContain('6.595,24')
    expect(html).not.toContain('91,9 uur')
  })

  it('knoppen leiden naar de gratis route, het testersblok, WhatsApp en de belknop', () => {
    expect(html).toContain('href="/#/nieuw"')
    expect(html).toContain('href="#tester"')
    expect(html).toContain('Ik wil tester worden')
    expect(html).toContain('Stel je vraag via WhatsApp')
    expect(html).toContain('data-wa=')
    // WhatsApp-nummer niet in de link; belnummer bewust zichtbaar op Marius' keuze (belknop)
    expect(html).not.toMatch(/wa\.me\/\d/)
    expect(html).toContain('href="tel:+31640210974"')
    expect(html).toContain('Bel Maatklaar · 06 40210974')
    expect(html).toContain('17.00–20.00')
    expect(html).toContain('dezelfde avond teruggebeld')
  })

  it('heeft de vijf goedgekeurde vragen, ook als FAQPage structured data', () => {
    expect(pagina.faq).toHaveLength(5)
    expect(pagina.faq[0][0]).toBe('Moet ik een account aanmaken?')
    expect(pagina.faq[4][0]).toBe('Is Maatklaar echt gratis?')
    const blokken = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]))
    const faq = blokken.find((b) => b['@type'] === 'FAQPage')
    expect(faq.mainEntity).toHaveLength(5)
    expect(JSON.stringify(blokken)).not.toMatch(/aggregateRating|"review"|"offers"|"price"/)
  })

  it('belooft niets wat niet mag', () => {
    const tekst = (pagina.inhoud + JSON.stringify(pagina.faq) + pagina.meta + pagina.titel).toLowerCase()
    expect(tekst).not.toMatch(/slimmer wonen|afbouw|tekent meteen|kvk/)
    expect(tekst).not.toMatch(/\d+\s*(gebruikers|testers|reviews|sterren)/)
  })

  it('alle interne links verwijzen naar bestaande pagina’s', () => {
    const bestaand = new Set(paginas.map((p) => p.pad))
    for (const [, ls] of pagina.links) for (const [h] of ls) expect(bestaand.has(h), h).toBe(true)
  })
})
