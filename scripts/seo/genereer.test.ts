import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { schrijfSeo, seoPaginas } from './genereer.mjs'
import { nieuwProject } from '../../src/lib/defaults'
import { voorbeeldPrijsBron } from '../../src/lib/prices'
import { berekenAlles } from '../../src/lib/useCalc'
import { metVoorbeeldMaten } from '../../src/lib/voorbeeldMaten'

type SeoPagina = {
  pad: string
  titel: string
  meta: string
  h1: string
  inhoud: string
  faq: [string, string][]
  links: [string, [string, string][]][]
}

describe('seo-pagina offerte-badkamer-app', () => {
  const paginas = seoPaginas() as SeoPagina[]
  const paden = paginas.map((p) => p.pad)
  const landing = paginas.find((p) => p.pad === 'offerte-badkamer-app/')

  it('heeft unieke paden', () => {
    expect(paden).toEqual([...new Set(paden)])
  })

  it('is een korte landingspagina met demo- en startknop', () => {
    expect(landing).toBeTruthy()
    expect(landing!.h1).toBe('Badkamer offerte maken in een paar minuten')
    expect(landing!.titel).toBe('Badkamer offerte maken in een paar minuten | Maatklaar')
    expect(landing!.meta.toLowerCase()).toContain('opmeten en offerte in één app')
    expect(landing!.inhoud).toContain('Bekijk de demo')
    expect(landing!.inhoud).toContain('Start je eerste project – gratis')
    expect(landing!.inhoud).toContain('@/#/demo')
    expect(landing!.inhoud).toContain('badkamer-offerte-maken/')
    expect(landing!.inhoud).toContain('gratis-offerte-app-badkamerrenovatie/')
    expect(landing!.faq.length).toBeGreaterThanOrEqual(3)
  })

  it('wordt vanuit bestaande badkamerpagina’s terugverwezen', () => {
    const gids = paginas.find((p) => p.pad === 'badkamer-offerte-maken/')
    const app = paginas.find((p) => p.pad === 'gratis-offerte-app-badkamerrenovatie/')
    expect(gids!.inhoud).toContain('offerte-badkamer-app/')
    expect(app!.inhoud).toContain('offerte-badkamer-app/')
  })
})

