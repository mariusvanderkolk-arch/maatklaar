import { bedrijfStore, merkregelAan } from './bedrijf'
import type { OfferteData } from './offerte'

/**
 * Poort vóór het versturen van een klantdocument: de vakman wordt één keer
 * gevraagd of de merkvoet er zo op mag. De keuze wordt onthouden als
 * voorkeur (bedrijf.merkregel) en is later te wijzigen in Instellingen.
 * Zolang er geen keuze is gemaakt (merkregel === undefined) verschijnt de
 * vraag; daarna nooit meer vanzelf.
 */
export const MERK_VRAAG = "Mag 'Gemaakt met Maatklaar' onderaan dit document staan?"
export const MERK_VRAAG_UITLEG =
  'Zo ziet je klant het onderaan de offerte, factuur, meerwerkbon en het opleverdossier. Je keuze wordt onthouden en is later te wijzigen in Instellingen.'

type Actie = (keuze: boolean, netGekozen: boolean) => void

let wachtend: Actie | null = null
const luisteraars = new Set<() => void>()
const meld = () => luisteraars.forEach((f) => f())

export function abonneerMerkVraag(f: () => void): () => void {
  luisteraars.add(f)
  return () => luisteraars.delete(f)
}

export const merkVraagOpen = (): boolean => wachtend !== null

/** Voert de actie uit met de merkkeuze; vraagt het eerst als er nog geen voorkeur is. */
export function merkPoort(actie: Actie): void {
  const b = bedrijfStore.get()
  if (b.merkregel !== undefined) {
    actie(merkregelAan(b), false)
    return
  }
  wachtend = actie
  meld()
}

/** Ja/nee uit de dialoog: voorkeur bewaren en de wachtende actie meteen uitvoeren. Null = annuleren, niets versturen. */
export function beantwoordMerkVraag(keuze: boolean | null): void {
  const actie = wachtend
  wachtend = null
  meld()
  if (keuze === null || !actie) return
  bedrijfStore.set({ ...bedrijfStore.get(), merkregel: keuze })
  actie(keuze, true)
}

/** Offertegegevens met de merkkeuze erin, zodat de klantweergave dezelfde voet toont. */
export function metMerkKeuze(d: OfferteData, keuze: boolean): OfferteData {
  if (keuze) {
    if (d.bedrijf.merkregel === undefined) return d
    const { merkregel: _weg, ...rest } = d.bedrijf
    return { ...d, bedrijf: rest }
  }
  return d.bedrijf.merkregel === false ? d : { ...d, bedrijf: { ...d.bedrijf, merkregel: false } }
}
