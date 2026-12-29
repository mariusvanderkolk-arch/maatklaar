import { useState } from 'react'
import { Box, Calculator, Check, FileText, LayoutGrid, PenLine, Phone, PlayCircle, ReceiptText, Ruler } from 'lucide-react'
import { Button, Eyebrow } from './ui'
import { BEL_LINK, BEL_NUMMER_TEKST, BEL_TIJDEN } from '../lib/feedback'
import { ga } from '../lib/router'
import { trackContactKlik } from '../lib/analytics'

/**
 * Concept (nog niet live): ketenstrip + bewijsblok direct onder de hero.
 * Toont de hele keten van maat tot getekend als één geheel en geeft bewijs
 * dat de bezoeker zelf kan checken — zonder verzonnen reviews of aantallen.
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

const EERLIJKE_REGELS = [
  'Voorbeeldprijzen zijn fictief, jouw prijzen zijn van jou',
  'Je gegevens kun je altijd downloaden en meenemen',
  'Gratis testen, geen betaalgegevens nodig',
  'Reviews alleen echt, met naam en toestemming',
]

export function BewijsBlok() {
  const [offerteOpen, setOfferteOpen] = useState(false)
  return (
    <section className="mt-8" aria-labelledby="bewijs-titel" data-testid="bewijsblok">
      <Eyebrow>Bewijs dat je zelf kunt checken</Eyebrow>
      <h2 id="bewijs-titel" className="mt-2 text-[1.5rem] leading-tight font-extrabold text-balance text-ink sm:text-[1.8rem]">
        Geen mooie praatjes, kijk zelf
      </h2>
      <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-ink-soft">
        Maatklaar is nieuw en in testfase. Daarom geen verzonnen reviews, maar dingen die je nu zelf kunt openen en proberen.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <p className="flex items-center gap-2 font-extrabold text-ink">
            <FileText className="h-5 w-5 text-gold-700" aria-hidden="true" />
            Voorbeeld-offerte openen
          </p>
          <p className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-soft">
            Dit is wat je klant ontvangt: duidelijke regels, btw per regel, totaal onderaan.
          </p>
          <Button
            variant="secondary"
            className="mt-4 min-h-11 w-full"
            aria-expanded={offerteOpen}
            onClick={() => setOfferteOpen((v) => !v)}
            data-testid="bewijs-offerte-knop"
          >
            {offerteOpen ? 'Sluit voorbeeld-offerte' : 'Open voorbeeld-offerte'}
          </Button>
          {offerteOpen && (
            <div className="mt-4 border-t border-dashed border-sand-300 pt-3" data-testid="bewijs-offerte-regels">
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

        <div className="card p-5">
          <p className="flex items-center gap-2 font-extrabold text-ink">
            <PlayCircle className="h-5 w-5 text-gold-700" aria-hidden="true" />
            Demo zelf tikken
          </p>
          <p className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-soft">
            Geen account, geen betaalgegevens. Doorloop zelf de hele keten: inmeten, plattegrond, offerte en tekenen als klant.
          </p>
          <Button variant="secondary" className="mt-4 min-h-11 w-full" onClick={() => ga('/demo')} data-testid="bewijs-demo-knop">
            Bekijk de demo
          </Button>
        </div>

        <div className="card p-5">
          <p className="flex items-center gap-2 font-extrabold text-ink">
            <Phone className="h-5 w-5 text-gold-700" aria-hidden="true" />
            Directe lijn met de maker
          </p>
          <p className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-soft">
            Maatklaar wordt gemaakt door Marius. Vastgelopen of een vraag? Bel of app hem direct, geen helpdesk en geen wachtrij.
          </p>
          <a
            href={BEL_LINK}
            onClick={() => trackContactKlik('bel', 'homepage')}
            className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gold-400 px-4 py-2.5 font-bold text-ink shadow-sm transition hover:bg-gold-300"
            data-testid="bewijs-belknop"
          >
            <Phone className="h-4.5 w-4.5" aria-hidden="true" />
            Bel Maatklaar · {BEL_NUMMER_TEKST}
          </a>
          <p className="mt-2.5 text-[0.85rem] leading-relaxed text-ink-muted">{BEL_TIJDEN}</p>
        </div>

        <div className="card p-5">
          <p className="font-extrabold text-ink">Eerlijke regels</p>
          <ul className="mt-2 grid gap-1.5">
            {EERLIJKE_REGELS.map((r) => (
              <li key={r} className="flex items-start gap-2.5 text-[0.92rem] leading-relaxed text-ink-soft">
                <Check className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-700" aria-hidden="true" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
