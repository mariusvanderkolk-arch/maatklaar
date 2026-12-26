// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { OfferteKaart } from './OfferteKaart'
import type { OfferteData } from '../lib/offerte'
import type { Project } from '../lib/types'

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

const project = (getekend: boolean) =>
  ({
    id: 'p1',
    type: 'badkamer',
    klant: 'Fam. De Boer',
    adres: 'Dorpsstraat 1, Voorbeeldorp',
    offerte: getekend
      ? { teken: { token: 't', hash: 'h', nr: 'OF-1', code: 'c', gedeeldOp: 0, getekend: { naam: 'P. de Boer', op: '2026-12-17T10:00:00.000Z', handtekening: 'data:image/png;base64,x' } } }
      : {},
  }) as unknown as Project

const data = { nr: 'OF-1', totaal: 11138.79, bedrijf: { naam: 'Voorbeeld Bouw & Renovatie' } } as unknown as OfferteData

describe('OfferteKaart', () => {
  it('verschijnt alleen als de offerte getekend is', () => {
    act(() => root.render(<OfferteKaart p={project(false)} d={data} />))
    expect(el.querySelector('[data-testid="offertekaart"]')).toBeNull()
    act(() => root.render(<OfferteKaart p={project(true)} d={data} />))
    expect(el.querySelector('[data-testid="offertekaart"]')).not.toBeNull()
  })

  it('voorbeeld toont merk, klus en datum, standaard geen bedrag of klantgegevens', () => {
    act(() => root.render(<OfferteKaart p={project(true)} d={data} />))
    const voorbeeld = el.querySelector('[data-testid="offertekaart-voorbeeld"]')
    expect(voorbeeld?.textContent).toContain('Offerte getekend')
    expect(voorbeeld?.textContent).toContain('Badkamer')
    expect(voorbeeld?.textContent).toContain('17 december 2026')
    expect(voorbeeld?.textContent).toContain('Gemaakt met Maatklaar')
    expect(voorbeeld?.textContent).toContain('Offerte klaar voor je wegrijdt · maatklaar.nl')
    expect(el.textContent).not.toContain('11.138')
    expect(el.textContent).not.toContain('De Boer')
    expect(el.textContent).not.toContain('Dorpsstraat')
    expect(el.querySelector('[data-kerstmuts="true"]')).toBeNull()
  })

  it('bedrag-schakelaar staat standaard uit en toont het bedrag pas na aanzetten', () => {
    act(() => root.render(<OfferteKaart p={project(true)} d={data} />))
    const schakelaars = el.querySelectorAll('[role="switch"]')
    expect(schakelaars.length).toBe(2)
    // bedrijfsnaam aan, bedrag uit
    expect(schakelaars[0].getAttribute('aria-checked')).toBe('true')
    expect(schakelaars[1].getAttribute('aria-checked')).toBe('false')
    act(() => (schakelaars[1] as HTMLElement).click())
    expect(el.textContent).toContain('11.138,79')
  })
})
