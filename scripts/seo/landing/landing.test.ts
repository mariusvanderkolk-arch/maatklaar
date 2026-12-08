import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { schrijfSeo, seoPaginas } from '../genereer.mjs'
import { landingPaginas } from './index.mjs'
import { nieuwProject } from '../../../src/lib/defaults'
import { REGELS, tegelBehoefte, voegKgPerM2 } from '../../../src/lib/calc'
import { voorbeeldPrijsBron } from '../../../src/lib/prices'
import { berekenAlles } from '../../../src/lib/useCalc'
import { metVoorbeeldMaten } from '../../../src/lib/voorbeeldMaten'

type Pagina = { pad: string; kort: string; titel: string; meta: string; h1: string; inhoud: string; faq: [string, string][]; links: [string, [string, string][]][] }

const nieuw = landingPaginas() as Pagina[]
const alle = seoPaginas() as Pagina[]
const uit = mkdtempSync(join(tmpdir(), 'seo-landing-'))
schrijfSeo(uit, '/', false)
const html = (pad: string) => readFileSync(join(uit, pad, 'index.html'), 'utf8')
const woorden = (h: string) => h.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length
const nl = (n: number, d: number) => n.toFixed(d).replace('.', ',')
const pagina = (pad: string) => nieuw.find((p) => p.pad === pad)!
const bereken = (p: ReturnType<typeof nieuwProject>) => berekenAlles(p, voorbeeldPrijsBron, [])
const regel = (b: ReturnType<typeof bereken>, id: string) => b.materialen.filter((m) => m.id === id)
const arbeid = (b: ReturnType<typeof bereken>, scope: string) => b.arbeid.find((a) => a.scope === scope)!.uren