describe('seo-pagina badkamer-offerte-maken-app', () => {
  const paginas = seoPaginas() as (SeoPagina & { ld?: unknown })[]
  const pad = 'badkamer-offerte-maken-app/'
  const pagina = paginas.find((p) => p.pad === pad)!
  const uit = mkdtempSync(join(tmpdir(), 'seo-'))
  schrijfSeo(uit, '/maatklaar/', false)
  const html = readFileSync(join(uit, pad, 'index.html'), 'utf8')

  it('richt zich op "badkamer offerte maken app" in title, meta en H1', () => {
    expect(pagina).toBeTruthy()
    expect(pagina.titel.toLowerCase()).toContain('badkamer offerte maken app')
    expect(pagina.titel.length).toBeLessThanOrEqual(70)
    expect(pagina.meta.toLowerCase()).toContain('badkamer offerte maken')
    expect(pagina.meta.length).toBeGreaterThanOrEqual(120)
    expect(pagina.meta.length).toBeLessThanOrEqual(165)
    expect(pagina.h1.toLowerCase()).toContain('badkamer offerte maken')
    expect(html).toContain('<link rel="canonical" href="https://maatklaar.nl/badkamer-offerte-maken-app/">')
    expect(html).not.toContain('noindex')
  })

  it('heeft nuttige inhoud: stappen, rekenvoorbeeld, FAQ en CTA naar demo en app', () => {
    expect(pagina.inhoud.length).toBeGreaterThan(3000)
    expect(pagina.inhoud).toContain('Rekenvoorbeeld')
    expect(pagina.inhoud).toContain('@/#/demo')
    expect(pagina.inhoud).toContain('@/#/nieuw')
    expect(pagina.faq.length).toBeGreaterThanOrEqual(6)
    expect(html).toContain('<details><summary>Hoe maak ik een badkamer offerte met een app?</summary>')
  })

  it('heeft FAQPage, BreadcrumbList, SoftwareApplication, HowTo en WebPage als geldige JSON-LD', () => {
    const blokken = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]))
    expect(blokken.map((b) => b['@type']).sort()).toEqual(['BreadcrumbList', 'FAQPage', 'HowTo', 'SoftwareApplication', 'WebPage'])
    const faq = blokken.find((b) => b['@type'] === 'FAQPage')
    expect(faq.mainEntity).toHaveLength(pagina.faq.length)
    const howto = blokken.find((b) => b['@type'] === 'HowTo')
    expect(howto.step).toHaveLength(5)
    // geen prijs, beoordeling of review verzinnen
    const ldTekst = JSON.stringify(blokken)
    expect(ldTekst).not.toMatch(/aggregateRating|"review"|"offers"|"price"/)
  })

  it('staat in de sitemap en krijgt interne links vanaf andere pagina’s en de footer', () => {
    const sitemap = readFileSync(join(uit, 'sitemap.xml'), 'utf8')
    expect(sitemap).toContain('<loc>https://maatklaar.nl/badkamer-offerte-maken-app/</loc>')
    const verwijzers = paginas.filter((p) => p.pad !== pad && (p.inhoud.includes(pad) || JSON.stringify(p.links).includes(pad))).map((p) => p.pad)
    expect(verwijzers).toEqual(expect.arrayContaining(['gratis-offerte-app/', 'gratis-offerte-app-badkamerrenovatie/', 'offerte-badkamer-app/', 'badkamer-offerte-maken/']))
    expect(readFileSync(join(uit, 'offerte-badkamer-app/index.html'), 'utf8')).toContain('/maatklaar/badkamer-offerte-maken-app/')
    expect(readFileSync(join(uit, 'keuken-offerte-maken/index.html'), 'utf8')).toContain('/maatklaar/badkamer-offerte-maken-app/') // footer
  })

  it('alle interne links van de pagina verwijzen naar bestaande pagina’s', () => {
    const bestaand = new Set(paginas.map((p) => p.pad))
    const doelen = [...pagina.inhoud.matchAll(/href="@\/([^"#]*)(?:#[^"]*)?"/g)].map((m) => m[1]).filter(Boolean)
    expect(doelen.length).toBeGreaterThanOrEqual(5)
    for (const d of doelen) expect(bestaand.has(d), d).toBe(true)
    for (const [, ls] of pagina.links) for (const [h] of ls) expect(bestaand.has(h), h).toBe(true)
  })

  it('belooft niets wat niet mag: geen prijzen, geen verboden namen of claims', () => {
    const tekst = (pagina.inhoud + JSON.stringify(pagina.faq) + pagina.meta + pagina.titel).toLowerCase()
    expect(tekst).not.toMatch(/slimmer wonen|afbouw|marius|€|euro|\/maand|per maand|abonnement|reviews?\b|sterren/)
  })

  it('de hoeveelheden in het rekenvoorbeeld komen uit de berekening van de app', () => {
    const p = metVoorbeeldMaten(nieuwProject({ type: 'badkamer' }))
    const b = berekenAlles(p, voorbeeldPrijsBron, [])
    const o = b.oppervlakken
    const nl = (n: number, d: number) => n.toFixed(d).replace('.', ',')
    expect(pagina.inhoud).toContain(`${nl(o.vloer, 2)} m²`)
    expect(pagina.inhoud).toContain(`omtrek ${nl(o.omtrek, 1)} m`)
    expect(pagina.inhoud).toContain(`${nl(o.wandNetto, 1)} m²`)
    expect(pagina.inhoud).toContain(`${nl(o.wandBruto, 1)} m² minus ${nl(o.openingenAftrek, 1)} m²`)
    expect(pagina.inhoud).toContain(`${nl(o.waterdichtOppervlak, 1)} m²`)
    const regel = (naam: string) => b.materialen.find((r) => r.naam === naam)!
    expect(pagina.inhoud).toContain(`${regel('Wandtegels').aantal} dozen van 1,44`)
    expect(pagina.inhoud).toContain(`${regel('Vloertegels').aantal} dozen van 1,44`)
    expect(pagina.inhoud).toContain(`${regel('Flexibele tegellijm (C2TE S1)').aantal} zakken van 25 kg`)
    expect(pagina.inhoud).toContain(`${regel('Flexibel voegmiddel').aantal} zak van 5 kg`)
    expect(pagina.inhoud).toContain(`${regel('Sanitairkit (schimmelwerend)').aantal} kokers`)
    expect(p.snijverlies).toBe(10)
  })
})
