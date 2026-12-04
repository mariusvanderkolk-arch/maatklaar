// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const box = vi.hoisted(() => ({ track: vi.fn(), ga: vi.fn() }))
vi.mock('../lib/analytics', () => ({ track: (...a: unknown[]) => box.track(...a) }))
vi.mock('../lib/router', () => ({ ga: (...a: unknown[]) => box.ga(...a) }))
vi.mock('../components/Plattegrond', () => ({ Plattegrond: () => <svg data-testid="plattegrond" /> }))
vi.mock('../components/Fotos', () => ({ Fotos: () => null }))
vi.mock('../components/AiAnalyse', () => ({ default: () => null }))
vi.mock('../components/ArMeten', () => ({ default: () => null }))
vi.mock('../components/Inspreken', () => ({ InsprekenKnop: () => null }))

import { Measure } from './Measure'
import { nieuwProject } from '../lib/defaults'
import { projectStore, useProject } from '../lib/store'
import type { ProjectType } from '../lib/types'

let root: Root
let el: HTMLElement
beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  box.track.mockClear(); box.ga.mockClear()
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
})
afterEach(() => { act(() => root.unmount()); el.remove() })

function W({ id }: { id: string }) {
  const p = useProject(id)
  return p ? <Measure p={p} /> : null
}
function toon(type: ProjectType = 'badkamer') {
  const p = nieuwProject({ type, naam: 'Test' })
  projectStore.voegToe(p)
  act(() => root.render(<W id={p.id} />))
  return p
}
const knop = (tekst: string) => [...el.querySelectorAll('button')].find((b) => b.textContent?.includes(tekst)) as HTMLButtonElement | undefined
const veld = (label: string) => {
  const l = [...el.querySelectorAll('label')].find((x) => x.textContent === label)!
  return el.querySelector(`#${CSS.escape(l.htmlFor)}`) as HTMLInputElement
}
const typ = (i: HTMLInputElement, v: string) => {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  act(() => { set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })) })
}

describe('opmeten: voorbeeldmaten en tracking', () => {
  it('toont de knop "Voorbeeldmaten invullen" met een prijsindicatie', () => {
    toon()
    expect(knop('Voorbeeldmaten invullen')).toBeTruthy()
    expect(el.querySelector('[data-testid="prijsindicatie"]')?.textContent).toMatch(/€\s?[\d.]+,\d\d/)
  })

  it('vult de maten in, past de prijs aan, en zet "ongedaan maken" klaar', () => {
    const p = toon()
    const voor = el.querySelector('[data-testid="prijsindicatie"]')!.textContent
    expect(veld('Lengte').value).toBe('2,5')
    act(() => knop('Voorbeeldmaten invullen')!.click())
    expect(veld('Lengte').value).toBe('2,4')
    expect(veld('Breedte').value).toBe('1,8')
    expect(el.querySelector('[data-testid="prijsindicatie"]')!.textContent).not.toBe(voor)
    expect(knop('Voorbeeldmaten invullen')).toBeUndefined()
    act(() => knop('Ongedaan maken')!.click())
    expect(veld('Lengte').value).toBe('2,5')
    expect(projectStore.alle().find((x) => x.id === p.id)!.afmetingen.lengte).toBe(2.5)
  })

  it('vraagt eerst bevestiging als er al eigen maten zijn ingevuld', () => {
    toon()
    typ(veld('Lengte'), '3,2')
    act(() => knop('Voorbeeldmaten invullen')!.click())
    expect(veld('Lengte').value).toBe('3,2')
    act(() => knop('Annuleren')!.click())
    expect(veld('Lengte').value).toBe('3,2')
    act(() => knop('Voorbeeldmaten invullen')!.click())
    act(() => knop('Ja, overschrijf mijn maten')!.click())
    expect(veld('Lengte').value).toBe('2,4')
  })

  it('stuurt opmeten_gestart bij openen, en maat_ingevuld bij typen met een vast detail', () => {
    toon()
    expect(box.track).toHaveBeenCalledWith('opmeten_gestart')
    expect(box.track).not.toHaveBeenCalledWith('maat_ingevuld', expect.anything())
    typ(veld('Lengte'), '2,9')
    expect(box.track).toHaveBeenCalledWith('maat_ingevuld', { detail: 'lengte' })
    typ(veld('Breedte'), '2,1')
    expect(box.track).toHaveBeenCalledWith('maat_ingevuld', { detail: 'breedte' })
  })

  it('telt ook de voorbeeldmaten-knop als maat_ingevuld (detail "overig")', () => {
    toon()
    act(() => knop('Voorbeeldmaten invullen')!.click())
    expect(box.track).toHaveBeenCalledWith('maat_ingevuld', { detail: 'overig' })
  })

  it('selecteert de beginwaarde bij een tik, zodat typen meteen vervangt', () => {
    toon()
    const i = veld('Lengte')
    const sel = vi.spyOn(i, 'select')
    act(() => { i.focus() })
    expect(sel).toHaveBeenCalled()
  })

  it('toont geen voorbeeldknop bij aanbouw', () => {
    toon('aanbouw')
    expect(knop('Voorbeeldmaten invullen')).toBeUndefined()
  })
})
