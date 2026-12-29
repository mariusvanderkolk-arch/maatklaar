import { useState } from 'react'
import { Box, Calculator, Check, LayoutGrid, MessageCircle, PenLine, Phone, ReceiptText, Ruler } from 'lucide-react'
import { Button, Eyebrow } from './ui'
import { BEL_LINK, BEL_TIJDEN, whatsappLink } from '../lib/feedback'
import { ga } from '../lib/router'
import { trackContactKlik } from '../lib/analytics'
import { TESTER_WHATSAPP_TEKST } from '../lib/welkomstPopup'

/**
 * Ketenstrip + eerlijk-blok direct onder de hero.
 * Toont de hele keten van maat tot getekend als één geheel en zegt eerlijk
 * waar Maatklaar staat — zonder verzonnen reviews of aantallen.
 */

const KETEN_STAPPEN = [
  {
    icon: Ruler,
    label: 'Inmeten',
    kop: '1. Inmeten met meetcontroles',
    tekst:
      'Je meet in bij de klant en voert de maten direct in. Maatklaar waarschuwt meteen als iets niet klopt, bijvoorbeeld een bad dat langer is dan de ruimte. Fout eruit vóór je wegrijdt.',
  },
  {
    icon: LayoutGrid,
    label: 'Plattegrond',
    kop: '2. Plattegrond staat klaar',
    tekst:
      'Van je maten maakt Maatklaar direct een plattegrond. Sanitair erin slepen, deur en ramen op hun plek. De klant ziet meteen hoe het wordt.',
  },
  {
    icon: Box,
    label: '3D',
    kop: '3. 3D met kleuren',
    tekst:
      'Tegelkleur, kraankleur en muurkleur in 3D laten zien. De klant kiest mee aan tafel, dus minder twijfel achteraf.',
  },
  {
    icon: Calculator,
    label: 'Eigen prijzen',
    kop: '4. Offerte met je eigen prijzen',
    tekst:
      'Dag 1 zet je je eigen prijzen erin, daarna rekent elke offerte zichzelf uit. Btw per regel, marge op materiaal, totaal onderaan.',
  },
  {
    icon: PenLine,
    label: 'WhatsApp-akkoord',
    kop: '5. Klant tekent via WhatsApp',
    tekst:
      'Je stuurt de offerte via WhatsApp. De klant leest hem rustig door en tekent wanneer het hem uitkomt. Jij krijgt bericht zodra hij akkoord is.',
  },
  {
    icon: ReceiptText,
    label: 'Meerwerk + factuur',
    kop: '6. Meerwerk en factuur',
    tekst:
      'Extra werk onderweg? Meerwerkbon erbij, klant akkoord, en aan het einde staat de factuur klaar met dezelfde gegevens. Niks overtypen.',
  },
]

