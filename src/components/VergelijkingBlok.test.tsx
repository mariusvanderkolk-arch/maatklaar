// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { VERGELIJKING_KOLOMMEN, VERGELIJKING_RIJEN, VergelijkingBlok } from './VergelijkingBlok'
import { LANDING_FAQ } from './LandingVertrouwen'

let root: Root
let el: HTMLElement
beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
})
afterEach(() => {
  act(() => root.unmount())
  el.remove()
})

describe('landing: vergelijking en bezwaar-FAQ', () => {
  it('vergelijkt eerlijk met Word/Excel, boekhoudpakket en bouw-ERP', () => {
    act(() => root.render(<VergelijkingBlok />))
    const tekst = el.textContent ?? ''
    for (const kolom of VERGELIJKING_KOLOMMEN) expect(tekst).toContain(kolom)
    expect(tekst).toContain('Inmeten bij de klant')
    expect(tekst).toContain('Btw 9% of 21% per regel')
    expect(tekst).toContain('klant tekent wanneer het uitkomt')
    expect(tekst).not.toContain('tekent meteen')
    // Eerlijk over wat Maatklaar niet doet
    expect(tekst).toContain('Bewust niet: werkt naast je boekhouding')
    expect(VERGELIJKING_RIJEN.every((r) => r.cellen.length === 4)).toBe(true)
  })

  it('zegt duidelijk dat prijzen voorbeeldprijzen zijn, geen echte marktprijzen', () => {
    act(() => root.render(<VergelijkingBlok />))
    const tekst = el.textContent ?? ''
    expect(tekst).toContain('voorbeeldprijzen, fictief als startpunt')
    expect(tekst).toContain('rekent de app met jouw prijzen')
    expect(tekst).toContain('indicaties')
    expect(tekst).toContain('€ 15–€ 41 per maand')
    expect(tekst).toContain('€ 29–€ 359 per maand')
  })

  it('beantwoordt de echte bezwaren in de FAQ', () => {
    const vragen = LANDING_FAQ.map((x) => x.vraag)
    expect(vragen).toContain('Zijn die prijzen in Maatklaar wel echt?')
    expect(vragen).toContain('Wat als ik geen tijd heb om al mijn prijzen in te vullen?')
    expect(vragen).toContain('Ik doe het al jaren in Excel. Waarom overstappen?')
    expect(vragen).toContain('Kan Maatklaar naast mijn boekhoudpakket?')
    expect(vragen).toContain('Werkt het op mijn telefoon?')
    expect(vragen).toContain('Wat gebeurt er als Maatklaar later betaald wordt?')
    const prijzen = LANDING_FAQ.find((x) => x.vraag.startsWith('Zijn die prijzen'))
    expect(prijzen?.antwoord).toContain('voorbeeldprijzen, fictief als startpunt')
    // Bestaande uitleg over tekenen/intrekken blijft staan
    expect(vragen).toContain('Hoe werkt tekenen via WhatsApp precies?')
    expect(vragen).toContain('Is digitaal tekenen juridisch geldig?')
  })
})