describe('zoekintentie-landingspagina’s', () => {
  it('zijn er acht, met unieke paden die nog niet bestonden', () => {
    expect(nieuw.map((p) => p.pad).sort()).toEqual([
      'aanbouw-offerte-maken/', 'offerte-digitaal-ondertekenen/', 'offerte-voorbeeld-aannemer/', 'schilderwerk-offerte-maken/',
      'stucwerk-offerte-maken/', 'tegels-berekenen/', 'toilet-renovatie-offerte/', 'vloer-leggen-offerte/',
    ])
    const paden = alle.map((p) => p.pad)
    expect(paden).toEqual([...new Set(paden)])
    expect(alle.length).toBe(67)
  })

  it('hebben unieke titels, metabeschrijvingen en h1', () => {
    for (const k of ['titel', 'meta', 'h1'] as const) {
      const w = alle.map((p) => p[k])
      expect(w).toEqual([...new Set(w)])
    }
  })

  describe.each(nieuw.map((p) => [p.pad, p] as const))('%s', (pad, p) => {
    const h = html(pad)

    it('heeft title, meta, canonical, OG-tags en geen noindex', () => {
      expect(p.titel.length).toBeLessThanOrEqual(70)
      expect(p.meta.length).toBeGreaterThanOrEqual(120)
      expect(p.meta.length).toBeLessThanOrEqual(165)
      expect(h).toContain(`<link rel="canonical" href="https://maatklaar.nl/${pad}">`)
      expect(h).toContain(`<meta property="og:url" content="https://maatklaar.nl/${pad}">`)
      expect(h).toContain('<meta property="og:title"')
      expect(h).toContain('<meta property="og:description"')
      expect(h).not.toContain('noindex')
    })

    it('heeft minstens 600 woorden uniek Dutch-inhoud en een CTA', () => {
      expect(woorden(p.inhoud)).toBeGreaterThanOrEqual(600)
      expect(p.inhoud).toContain('Probeer gratis zonder account')
      expect(p.inhoud).toContain('@/#/nieuw')
      expect(p.inhoud).toContain('@/#/demo')
      expect(p.faq.length).toBeGreaterThanOrEqual(5)
    })

    it('heeft FAQPage, BreadcrumbList, HowTo, SoftwareApplication en WebPage als geldige JSON-LD zonder prijs of review', () => {
      const blokken = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]))
      expect(blokken.map((b) => b['@type']).sort()).toEqual(['BreadcrumbList', 'FAQPage', 'HowTo', 'SoftwareApplication', 'WebPage'])
      expect(blokken.find((b) => b['@type'] === 'FAQPage').mainEntity).toHaveLength(p.faq.length)
      expect(blokken.find((b) => b['@type'] === 'HowTo').step.length).toBeGreaterThanOrEqual(4)
      expect(JSON.stringify(blokken)).not.toMatch(/aggregateRating|"review"|"offers"|"price"/)
    })

    it('verwijst naar bestaande pagina’s, de homepage en andere nieuwe pagina’s', () => {
      const bestaand = new Set(alle.map((x) => x.pad))
      const doelen = [...p.inhoud.matchAll(/href="@\/([^"#]*)(?:#[^"]*)?"/g)].map((m) => m[1])
      for (const d of doelen.filter(Boolean)) expect(bestaand.has(d), d).toBe(true)
      for (const [, ls] of p.links) for (const [l] of ls) expect(bestaand.has(l), l).toBe(true)
      expect(p.inhoud).toContain('href="@/"')
      const overige = nieuw.filter((x) => x.pad !== pad).map((x) => x.pad)
      expect(doelen.filter((d) => overige.includes(d)).length + p.links.flatMap(([, ls]) => ls).filter(([l]) => overige.includes(l)).length).toBeGreaterThanOrEqual(2)
    })

    it('belooft niets wat niet mag', () => {
      const tekst = (p.inhoud + JSON.stringify(p.faq) + p.meta + p.titel + p.h1).toLowerCase()
      expect(tekst).not.toMatch(/slimmer wonen|afbouw|marius|€|euro|\/maand|per maand|abonnement|\breviews?\b|sterren/)
    })

    it('staat in de sitemap en krijgt een link vanaf hub, gratis-offerte-app en footer', () => {
      expect(readFileSync(join(uit, 'sitemap.xml'), 'utf8')).toContain(`<loc>https://maatklaar.nl/${pad}</loc>`)
      expect(html('offerte-maken/')).toContain(`href="/${pad}"`)
      expect(html('gratis-offerte-app/')).toContain(`href="/${pad}"`)
      expect(html('keuken-offerte-maken/')).toContain(`href="/${pad}"`)
      expect(html('offerte-maken/utrecht/')).toContain(`href="/${pad}"`)
    })
  })

  it('de sitemap telt 69 URL’s', () => {
    expect([...readFileSync(join(uit, 'sitemap.xml'), 'utf8').matchAll(/<loc>/g)]).toHaveLength(69)
  })

  it('geen enkele zin van meer dan 80 tekens staat op meer dan twee nieuwe pagina’s', () => {
    const zinnen = new Map<string, number>()
    for (const p of nieuw) for (const z of new Set(p.inhoud.replace(/<[^>]+>/g, '\n').split(/[\n.]+/).map((s) => s.trim()).filter((s) => s.length > 80))) zinnen.set(z, (zinnen.get(z) ?? 0) + 1)
    expect([...zinnen.values()].filter((n) => n > 1)).toEqual([])
  })
})

