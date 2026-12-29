// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const box = vi.hoisted(() => ({ track: vi.fn(), trackContactKlik: vi.fn() }))
vi.mock('../lib/analytics', () => ({ track: (...a: unknown[]) => box.track(...a), trackContactKlik: (...a: unknown[]) => box.trackContactKlik(...a) }))

import { VragenlijstBlok } from './VragenlijstBlok'
import { legeVragenlijst, vragenlijstIngevuld, vragenlijstTekst } from '../lib/vragenlijst'

let root: Root
let el: HTMLElement
beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  box.track.mockClear()
  box.trackContactKlik.mockClear()
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
})
afterEach(() => {
  act(() => root.unmount())
  el.remove()
})

const knop = (tekst: string) => [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === tekst) as HTMLButtonElement

describe('vragenlijst voor vakmensen', () => {
  it('toont alle vragen, foto van Marius en AI-caption', () => {
    act(() => root.render(<VragenlijstBlok />))
    const tekst = el.textContent ?? ''
    expect(tekst).toContain('Wat zoek jij in een offerte-tool?')
    expect(tekst).toContain('Hoe maak je je offertes nu?')
    expect(tekst).toContain('Wat kost je de meeste tijd of ergernis?')
    expect(tekst).toContain('Wat moet een offerte-tool voor jou zeker kunnen?')
    expect(tekst).toContain('Wat houdt je tegen om iets nieuws te proberen?')
    expect(tekst).toContain('Wat heb je per maand over')
    expect(tekst).toContain('Illustratiefoto (AI)')
    const img = el.querySelector('img')
    expect(img?.getAttribute('src')).toContain('foto/vragenlijst-marius-1000.webp')
  })

  it('versturen kan pas na een antwoord en telt alleen een anoniem event', () => {
    act(() => root.render(<VragenlijstBlok />))
    const wa = [...el.querySelectorAll('a')].find((a) => a.textContent?.includes('WhatsApp')) as HTMLAnchorElement
    expect(wa.getAttribute('href')).toBeNull()
    act(() => knop('Word / Excel').click())
    act(() => knop('Facturen maken').click())
    const wa2 = [...el.querySelectorAll('a')].find((a) => a.textContent?.includes('WhatsApp')) as HTMLAnchorElement
    expect(decodeURIComponent(wa2.href)).toContain('Word / Excel')
    expect(decodeURIComponent(wa2.href)).toContain('Facturen maken')
    act(() => wa2.click())
    expect(box.track).toHaveBeenCalledWith('vragenlijst_ingevuld', { detail: 'verstuurd' })
    expect(box.trackContactKlik).toHaveBeenCalledWith('whatsapp', 'vragenlijst')
    expect(el.textContent).toContain('Bedankt!')
  })

  it('bouwt nette tekst en herkent lege/gevulde lijst', () => {
    expect(vragenlijstIngevuld(legeVragenlijst())).toBe(false)
    const v = { ...legeVragenlijst(), nu: 'Word / Excel', moetKunnen: ['Facturen maken'], testen: 'ja' as const }
    expect(vragenlijstIngevuld(v)).toBe(true)
    const t = vragenlijstTekst(v, new Date(2026, 11, 14))
    expect(t).toContain('Vragenlijst Maatklaar')
    expect(t).toContain('→ Word / Excel')
    expect(t).toContain('Maatklaar gratis testen? Ja')
    expect(t).toContain('Van: anoniem')
  })
})
