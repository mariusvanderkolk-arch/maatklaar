// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./ProefKnop', () => ({ ProefKnop: () => <button type="button">Probeer gratis zonder account</button> }))
vi.mock('../lib/router', () => ({ ga: vi.fn() }))

import { VoorbeeldOfferteBlok } from './VoorbeeldOfferteBlok'
import { demoOfferte } from '../lib/demo'
import { euro } from '../lib/format'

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

describe('landing: voorbeeld-offerte', () => {
  it('toont het echte offertedocument als fictief voorbeeld, met kloppend totaal en btw', () => {
    act(() => root.render(<VoorbeeldOfferteBlok />))
    const tekst = el.textContent ?? ''
    const d = demoOfferte()
    expect(el.querySelector('[data-testid="landing-voorbeeld-offerte"]')).not.toBeNull()
    expect(tekst).toContain('Dit is wat je klant ontvangt')
    expect(tekst).toContain('Fictief voorbeeld')
    expect(tekst).toContain('Voorbeeld Bouw & Renovatie')
    expect(tekst).toContain(euro(d.totaal))
    expect(tekst).toContain('inclusief btw')
    // Badkamer: alles 21% btw, specificatie onder het totaal.
    expect(tekst).toContain('Waarvan 21% btw')
    expect(tekst).not.toContain('9% btw')
    // Plattegrond-bijlage zit in het document.
    expect(tekst).toContain('Plattegrond')
    // Geen echte bedrijfsgegevens en geen te strikte tekenbelofte.
    expect(tekst).not.toContain('KvK')
    expect(tekst).not.toContain('tekent meteen')
    expect(tekst).toContain('wanneer het hem uitkomt')
  })
})
