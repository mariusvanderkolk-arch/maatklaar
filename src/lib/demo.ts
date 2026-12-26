/**
 * Demo zonder account: een vast, fictief badkamerproject dat alleen in het geheugen bestaat.
 * Wordt NOOIT opgeslagen (geen localStorage/IndexedDB), nooit gesynchroniseerd en gebruikt alleen voorbeeldprijzen,
 * zodat het nooit mengt met de echte projecten, prijzen of bedrijfsgegevens van de gebruiker.
 *
 * Het project zelf is het gedeelde voorbeeldproject (voorbeeldBadkamerProject), zodat het
 * homepage-voorbeeld, de demo en de proefroute in de app op hetzelfde totaal uitkomen.
 */
import { berekenAlles } from './useCalc'
import { voorbeeldPrijsBron } from './prices'
import { maakOfferteData } from './offerteMaken'
import { voorbeeldBadkamerProject } from './proefProject'
import { standaardBedrijf, type Bedrijf } from './bedrijf'
import type { OfferteData } from './offerte'
import type { Project } from './types'

export const DEMO_STAPPEN = ['maten', 'offerte', 'klant'] as const
export type DemoStap = (typeof DEMO_STAPPEN)[number]

export const DEMO_BEDRIJF: Bedrijf = {
  ...standaardBedrijf(),
  naam: 'Voorbeeld Bouw & Renovatie',
  adres: 'Werkweg 10, 1234 AB Voorbeeldstad',
  telefoon: '010 123 45 67',
  email: 'info@voorbeeld.nl',
  website: 'www.voorbeeld.nl',
}

const iso = (t: number) => new Date(t).toISOString().slice(0, 10)

export function demoProject(nu = Date.now()): Project {
  return {
    ...voorbeeldBadkamerProject(nu),
    id: 'demo',
    naam: 'Renovatie badkamer – Fam. De Boer (demo)',
    klant: 'Fam. De Boer (fictief)',
    adres: 'Voorbeeldstraat 1, 1234 AB Voorbeeldstad',
    notities: 'Matte, lichte tegels. Inloopdouche met glaswand en regendouche.',
    offerte: { nummer: 'DEMO-001' } as Project['offerte'],
  }
}

export function demoOfferte(nu = Date.now()): OfferteData {
  const p = demoProject(nu)
  const b = berekenAlles(p, voorbeeldPrijsBron, [])
  const d = maakOfferteData(p, b, DEMO_BEDRIJF, (x) => x)
  return { ...d, datum: iso(nu), geldigTot: iso(nu + 30 * 86_400_000) }
}
