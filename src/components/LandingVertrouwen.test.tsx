// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./ProefKnop', () => ({ ProefKnop: () => <button type="button">Probeer gratis zonder account</button> }))
vi.mock('../lib/router', () => ({ ga: vi.fn() }))

import { GRATIS_UITLEG, LANDING_FAQ, LandingVertrouwen, PRIVACY_UITLEG } from './LandingVertrouwen'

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

describe('landing: vertrouwen, tekenen en FAQ', () => {
  it('legt WhatsApp-tekenen in drie stappen uit, inclusief intrekken en juridische nuance', () => {
    act(() => root.render(<LandingVertrouwen />))
    const tekst = el.textContent ?? ''
    expect(tekst).toContain('1. Stuur de tekenlink')
    expect(tekst).toContain('2. Klant tekent op zijn telefoon')
    expect(tekst).toContain('3. Jij ziet het akkoord terug')
    expect(tekst).toContain('intrekken')
    expect(tekst).toContain('geen juridische garantie')
  })

  it('beantwoordt gratis, privacy, eigen prijzen en verwijderen in de FAQ', () => {
    const vragen = LANDING_FAQ.map((x) => x.vraag)
    expect(vragen).toContain('Is Maatklaar echt gratis?')
    expect(vragen).toContain('Waar staan mijn gegevens?')
    expect(vragen).toContain('Kan ik mijn eigen prijzen gebruiken?')
    expect(vragen).toContain('Kan ik mijn gegevens meenemen of verwijderen?')
    expect(GRATIS_UITLEG).toContain('Op dit moment gratis')
    expect(PRIVACY_UITLEG).toContain('Zonder account blijft alles op je toestel')
    expect(PRIVACY_UITLEG).toContain('EU (Ierland)')
  })

  it('noemt de maker alleen bij voornaam en verwijst naar de bestaande hulpknop', () => {
    act(() => root.render(<LandingVertrouwen />))
    const tekst = el.textContent ?? ''
    expect(tekst).toContain('gemaakt door Marius')
    expect(tekst).toContain('gele hulpknop rechtsonder')
    expect(tekst).not.toContain('KvK')
  })

  it('toont een belknop met nummer en belmomenten', () => {
    act(() => root.render(<LandingVertrouwen />))
    const link = el.querySelector('a[href="tel:+31640210974"]')
    expect(link?.textContent).toContain('Bel Maatklaar')
    expect(link?.textContent).toContain('06 40210974')
    expect(el.textContent).toContain('ma t/m vr 17.00–20.00')
    expect(el.textContent).toContain('dezelfde avond teruggebeld')
  })
})
