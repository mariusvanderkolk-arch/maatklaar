// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { ArtikelToevoegenKnop } from './Artikelen'
import { nieuwProject } from '../lib/defaults'
import { prijsGeheugenStore } from '../lib/prijsGeheugen'
import { prijsStore } from '../lib/prijsStore'

let root: Root
let el: HTMLDivElement
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const knopMet = (tekst: string) => [...document.querySelectorAll('button')].find((b) => b.textContent?.includes(tekst)) as HTMLElement
const klik = (tekst: string) => act(() => knopMet(tekst).click())

beforeEach(() => {
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  prijsGeheugenStore.vervang({ gebruik: { tegellijm: { aantal: 14, laatst: '2026-12-20T10:00:00Z' }, kit: { aantal: 3, laatst: '2026-12-21T10:00:00Z' } } })
  // eigen prijs van juni 2026: ouder dan 6 maanden op het moment van schrijven van deze test in december 2026;
  // zet hem relatief oud zodat de test ook later blijft kloppen
  const oud = new Date()
  oud.setMonth(oud.getMonth() - 8)
  prijsStore.vervang({ kit: { prijs: 9.5, bijgewerkt: oud.toISOString() } })
})
afterEach(() => {
  act(() => root.unmount())
  el.remove()
  prijsGeheugenStore.vervang({ gebruik: {} })
  prijsStore.vervang({})
})

describe('Artikel toevoegen met prijsgeheugen', () => {
  it('vaak gebruikte artikelen staan bovenaan met hun gebruik', () => {
    act(() => root.render(<ArtikelToevoegenKnop p={nieuwProject()} />))
    klik('Artikel toevoegen')
    const tekst = document.body.textContent ?? ''
    expect(tekst).toContain('Vaak gebruikt')
    expect(tekst).toContain('14× gebruikt')
    expect(tekst.indexOf('Vaak gebruikt')).toBeLessThan(tekst.indexOf('Alle artikelen'))
    expect(tekst.indexOf('Flexibele tegellijm')).toBeLessThan(tekst.indexOf('Alle artikelen'))
    // prijzen zonder eigen prijs zijn duidelijk als voorbeeldprijs gelabeld, eigen prijzen als eigen prijs
    expect(knopMet('Flexibele tegellijm').textContent).toContain('voorbeeldprijs')
    expect(knopMet('Sanitairkit').textContent).toContain('eigen prijs')
    expect(knopMet('Sanitairkit').textContent).not.toContain('voorbeeldprijs')
  })

  it('oude eigen prijs toont de hint met Klopt nog en Prijs aanpassen, zonder te blokkeren', () => {
    act(() => root.render(<ArtikelToevoegenKnop p={nieuwProject()} />))
    klik('Artikel toevoegen')
    klik('Sanitairkit')
    const hint = document.querySelector('[data-testid="oude-prijs-hint"]')
    expect(hint?.textContent).toMatch(/Prijs van \w+ \d{4}, nog actueel\?/)
    expect(knopMet('Klopt nog')).toBeTruthy()
    expect(knopMet('Prijs aanpassen')).toBeTruthy()
    // toevoegen kan altijd
    expect((knopMet('Toevoegen') as HTMLButtonElement).disabled).toBe(false)
    klik('Klopt nog')
    expect(document.querySelector('[data-testid="oude-prijs-hint"]')).toBeNull()
  })
})
