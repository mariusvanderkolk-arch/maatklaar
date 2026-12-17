// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./ProefKnop', () => ({
  ProefKnop: ({ label }: { label?: string }) => <button type="button">{label}</button>,
}))
vi.mock('../lib/feedback', () => ({
  whatsappLink: (tekst: string) => `https://wa.me/?text=${encodeURIComponent(tekst)}`,
}))

import { WelkomstPopup } from './WelkomstPopup'
import { TESTER_UITLEG, WELKOMSTPOPUP_SLEUTEL } from '../lib/welkomstPopup'

let root: Root
let el: HTMLElement

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  document.body.style.overflow = ''
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
})

afterEach(() => {
  act(() => root.unmount())
  el.remove()
  document.body.style.overflow = ''
})

const knop = (tekst: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === tekst) as HTMLButtonElement

describe('welkomstpopup', () => {
  it('toont bij eerste bezoek één vraag met drie routes en geen vragenlijst als eerste scherm', () => {
    act(() => root.render(<WelkomstPopup />))
    const popup = document.querySelector('[data-testid="welkomstpopup"]')
    expect(popup?.textContent).toContain('Welkom op Maatklaar')
    expect(popup?.textContent).toContain('Wat zoek je?')
    expect(knop('Offerte maken')).toBeTruthy()
    expect(knop('Eerst rondkijken')).toBeTruthy()
    expect(knop('Tester worden')).toBeTruthy()
    expect(popup?.textContent).not.toContain('Vul de vragenlijst in')
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('toont het testersaanbod met drie stappen, uitleg en bestaande WhatsApp-route', () => {
    act(() => root.render(<WelkomstPopup />))
    act(() => knop('Tester worden').click())
    const tekst = document.body.textContent ?? ''
    expect(tekst).toContain('Probeer Maatklaar gratis met een echte of oude klus.')
    expect(tekst).toContain('Ik help je persoonlijk op weg met je eerste offerte en je eigen prijzen.')
    expect(tekst).toContain('Vertel eerlijk wat er beter kan.')
    expect(tekst).toContain(TESTER_UITLEG)
    const wa = [...document.querySelectorAll('a')].find((a) => a.textContent?.includes('Ik wil tester worden')) as HTMLAnchorElement
    expect(decodeURIComponent(wa.href)).toContain('ik wil Maatklaar graag gratis testen')
    act(() => wa.click())
    expect(localStorage.getItem(WELKOMSTPOPUP_SLEUTEL)).toBe('tester')
    expect(document.querySelector('[data-testid="welkomstpopup"]')).toBeNull()
  })

  it('zet de vragenlijst pas als vervolgstap na eerst rondkijken', () => {
    const doel = document.createElement('section')
    doel.id = 'vragenlijst'
    doel.scrollIntoView = vi.fn()
    document.body.appendChild(doel)
    act(() => root.render(<WelkomstPopup />))
    act(() => knop('Eerst rondkijken').click())
    expect(document.body.textContent).toContain('Nog één korte vraag')
    expect(knop('Vul de vragenlijst in')).toBeTruthy()
    expect(knop('Nu rondkijken')).toBeTruthy()
    act(() => knop('Nu rondkijken').click())
    expect(localStorage.getItem(WELKOMSTPOPUP_SLEUTEL)).toBe('rondkijken')
    doel.remove()
  })

  it('onthoudt wegklikken en toont de popup daarna niet opnieuw', () => {
    act(() => root.render(<WelkomstPopup />))
    const sluiten = document.querySelector('button[aria-label="Welkomstpopup sluiten"]') as HTMLButtonElement
    act(() => sluiten.click())
    expect(localStorage.getItem(WELKOMSTPOPUP_SLEUTEL)).toBe('gesloten')
    act(() => root.render(<WelkomstPopup />))
    expect(document.querySelector('[data-testid="welkomstpopup"]')).toBeNull()
  })

  it('toont geen popup aan een bestaande gebruiker', () => {
    act(() => root.render(<WelkomstPopup bestaandeGebruiker />))
    expect(document.querySelector('[data-testid="welkomstpopup"]')).toBeNull()
  })
})
