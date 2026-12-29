import { BadgeCheck, Link2, MessageCircleQuestion, PenLine, Phone, PlayCircle, Send } from 'lucide-react'
import { Button, Eyebrow } from './ui'
import { ProefKnop } from './ProefKnop'
import { VoorbeeldOfferteBlok } from './VoorbeeldOfferteBlok'
import { VragenlijstBlok } from './VragenlijstBlok'
import { VergelijkingBlok } from './VergelijkingBlok'
import { ga } from '../lib/router'
import { BEL_LINK, BEL_NUMMER_TEKST, BEL_TIJDEN } from '../lib/feedback'
import { trackContactKlik } from '../lib/analytics'

export const GRATIS_UITLEG =
  'Op dit moment gratis met alle functies. Geen account nodig en geen betaalgegevens.'

export const PRIVACY_UITLEG =
  'Zonder account blijft alles op je toestel. Delen of synchroniseren? Dan staan gedeelde offertes en cloudgegevens beveiligd in de EU (Ierland) — jij kiest.'

const TEKEN_STAPPEN = [
  {
    icon: Send,
    titel: '1. Stuur de tekenlink',
    tekst: 'Deel de link via WhatsApp of e-mail. Je klant hoeft niets te installeren en heeft geen account nodig.',
  },
  {
    icon: PenLine,
    titel: '2. Klant tekent op zijn telefoon',
    tekst: 'Hij bekijkt precies die versie van de offerte, vult zijn naam in, tekent met zijn vinger en geeft akkoord.',
  },
  {
    icon: BadgeCheck,
    titel: '3. Jij ziet het akkoord terug',
    tekst: 'Naam, handtekening en tijdstip komen in je project te staan. Een link kun je intrekken zolang er nog niet is getekend; links verlopen ook vanzelf.',
  },
]

export const LANDING_FAQ: { vraag: string; antwoord: string }[] = [
  {
    vraag: 'Is Maatklaar echt gratis?',
    antwoord: `${GRATIS_UITLEG} Je hoeft dus geen kaart of betaalgegevens achter te laten om te beginnen.`,
  },
  {
    vraag: 'Moet ik iets installeren of een account maken?',
    antwoord:
      'Nee. Maatklaar werkt in de browser op je telefoon. Een account is optioneel en alleen nodig als je gegevens tussen apparaten wilt synchroniseren.',
  },
  {
    vraag: 'Waar staan mijn gegevens?',
    antwoord: `${PRIVACY_UITLEG} Wie een offerte-link heeft, kan die offerte openen; deel links dus alleen met de klant voor wie ze bedoeld zijn.`,
  },
  {
    vraag: 'Kan ik mijn eigen prijzen gebruiken?',
    antwoord:
      'Ja. Onder Mijn prijslijst zet je per artikel je eigen inkoopprijs en eventueel je leverancier. Zolang je niets invult, rekent Maatklaar met duidelijk gemarkeerde voorbeeldprijzen — controleer die altijd voordat je een offerte verstuurt.',
  },
  {
    vraag: 'Hoe werkt tekenen via WhatsApp precies?',
    antwoord:
      'Je stuurt een tekenlink via WhatsApp. De klant bekijkt de offerte, vult zijn naam in, tekent met zijn vinger en geeft akkoord. Jij ziet naam, handtekening en tijdstip terug in je project. In de demo geef je alleen een naam; bij een echte tekenlink hoort ook een handtekening.',
  },
  {
    vraag: 'Is digitaal tekenen juridisch geldig?',
    antwoord:
      'Maatklaar legt naam, handtekening, tijdstip en een controlecode van de getekende offerteversie vast. Dat helpt om het akkoord aan te tonen, maar het is geen juridische garantie: de afspraak blijft tussen jou en je klant. Bij grote of risicovolle opdrachten is het verstandig om je voorwaarden en werkwijze juridisch te laten controleren.',
  },
  {
    vraag: 'Wat als mijn klant niet tekent?',
    antwoord:
      'Dan blijft de offerte gewoon in je project staan. Je kunt de link opnieuw sturen, intrekken of een aangepaste versie delen. Wijzig je de offerte na het delen, stuur dan een nieuwe tekenlink zodat duidelijk is welke versie de klant tekent.',
  },
  {
    vraag: 'Zijn die prijzen in Maatklaar wel echt?',
    antwoord:
      'Nee, en dat zeggen we er eerlijk bij: de prijzen waar Maatklaar mee start zijn voorbeeldprijzen, fictief als startpunt. Je past ze aan naar je eigen inkoopprijzen en uurtarief, en daarna rekent de app met jouw prijzen. Zolang een prijs nog een voorbeeld is, staat dat er duidelijk bij. Controleer voorbeeldprijzen altijd voordat je een offerte naar een klant stuurt.',
  },
  {
    vraag: 'Wat als ik geen tijd heb om al mijn prijzen in te vullen?',
    antwoord:
      'Begin klein: je uurtarief, je marge en de materialen die je het vaakst gebruikt. De rest blijft een gemarkeerde voorbeeldprijs tot je hem aanpast. Loop je vast, tik dan op de gele hulpknop: je krijgt hulp van de maker zelf, geen anonieme helpdesk.',
  },
  {
    vraag: 'Ik doe het al jaren in Excel. Waarom overstappen?',
    antwoord:
      'Excel werkt, tot je om 22:00 uur nog een offerte zit te typen, een rekenfout je winst kost of meerwerk discussie geeft. Maatklaar meet in bij de klant, rekent met je eigen prijzen en legt het akkoord vast. Je hoeft niets weg te gooien: probeer het gratis naast je huidige manier en vergelijk zelf.',
  },
  {
    vraag: 'Kan Maatklaar naast mijn boekhoudpakket?',
    antwoord:
      'Ja. Maatklaar is geen boekhouding en wil dat ook niet zijn. Je maakt de offerte en factuur in Maatklaar en deelt ze als pdf; je boekhouding blijft gewoon staan waar hij staat.',
  },
  {
    vraag: 'Werkt het op mijn telefoon?',
    antwoord:
      'Ja. Maatklaar werkt in de browser op je telefoon, zonder installatie en zonder account. Je kunt hem ook als app op je beginscherm zetten als je dat handiger vindt.',
  },
  {
    vraag: 'Wat gebeurt er als Maatklaar later betaald wordt?',
    antwoord: `${GRATIS_UITLEG} Je zit nergens aan vast: er zijn geen betaalgegevens van je bekend en je kunt je gegevens altijd exporteren als back-up.`,
  },
  {
    vraag: 'Kan ik mijn gegevens meenemen of verwijderen?',
    antwoord:
      'Ja. Met een back-up exporteer je je projecten, prijzen, facturen en bedrijfsgegevens als bestand. Lokale gegevens wis je via je browser; cloudgegevens en je account verwijder je onder Account.',
  },
]