describe('rekenvoorbeelden komen uit de berekening van de app', () => {
  it('toilet-renovatie-offerte', () => {
    const p = metVoorbeeldMaten(nieuwProject({ type: 'toilet' }))
    const b = bereken(p)
    const t = pagina('toilet-renovatie-offerte/').inhoud
    expect([p.afmetingen.lengte, p.afmetingen.breedte, p.afmetingen.hoogte, p.afmetingen.tegelhoogte, p.snijverlies]).toEqual([1.4, 0.95, 2.5, 1.2, 12])
    expect(t).toContain(`${nl(b.oppervlakken.vloer, 2)} m², omtrek ${nl(b.oppervlakken.omtrek, 1)} m`)
    expect(t).toContain(`${nl(b.oppervlakken.wandNetto, 1)} m²`)
    expect(t).toContain(`${regel(b, 'wandtegel')[0].aantal} dozen van 1,44 m²`)
    expect(t).toContain(`${regel(b, 'vloertegel')[0].aantal} dozen van 1,44 m²`)
    expect(t).toContain(`${regel(b, 'tegellijm')[0].aantal} zakken van 25 kg`)
    expect(t).toContain(`${regel(b, 'voegmiddel')[0].aantal} zak van 5 kg`)
    expect(t).toContain(`${regel(b, 'kit')[0].aantal} kokers`)
    expect(t).toContain(`${regel(b, 'metalstud')[0].aantal} metalstud-profielen van 3 m en ${regel(b, 'gipsplaat')[0].aantal} vochtwerende gipsplaten`)
    for (const [scope, u] of [['voorzetwand', 4], ['toilet', 5], ['fontein', 3], ['wandtegels', 5.2]] as const) expect(arbeid(b, scope)).toBe(u)
    const std = nieuwProject({ type: 'toilet' }).afmetingen
    expect([std.lengte, std.breedte, std.hoogte, std.tegelhoogte]).toEqual([1.3, 0.9, 2.5, 1.2])
  })

  it('vloer-leggen-offerte', () => {
    const p = metVoorbeeldMaten(nieuwProject({ type: 'vloer' }))
    const b = bereken(p)
    const t = pagina('vloer-leggen-offerte/').inhoud
    expect([p.afmetingen.lengte, p.afmetingen.breedte, p.snijverlies, p.legvloer.m2PerPak]).toEqual([6.5, 4.2, 7, 2.22])
    expect(t).toContain(`${nl(b.oppervlakken.vloer, 1)} m², omtrek ${nl(b.oppervlakken.omtrek, 1)} m`)
    const lam = regel(b, 'laminaat')[0]
    expect(t).toContain(`${nl(lam.nodig, 1)} m² inclusief snijverlies, dus ${lam.aantal} pakken van 2,22 m²`)
    const ond = regel(b, 'ondervloer')[0]
    expect(t).toContain(`${nl(ond.nodig, 1)} m² inclusief overlap, dus ${ond.aantal} rollen van 10 m²`)
    const pl = regel(b, 'plint')[0]
    expect(t).toContain(`${nl(b.oppervlakken.plintLengte, 1)} m langs de wanden`)
    expect(t).toContain(`${nl(pl.nodig, 1)} m met zaagverlies, dus ${pl.aantal} lengtes van 2,4 m`)
    expect(t).toContain(`${regel(b, 'montagekit')[0].aantal} kokers van 310 ml`)
    expect(t).toContain(`${nl(arbeid(b, 'legvloer'), 1)} uur laminaat leggen`)
    expect(t).toContain(`${nl(arbeid(b, 'sloopwerk'), 1)} uur oude vloer verwijderen`)
    expect(t).toContain(`${nl(arbeid(b, 'plinten'), 1)} uur plinten plaatsen`)
    expect(t).toContain(`${nl(arbeid(b, 'ondervloer'), 1)} uur ondervloer`)
    expect(t).toContain(`${nl(arbeid(b, 'deurenInkorten'), 1)} uur deuren inkorten`)
    expect([REGELS.ondervloerOverlap, REGELS.ondervloerRolM2, REGELS.plintVerlies, REGELS.plintLengteM, REGELS.egaliseerKgPerM2PerMm, REGELS.egaliseerZakKg, REGELS.vloerverwarmingDekking]).toEqual([0.05, 10, 0.1, 2.4, 1.6, 25, 0.7])
  })

  it.each([
    ['stucwerk-offerte-maken/', 'stucwerk', 'pleister', 'afwerk-wand', 'afwerk-plafond', 5, 2],
    ['schilderwerk-offerte-maken/', 'schilderwerk', 'verf', 'afwerk-wand', 'afwerk-plafond', 3, 1],
  ] as const)('%s', (pad, type, stof, aw, ap, zakkenWand, zakkenPlafond) => {
    const p = nieuwProject({ type })
    const b = bereken(p)
    const t = pagina(pad).inhoud
    expect([p.afmetingen.lengte, p.afmetingen.breedte, p.afmetingen.hoogte]).toEqual([4, 3, 2.6])
    expect(t).toContain(`${nl(b.oppervlakken.wandNetto, 1)} m²`)
    expect(t).toContain(`${nl(b.oppervlakken.plafond, 1)} m²`)
    const stoffen = regel(b, stof)
    expect(stoffen.map((m) => m.aantal)).toEqual([zakkenWand, zakkenPlafond])
    expect(t).toContain(type === 'stucwerk' ? `${nl(stoffen[0].nodig, 1)} kg, dus ${zakkenWand} zakken van 20 kg` : `${nl(stoffen[0].nodig, 1)} liter, dus ${zakkenWand} bussen van 2,5 liter`)
    expect(t).toContain(type === 'stucwerk' ? `${nl(stoffen[1].nodig, 1)} kg, dus ${zakkenPlafond} zakken van 20 kg` : `${nl(stoffen[1].nodig, 1)} liter, dus ${zakkenPlafond} bus van 2,5 liter`)
    const primers = regel(b, 'primer')
    expect(t).toContain(`${nl(primers[0].nodig, 1)} liter voor de wanden`)
    expect(t).toContain(`${nl(primers[1].nodig, 1)} liter voor het plafond`)
    expect(t).toContain(`${nl(arbeid(b, aw), 1)} uur voor de wanden en ${nl(arbeid(b, ap), 1)} uur voor het plafond`)
    expect(p.btw ?? p.afwerking).toBeUndefined() // standaard 21%: het tarief wordt pas 9% na bevestiging
  })

  it('tegels-berekenen', () => {
    const tegel = { lengte: 60, breedte: 60, m2PerDoos: 1.44, dikte: 10, voeg: 3 }
    const t = pagina('tegels-berekenen/').inhoud
    const bh = tegelBehoefte(12, tegel, 10)
    expect(bh.dozen).toBe(10)
    expect(t).toContain(`<strong>${bh.dozen} dozen</strong> (${nl(bh.dozen * 1.44, 1)} m²)`)
    expect(12 * REGELS.lijmKgPerM2(60)).toBe(54)
    expect(Math.ceil(54 / REGELS.lijmZakKg)).toBe(3)
    expect([REGELS.lijmKgPerM2(30), REGELS.lijmKgPerM2(60), REGELS.lijmKgPerM2(90)]).toEqual([3.5, 4.5, 5.5])
    expect(voegKgPerM2(tegel)).toBeCloseTo(0.16, 5)
    expect(voegKgPerM2({ ...tegel, lengte: 30, breedte: 60, dikte: 9, voeg: 2 })).toBeCloseTo(0.144, 5)
    expect(Math.ceil((12 * voegKgPerM2(tegel) * (1 + REGELS.voegReserve)) / REGELS.voegZakKg)).toBe(1)
    expect(nl(12 * voegKgPerM2(tegel) * 1.1, 1)).toBe('2,1')
    expect([REGELS.primerLPerM2, REGELS.primerBusL, REGELS.waterdichtKgPerM2, REGELS.waterdichtEmmerKg, REGELS.waterdichtHoogte, REGELS.kitMeterPerKoker, REGELS.profielLengteM]).toEqual([0.15, 5, 1.4, 7, 2.1, 8, 2.5])
    for (const [l, b, per] of [[30, 30, '11,1'], [30, 60, '5,6'], [60, 60, '2,8'], [80, 80, '1,6'], [60, 120, '1,4']] as const) expect(nl(1 / ((l / 100) * (b / 100)), 1)).toBe(per)
    expect(['badkamer', 'toilet', 'keuken', 'vloer', 'aanbouw'].map((tp) => nieuwProject({ type: tp as 'badkamer' }).snijverlies)).toEqual([10, 12, 10, 7, 7])
  })

  it('aanbouw-offerte-maken', () => {
    const p = nieuwProject({ type: 'aanbouw' })
    const b = bereken(p)
    const t = pagina('aanbouw-offerte-maken/').inhoud
    expect([p.afmetingen.lengte, p.afmetingen.breedte, p.afmetingen.hoogte]).toEqual([4, 3, 2.7])
    const m = (id: string) => b.materialen.find((x) => x.id === id)!
    expect(m('aanbouw-grondwerk').nodig).toBe(12)
    expect(m('aanbouw-vloer').nodig).toBe(12)
    expect(m('aanbouw-fundering').nodig).toBe(10)
    expect(nl(m('aanbouw-gevel').nodig, 1)).toBe('25,3')
    expect(nl(m('aanbouw-isolatie').nodig, 1)).toBe('25,3')
    expect(m('aanbouw-dakisolatie').nodig).toBe(12)
    expect(m('aanbouw-dak').nodig).toBe(12)
    expect(m('aanbouw-daktrim').nodig).toBe(10)
    expect(m('aanbouw-kozijn').nodig).toBe(1.75)
    expect(m('aanbouw-hwa').nodig).toBe(1)
    expect(t).toContain('25,3 m² (10 m maal 2,7 m, minus 1,75 m² voor de deur)')
  })
})

describe('bestaande pagina’s blijven ongemoeid', () => {
  it('de badkamerpagina verwijst nu ook naar de nieuwe pagina’s', () => {
    const h = html('badkamer-offerte-maken-app/')
    for (const l of ['toilet-renovatie-offerte/', 'tegels-berekenen/', 'offerte-digitaal-ondertekenen/']) expect(h).toContain(`href="/${l}"`)
  })
})
