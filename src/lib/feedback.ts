/** Feedback uit de testversie: puur opgebouwd, verstuurd via WhatsApp of e-mail (geen server). */

export type Gebruiken = 'ja' | 'misschien' | 'nee' | ''

export interface Feedback {
  indruk: string
  mist: string
  gebruiken: Gebruiken
  /** 1 t/m 10, of null als niet ingevuld */
  cijfer: number | null
  naam: string
}

export const legeFeedback = (): Feedback => ({ indruk: '', mist: '', gebruiken: '', cijfer: null, naam: '' })

export const GEBRUIKEN_LABEL: Record<Exclude<Gebruiken, ''>, string> = { ja: 'Ja', misschien: 'Misschien', nee: 'Nee' }

/** Is er genoeg ingevuld om te versturen? */
export const feedbackIngevuld = (f: Feedback) => Boolean(f.indruk.trim() || f.mist.trim() || f.gebruiken || f.cijfer != null)

export function feedbackTekst(f: Feedback, nu = new Date()): string {
  const r = ['Feedback Maatklaar (testversie)', '']
  if (f.cijfer != null) r.push(`Cijfer: ${f.cijfer}/10`)
  if (f.gebruiken) r.push(`Zou je het gebruiken? ${GEBRUIKEN_LABEL[f.gebruiken]}`)
  if (f.indruk.trim()) r.push('', 'Wat vind je ervan?', f.indruk.trim())
  if (f.mist.trim()) r.push('', 'Wat mis je nog?', f.mist.trim())
  r.push('', `Van: ${f.naam.trim() || 'anoniem'}`, `Datum: ${nu.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}`)
  return r.join('\n')
}

/**
 * Zakelijk WhatsApp-nummer van Marius, bewust niet als leesbaar nummer in de code of op de pagina.
 * De delen staan omgekeerd en worden pas samengevoegd als de link wordt opgebouwd,
 * zodat scrapers die op telefoonnummerpatronen zoeken het niet als één nummer vinden.
 * Wie op de knop klikt ziet het nummer in WhatsApp; volledig verbergen kan niet.
 */
const WA_DELEN = ['4790', '1204', '613']
const contactWhatsapp = () => WA_DELEN.join('').split('').reverse().join('')
/** Opent direct een WhatsApp-gesprek met Marius, met de tekst al ingevuld. */
export const whatsappLink = (tekst: string) => `https://wa.me/${contactWhatsapp()}?text=${encodeURIComponent(tekst)}`

/** Marius koos er zelf voor telefonisch bereikbaar te zijn met dit nummer als belknop. */
export const BEL_NUMMER_TEKST = '06 40210974'
export const BEL_LINK = 'tel:+31640210974'
export const BEL_TIJDEN = 'ma t/m vr 17.00–20.00 · overdag aan het werk? WhatsApp of laat een bericht achter, je wordt dezelfde avond teruggebeld.'

export const mailtoLink = (tekst: string) =>
  `mailto:?subject=${encodeURIComponent('Feedback Maatklaar (testversie)')}&body=${encodeURIComponent(tekst)}`