/** Vertrouwens-, teken- en FAQ-secties voor de landingspagina (nieuwe bezoekers). */
export function LandingVertrouwen() {
  return (
    <>
      <VoorbeeldOfferteBlok />

      <section className="mt-8" aria-labelledby="tekenen-titel" data-testid="landing-tekenen">
        <div className="card overflow-hidden">
          <div className="p-5 sm:p-8">
            <Eyebrow>Akkoord zonder papierwerk</Eyebrow>
            <h2 id="tekenen-titel" className="mt-2 text-[1.5rem] leading-tight font-extrabold text-balance text-ink sm:text-[1.8rem]">
              Zo tekent je klant via WhatsApp
            </h2>
            <ol className="mt-6 grid gap-4 md:grid-cols-3">
              {TEKEN_STAPPEN.map((st) => (
                <li key={st.titel} className="rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-200">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-300 text-ink">
                    <st.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 font-semibold text-ink">{st.titel}</p>
                  <p className="mt-1 text-[0.9rem] leading-relaxed text-ink-soft">{st.tekst}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 flex items-start gap-2 text-[0.86rem] leading-relaxed text-ink-muted">
              <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
              <span>
                Eerlijk over de waarde: Maatklaar legt het akkoord vast, maar geeft geen juridische garantie. De afspraak is tussen jou en je klant.
              </span>
            </p>
          </div>
        </div>
      </section>

      <VergelijkingBlok />

      <section className="mt-8" aria-labelledby="faq-titel" data-testid="landing-faq">
        <div className="card p-5 sm:p-8">
          <Eyebrow>Veelgestelde vragen</Eyebrow>
          <h2 id="faq-titel" className="mt-2 text-[1.5rem] leading-tight font-extrabold text-balance text-ink sm:text-[1.8rem]">
            Eerst even dit, dan pas beginnen
          </h2>
          <div className="mt-5 divide-y divide-sand-200">
            {LANDING_FAQ.map((item) => (
              <details key={item.vraag} className="group py-1">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-2 font-semibold text-ink marker:hidden">
                  {item.vraag}
                  <span aria-hidden="true" className="text-xl leading-none text-gold-700 transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-3xl pb-4 text-[0.94rem] leading-relaxed text-ink-soft">{item.antwoord}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <VragenlijstBlok />

      <section className="mt-8" aria-labelledby="maker-titel" data-testid="landing-maker">
        <div className="card overflow-hidden bg-ink text-sand-50">
          <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-gold-300 uppercase">Wie zit erachter?</p>
              <h2 id="maker-titel" className="mt-2 text-[1.5rem] leading-tight font-extrabold text-balance sm:text-[1.8rem]">
                Maatklaar wordt gemaakt door Marius, voor aannemers en klussers.
              </h2>
              <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-sand-100/85">
                Geen anonieme softwarefabriek: loop je vast of heb je een idee, tik dan op de gele hulpknop rechtsonder. Daar kun je direct een vraag stellen
                of een bericht sturen.
              </p>
              <p className="mt-3 flex items-center gap-2 text-sm font-medium text-gold-200">
                <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
                Vragen? Gebruik de gele hulpknop rechtsonder.
              </p>
              <p className="mt-4">
                <a
                  href={BEL_LINK}
                  onClick={() => trackContactKlik('bel', 'landing')}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold-400 px-4 py-2.5 font-bold text-ink shadow-sm transition hover:bg-gold-300"
                >
                  <Phone className="h-4.5 w-4.5" aria-hidden="true" />
                  Bel Maatklaar · {BEL_NUMMER_TEKST}
                </a>
              </p>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-sand-100/75">{BEL_TIJDEN}</p>
            </div>
            <div className="flex flex-col gap-2.5">
              <ProefKnop className="w-full" />
              <Button variant="secondary" icon={<PlayCircle className="h-4.5 w-4.5" />} onClick={() => ga('/demo')}>
                Bekijk eerst de demo
              </Button>
              <p className="max-w-xs text-center text-xs leading-relaxed text-sand-100/75">{GRATIS_UITLEG}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
