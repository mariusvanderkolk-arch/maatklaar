/**
 * "Probeer gratis zonder account": één tik op de homepage → een badkamer met voorbeeldmaten,
 * zodat een bezoeker meteen een plattegrond, prijs en offerte ziet zonder iets te typen.
 * Pure functie (testbaar); het project blijft alleen in de eigen browser.
 */
import { nieuwProject } from './defaults'
import { standaardMarge } from './bedrijf'
import { metVoorbeeldMaten } from './voorbeeldMaten'
import type { Project } from './types'

/**
 * Het gedeelde fictieve voorbeeldproject (badkamer 2,4×1,8 m, standaard werkzaamheden,
 * voorbeeldprijzen, geen eigen instellingen). Homepage-voorbeeld, demo en proefroute
 * rekenen allemaal hiermee, zodat overal hetzelfde totaal uitkomt.
 */
export function voorbeeldBadkamerProject(nu = Date.now()): Project {
  const basis = metVoorbeeldMaten(nieuwProject({ type: 'badkamer' }))
  const { lengte, breedte } = basis.afmetingen
  return { ...basis, voorbeeldId: 'proef', naam: `Badkamer ${lengte.toLocaleString('nl-NL')}×${breedte.toLocaleString('nl-NL')} m`, createdAt: nu, updatedAt: nu }
}

export function proefProject(nu = Date.now()): Project {
  const m = standaardMarge()
  const basis = voorbeeldBadkamerProject(nu)
  return m > 0 ? { ...basis, marge: m } : basis
}

/** Onaangeroerd proefproject van een eerdere klik: hergebruiken in plaats van stapelen. */
export function bestaandProefProject(projecten: Project[]): Project | undefined {
  return projecten.find((p) => p.voorbeeldId === 'proef' && !p.klant.trim())
}
