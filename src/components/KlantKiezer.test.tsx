// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { KlantKiezer } from './KlantKiezer'
import { klantStore, type Klant } from '../lib/klanten'
import { parse } from '../lib/router'

const klanten: Klant[] = [
  { id: 'klant-1', naam: 'Fam. Jansen', adres: 'Laan 2', telefoon: '0612345678', btw: '', bijgewerkt: '2026-12-01T00:00:00Z' },
  { id: 'klant-2', naam: 'De Vries Bouw', adres: '', telefoon: '', btw: 'NL123456789B01', bijgewerkt: '2026-11-01T00:00:00Z' },
]

function Wrap({ onKies }: { onKies: (k: Klant) => void }) {
  const [naam, setNaam] = useState('')
  const [id, setId] = useState<string>()
  return <KlantKiezer naam={naam} gekozenId={id} onNaam={setNaam} onKies={(k) => { setNaam(k.naam); setId(k.id); onKies(k) }} />
}

let root: Root
let el: HTMLDivElement
const render = (n: React.ReactNode) => { act(() => root.render(n)) }
const q = (id: string) => el.querySelector(`[data-testid="${id}"]`)
const typ = (v: string) => {
  const i = el.querySelector('input')!
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(i, v)
    i.dispatchEvent(new Event('input', { bubbles: true }))
  })
}
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
beforeEach(() => {
  klantStore.vervang(klanten)
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
})
afterEach(() => { act(() => root.unmount()); el.remove(); klantStore.vervang([]) })

describe('KlantKiezer', () => {
  it('toont eerdere klanten en neemt een gekozen klant over', () => {
    const kies = vi.fn()
    render(<Wrap onKies={kies} />)
    expect(q('klant-voorstellen')!.textContent).toContain('Fam. Jansen')
    act(() => { (q('klant-voorstel-klant-1') as HTMLElement).click() })
    expect(kies).toHaveBeenCalledWith(expect.objectContaining({ id: 'klant-1' }))
    expect(q('klant-gekozen')).toBeTruthy()
    expect(q('klant-voorstellen')).toBeNull()
  })
  it('filtert terwijl je typt', () => {
    render(<Wrap onKies={() => {}} />)
    typ('vries')
    expect(q('klant-voorstel-klant-1')).toBeNull()
    expect(q('klant-voorstel-klant-2')).toBeTruthy()
  })
  it('geen voorstellen als de klantenlijst leeg is', () => {
    klantStore.vervang([])
    render(<Wrap onKies={() => {}} />)
    expect(q('klant-voorstellen')).toBeNull()
  })
})

describe('routes', () => {
  it('kent klanten, overzicht en dossier', () => {
    expect(parse('#/klanten')).toEqual({ naam: 'klanten' })
    expect(parse('#/overzicht')).toEqual({ naam: 'overzicht' })
    expect(parse('#/dossier/abc')).toEqual({ naam: 'dossier', id: 'abc' })
    expect(parse('#/dossier')).toEqual({ naam: 'home' })
  })
})
