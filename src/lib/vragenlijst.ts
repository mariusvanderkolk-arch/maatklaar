/** Korte vragenlijst voor vakmensen: wat zoeken aannemers/installateurs in een offerte-tool?
 *  Antwoorden gaan via WhatsApp/e-mail (bestaande feedback-route, geen serveropslag van persoonsgegevens).
 *  Alleen een anoniem event 'vragenlijst_ingevuld' wordt geteld. */

export interface Vragenlijst {
  nu: string
  ergernis: string
  moetKunnen: string[]
  drempel: string
  budget: string
  mist: string
  naamVakPlaats: string
  testen: '' | 'ja' | 'nee'
}

export const legeVragenlijst = (): Vragenlijst => ({
  nu: '', ergernis: '', moetKunnen: [], drempel: '', budget: '', mist: '', naamVakPlaats: '', testen: '',
})

export const VRAGEN: { sleutel: 'nu' | 'ergernis' | 'drempel' | 'budget'; vraag: string; opties: string[] }[] = [
  {
    sleutel: 'nu',
    vraag: 'Hoe maak je je offertes nu?',
    opties: ['Word / Excel', 'Een programma', 'Pen en papier / kladblok', 'Iemand anders doet het voor mij'],
  },
  {
    sleutel: 'ergernis',
    vraag: 'Wat kost je de meeste tijd of ergernis?',
    opties: ["'s Avonds offertes uittypen", 'Prijzen en materialen uitrekenen', 'Wachten op akkoord van de klant', 'Meerwerk en wijzigingen bijhouden', 'Facturen maken en betaald krijgen'],
  },
  {
    sleutel: 'drempel',
    vraag: 'Wat houdt je tegen om iets nieuws te proberen?',
    opties: ['Kost te veel tijd om te leren', 'Te duur / abonnementen', 'Mijn gegevens bij een ander bedrijf', 'Ik heb al iets dat werkt', 'Niks, ik probeer het graag'],
  },
  {
    sleutel: 'budget',
    vraag: 'Wat heb je per maand over voor een tool die je elke week uren bespaart?',
    opties: ['Alleen gratis', 'Tot €10', '€10–€25', 'Meer, als het echt werkt'],
  },
]

export const MOET_KUNNEN_VRAAG = 'Wat moet een offerte-tool voor jou zeker kunnen? (meerdere keuzes)'
export const MOET_KUNNEN_OPTIES = [
  'Inmeten en plattegrond maken bij de klant',
  'Offerte automatisch uitrekenen met mijn eigen prijzen',
  'Klant direct laten tekenen (bijv. via WhatsApp)',
  'Facturen maken',
  'Klanten en projecten bijhouden',
  'Werken zonder account / zonder installatie',
]

/** Genoeg ingevuld om te versturen? Minstens één meerkeuzeantwoord of de open vraag. */
export const vragenlijstIngevuld = (v: Vragenlijst) =>
  Boolean(v.nu || v.ergernis || v.moetKunnen.length || v.drempel || v.budget || v.mist.trim())

export function vragenlijstTekst(v: Vragenlijst, nu = new Date()): string {
  const r = ['Vragenlijst Maatklaar (1 minuut)', '']
  const regel = (vraag: string, antwoord: string) => { if (antwoord) r.push(`${vraag}`, `→ ${antwoord}`, '') }
  regel(VRAGEN[0].vraag, v.nu)
  regel(VRAGEN[1].vraag, v.ergernis)
  regel(MOET_KUNNEN_VRAAG, v.moetKunnen.join('; '))
  regel(VRAGEN[2].vraag, v.drempel)
  regel(VRAGEN[3].vraag, v.budget)
  regel('Wat mis je nu het meest bij het maken van offertes?', v.mist.trim())
  if (v.testen) r.push(`Maatklaar gratis testen? ${v.testen === 'ja' ? 'Ja' : 'Nee'}`, '')
  r.push(`Van: ${v.naamVakPlaats.trim() || 'anoniem'}`)
  r.push(`Datum: ${nu.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}`)
  return r.join('\n')
}
