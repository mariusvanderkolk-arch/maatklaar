/**
 * Deelbare getekende-offertekaart: de vakman deelt na akkoord een kaart met
 * huisje, klustype, datum, plattegrond/3D en merkvoet. Privacy is de
 * standaard: geen bedrag, geen klantnaam, geen adres. Alleen wat de vakman
 * zelf expliciet aanzet komt erop (eigen bedrijfsnaam, bedrag).
 * Pure functies, getest in offerteKaart.test.ts.
 */
import { datum, euro, isoDatum } from './format'
import type { Project, ProjectType } from './types'

export const KLUS_LABEL: Record<ProjectType, string> = {
  badkamer: 'Badkamer',
  toilet: 'Toilet',
  keuken: 'Keuken',
  vloer: 'Vloer',
  aanbouw: 'Aanbouw',
  stucwerk: 'Stucwerk',
  schilderwerk: 'Schilderwerk',
}

export interface KaartOpties {
  /** eigen bedrijfsnaam van de vakman op de kaart */
  bedrijf: boolean
  /** offertetotaal op de kaart (standaard uit) */
  bedrag: boolean
}

/** Standaard: alleen de eigen bedrijfsnaam, nooit bedrag of klantgegevens. */
export const STANDAARD_KAART_OPTIES: KaartOpties = { bedrijf: true, bedrag: false }

export interface KaartGegevens {
  titel: string
  klus: string
  datumTekst: string
  bedrijfNaam: string | null
  bedragTekst: string | null
  merkregel: string
  merkzin: string
}

/** Is de offerte getekend (digitaal) of is er een handmatig akkoord vastgelegd? */
export function isGetekend(p: Pick<Project, 'offerte'>): boolean {
  return Boolean(p.offerte?.teken?.getekend || p.offerte?.akkoord)
}

/** Datum waarop getekend/akkoord gegeven is, als tekst; leeg als onbekend. */
export function tekenDatumTekst(p: Pick<Project, 'offerte'>): string {
  const op = p.offerte?.teken?.getekend?.op
  if (op) return datum(isoDatum(op).getTime())
  const akkoordDatum = p.offerte?.akkoord?.datum
  if (akkoordDatum) return datum(isoDatum(akkoordDatum).getTime())
  return ''
}

export function maakKaartGegevens(
  p: Pick<Project, 'type' | 'offerte'>,
  bedrijfNaam: string,
  totaal: number,
  opties: KaartOpties = STANDAARD_KAART_OPTIES,
): KaartGegevens {
  return {
    titel: 'Offerte getekend met Maatklaar',
    klus: KLUS_LABEL[p.type],
    datumTekst: tekenDatumTekst(p),
    bedrijfNaam: opties.bedrijf && bedrijfNaam.trim() ? bedrijfNaam.trim() : null,
    bedragTekst: opties.bedrag && Number.isFinite(totaal) && totaal > 0 ? euro(totaal) : null,
    merkregel: 'Gemaakt met Maatklaar',
    merkzin: 'Offerte klaar voor je wegrijdt · maatklaar.nl',
  }
}

/** Tekst die met de kaart meegaat als de vakman hem deelt. */
export function kaartDeelTekst(g: KaartGegevens): string {
  const regels = [`Offerte getekend ✅ ${g.klus}${g.datumTekst ? ` · ${g.datumTekst}` : ''}`]
  if (g.bedrijfNaam) regels.push(g.bedrijfNaam)
  regels.push('', 'Gemaakt met Maatklaar — offerte klaar voor je wegrijdt · maatklaar.nl')
  return regels.join('\n')
}

/** Bestandsnaam voor de kaart-afbeelding, zonder klantgegevens. */
export function kaartBestandsnaam(p: Pick<Project, 'type'>): string {
  return `offerte-getekend-${p.type}-maatklaar.png`
}