export function Ketenstrip() {
  const [actief, setActief] = useState(0)
  const stap = KETEN_STAPPEN[actief]
  return (
    <section className="mt-8" aria-labelledby="keten-titel" data-testid="ketenstrip">
      <div className="card overflow-hidden bg-ink text-sand-50">
        <div className="duimstok" aria-hidden="true" />
        <div className="p-5 sm:p-8">
          <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-gold-300 uppercase">De hele keten in één app</p>
          <h2 id="keten-titel" className="mt-2 text-[1.5rem] leading-tight font-extrabold text-balance sm:text-[1.8rem]">
            Eén keten, niks overtypen
          </h2>
          <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-sand-100/85">
            Tik op een stap en zie wat er gebeurt. Van maat tot getekend, zonder kladblok en zonder Excel.
          </p>

          <ol className="mt-5 grid grid-cols-3 gap-2 sm:gap-2.5 lg:grid-cols-6" aria-label="De keten in zes stappen">
            {KETEN_STAPPEN.map((s, i) => (
              <li key={s.label}>
                <button
                  type="button"
                  aria-pressed={i === actief}
                  onClick={() => setActief(i)}
                  className={`flex min-h-[84px] w-full flex-col items-center justify-center gap-1.5 rounded-2xl px-1.5 py-3 text-center ring-2 transition active:scale-[.98] ${
                    i === actief ? 'bg-[#22456b] ring-gold-400' : 'bg-[#1b3653] ring-transparent hover:ring-gold-400/50'
                  }`}
                >
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-gold-400 text-[0.8rem] font-extrabold text-ink">
                    {i + 1}
                  </span>
                  <s.icon className="h-4.5 w-4.5 text-gold-300" aria-hidden="true" />
                  <span className="text-[0.8rem] leading-tight font-bold">{s.label}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="mt-4 rounded-2xl bg-paper p-4 text-ink sm:p-5" aria-live="polite" data-testid="keten-paneel">
            <p className="font-extrabold">{stap.kop}</p>
            <p className="mt-1 text-[0.92rem] leading-relaxed text-ink-soft">{stap.tekst}</p>
          </div>

          <p className="mt-4 text-center text-[0.86rem] text-sand-100/80">
            Elke stap gebruikt dezelfde gegevens. Eén keer invoeren, overal klopt het.
          </p>
        </div>
      </div>
    </section>
  )
}

const VOORBEELD_REGELS = [
  { label: 'Sloopwerk badkamer', bedrag: '€ 850,00' },
  { label: 'Leidingwerk aanpassen', bedrag: '€ 1.240,00' },
  { label: 'Tegelwerk vloer en wanden', bedrag: '€ 2.980,00' },
  { label: 'Sanitair plaatsen', bedrag: '€ 1.475,00' },
  { label: 'Afwerking en kitwerk', bedrag: '€ 395,00' },
]

const EERLIJKE_REGELS: { kop: string; tekst: string }[] = [
  { kop: 'Nu gratis te testen.', tekst: 'Geen account nodig en geen betaalgegevens.' },
  { kop: 'Voorbeeldprijzen zijn voorbeeld,', tekst: 'duidelijk gelabeld. Jouw eigen prijzen gaan voor.' },
  { kop: 'Reviews alleen echt,', tekst: 'met naam en toestemming. Nu zijn er nog geen, dus zie je er geen.' },
  { kop: 'Je gegevens blijven van jou.', tekst: 'Altijd te downloaden en mee te nemen.' },
  {
    kop: 'Wat er nog niet is:',
    tekst: 'planning, uren, boekhouding. Maatklaar doet één ding: meten tot getekende offerte.',
  },
]

export function BewijsBlok() {
  const [offerteOpen, setOfferteOpen] = useState(false)
  return (
    <section className="mt-8" aria-labelledby="bewijs-titel" data-testid="bewijsblok">
      <Eyebrow>Eerlijk is eerlijk</Eyebrow>
      <h2 id="bewijs-titel" className="mt-2 text-[1.375rem] leading-tight font-extrabold text-balance text-ink sm:text-[1.8rem]">
        Nieuw en in testfase. Dat zeggen we gewoon.
      </h2>
      <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-ink-soft">
        Nog geen reviews, geen grote naam. Wel één maker die je direct bereikt, en gratis testen zonder account of
        betaalgegevens.
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="card min-w-0 p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            <img
              src={`${import.meta.env.BASE_URL}foto/vragenlijst-marius-640.webp`}
              alt="Marius, maker van Maatklaar, in navy werkkleding"
              width={64}
              height={64}
              loading="lazy"
              className="h-16 w-16 shrink-0 rounded-full object-cover object-[50%_22%] ring-[3px] ring-gold-400"
            />
            <div>
              <p className="font-extrabold text-ink">Hoi, ik ben Marius</p>
              <p className="mt-1 text-[0.92rem] leading-relaxed text-ink-soft">
                Ik bouw Maatklaar zelf. Vraag of vastgelopen? Je appt of belt mij direct, geen helpdesk.
              </p>
            </div>
          </div>
          <div className="mt-3 flex gap-2.5">
            <a
              href={whatsappLink('Hoi Marius, ik heb een vraag over Maatklaar.')}
              target="_blank"
              rel="noopener"
              onClick={() => trackContactKlik('whatsapp', 'homepage')}
              className="flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl bg-gold-400 px-2 py-2.5 text-[0.85rem] whitespace-nowrap font-bold text-ink shadow-sm transition hover:bg-gold-300"
              data-testid="bewijs-whatsappknop"
            >
              <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
              WhatsApp Marius
            </a>
            <a
              href={BEL_LINK}
              onClick={() => trackContactKlik('bel', 'homepage')}
              className="flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl bg-ink px-2 py-2.5 text-[0.85rem] whitespace-nowrap font-bold text-white shadow-sm transition hover:bg-[#22456b]"
              data-testid="bewijs-belknop"
            >
              <Phone className="h-4.5 w-4.5" aria-hidden="true" />
              Bel Marius
            </a>
          </div>
          <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-muted">Bellen kan {BEL_TIJDEN}</p>
        </div>

        <div className="card min-w-0 p-4 sm:p-5">
          <ul className="grid gap-[7px]">
            {EERLIJKE_REGELS.map((r) => (
              <li key={r.kop} className="flex items-start gap-2.5 text-[0.92rem] leading-relaxed text-ink-soft">
                <Check className="mt-0.5 h-4.5 w-4.5 shrink-0 font-extrabold text-gold-700" aria-hidden="true" />
                <span>
                  <strong className="text-ink">{r.kop}</strong> {r.tekst}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2.5">
            <Button
              variant="secondary"
              className="min-h-11 min-w-0 flex-1 px-1.5 text-center text-[0.85rem] leading-tight whitespace-normal"
              aria-expanded={offerteOpen}
              onClick={() => setOfferteOpen((v) => !v)}
              data-testid="bewijs-offerte-knop"
            >
              {offerteOpen ? 'Sluit voorbeeld-offerte' : 'Open voorbeeld-offerte'}
            </Button>
            <Button
              variant="secondary"
              className="min-h-11 min-w-0 flex-1 px-1.5 text-center text-[0.85rem] leading-tight whitespace-normal"
              onClick={() => ga('/demo')}
              data-testid="bewijs-demo-knop"
            >
              Bekijk de demo
            </Button>
          </div>
          {offerteOpen && (
            <div className="mt-3 border-t border-dashed border-sand-300 pt-2.5" data-testid="bewijs-offerte-regels">
              {VOORBEELD_REGELS.map((r) => (
                <p key={r.label} className="flex items-baseline justify-between gap-3 py-1 text-[0.9rem] text-ink">
                  <span>{r.label}</span>
                  <span className="tabnum whitespace-nowrap">{r.bedrag}</span>
                </p>
              ))}
              <p className="mt-2 flex items-baseline justify-between gap-3 border-t border-sand-300 pt-2.5 font-extrabold text-ink">
                <span>Totaal excl. btw</span>
                <span className="tabnum whitespace-nowrap">€ 6.940,00</span>
              </p>
              <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-muted">
                Voorbeeld met fictieve prijzen. In Maatklaar reken je met je eigen prijzen.
              </p>
            </div>
          )}
        </div>

        <div className="card min-w-0 border-gold-400 bg-gold-100/60 p-4 sm:p-5 md:col-span-2">
          <p className="font-extrabold text-ink">Word Founding Tester (eerste 10)</p>
          <p className="mt-1 text-[0.92rem] leading-relaxed text-ink-soft">
            Gratis inrichting, eerste offerte samen klaar. In ruil: 3 echte offertes en eerlijke feedback.
          </p>
          <a
            href={whatsappLink(TESTER_WHATSAPP_TEKST)}
            target="_blank"
            rel="noopener"
            onClick={() => trackContactKlik('whatsapp', 'homepage')}
            className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gold-400 px-4 py-2.5 font-bold text-ink shadow-sm transition hover:bg-gold-300"
            data-testid="bewijs-testerknop"
          >
            Ik wil tester worden
          </a>
        </div>
      </div>
    </section>
  )
}
