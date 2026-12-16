import { Check, Minus, X } from 'lucide-react'
import { Eyebrow } from './ui'

type Cel = { soort: 'ja' | 'deels' | 'nee'; tekst: string }
type Rij = { onderwerp: string; cellen: [Cel, Cel, Cel, Cel] }

export const VERGELIJKING_KOLOMMEN = ['Maatklaar', 'Word/Excel + kladje', 'Boekhoudpakket', 'Groot bouw-ERP'] as const

export const VERGELIJKING_RIJEN: Rij[] = [
  {
    onderwerp: 'Inmeten bij de klant',
    cellen: [
      { soort: 'ja', tekst: 'Op je telefoon, ook inspreken' },
      { soort: 'deels', tekst: 'Maten op een kladje, later overtypen' },
      { soort: 'nee', tekst: 'Niet ingebouwd' },
      { soort: 'deels', tekst: 'Calculatie vooral op kantoor' },
    ],
  },
  {
    onderwerp: 'Plattegrond en 3D met muurkleur en panelen',
    cellen: [
      { soort: 'ja', tekst: 'Direct laten zien bij de klant' },
      { soort: 'nee', tekst: 'Zelf tekenen of overslaan' },
      { soort: 'nee', tekst: 'Niet ingebouwd' },
      { soort: 'deels', tekst: 'Beperkt of via extra modules' },
    ],
  },
  {
    onderwerp: 'Offerte met je eigen prijzen',
    cellen: [
      { soort: 'ja', tekst: 'Voorbeeldprijzen als start, daarna jouw prijzen' },
      { soort: 'deels', tekst: 'Alles handmatig uitrekenen' },
      { soort: 'deels', tekst: 'Basisregels, geen materiaalberekening per vlak' },
      { soort: 'ja', tekst: 'Ja, na inrichting van artikelen en calculatie' },
    ],
  },
  {
    onderwerp: 'Btw 9% of 21% per regel',
    cellen: [
      { soort: 'ja', tekst: 'Duidelijke keuze, ook bij schilderen en stuken' },
      { soort: 'deels', tekst: 'Zelf uitrekenen en splitsen' },
      { soort: 'deels', tekst: 'Btw op de factuur, geen kluslogica per regel' },
      { soort: 'deels', tekst: 'Afhankelijk van de inrichting' },
    ],
  },
  {
    onderwerp: 'Klant tekent via WhatsApp',
    cellen: [
      { soort: 'ja', tekst: 'Tekenlink sturen, klant tekent wanneer het uitkomt' },
      { soort: 'deels', tekst: 'Akkoord als appje terug, slecht vastgelegd' },
      { soort: 'deels', tekst: 'Online tekenen kan, niet via WhatsApp' },
      { soort: 'deels', tekst: 'Via portaal of werkbon' },
    ],
  },
  {
    onderwerp: 'Meerwerk met akkoord vooraf',
    cellen: [
      { soort: 'ja', tekst: 'Eerst laten tekenen, dan aan de slag' },
      { soort: 'nee', tekst: 'Discussie achteraf over de prijs' },
      { soort: 'nee', tekst: 'Niet ingebouwd' },
      { soort: 'ja', tekst: 'Via werkbonnen en planning' },
    ],
  },
  {
    onderwerp: 'Facturen maken',
    cellen: [
      { soort: 'ja', tekst: 'Uit dezelfde offerte' },
      { soort: 'deels', tekst: 'Apart document, opnieuw typen' },
      { soort: 'ja', tekst: 'Ja, inclusief boekhouding' },
      { soort: 'ja', tekst: 'Ja, inclusief planning en inkoop' },
    ],
  },
  {
    onderwerp: 'Volledige boekhouding',
    cellen: [
      { soort: 'nee', tekst: 'Bewust niet: werkt naast je boekhouding' },
      { soort: 'nee', tekst: 'Nee' },
      { soort: 'ja', tekst: 'Ja, dat is de kern' },
      { soort: 'ja', tekst: 'Ja, alles in één pakket' },
    ],
  },
  {
    onderwerp: 'Starten',
    cellen: [
      { soort: 'ja', tekst: 'Geen account, geen installatie, direct proberen' },
      { soort: 'ja', tekst: 'Staat al op je laptop' },
      { soort: 'deels', tekst: 'Account en inrichting nodig' },
      { soort: 'deels', tekst: 'Inrichting is vaak een project van weken' },
    ],
  },
  {
    onderwerp: 'Prijs',
    cellen: [
      { soort: 'ja', tekst: 'Nu gratis testen, zonder betaalgegevens' },
      { soort: 'deels', tekst: '€ 0, maar het kost je avonduren' },
      { soort: 'deels', tekst: 'Indicatie: € 15–€ 41 per maand' },
      { soort: 'deels', tekst: 'Indicatie: € 29–€ 359 per maand' },
    ],
  },
]

function CelInhoud({ cel, sterk }: { cel: Cel; sterk?: boolean }) {
  const Icoon = cel.soort === 'ja' ? Check : cel.soort === 'nee' ? X : Minus
  return (
    <span className="flex items-start gap-2">
      <Icoon
        aria-hidden="true"
        className={`mt-0.5 h-4 w-4 shrink-0 ${cel.soort === 'ja' ? 'text-emerald-700' : cel.soort === 'nee' ? 'text-red-700' : 'text-ink-muted'}`}
      />
      <span className={sterk ? 'font-medium text-ink' : 'text-ink-soft'}>{cel.tekst}</span>
    </span>
  )
}

/** Eerlijke vergelijking met de echte alternatieven, in eigen woorden. */
export function VergelijkingBlok() {
  return (
    <section className="mt-8" aria-labelledby="vergelijking-titel" data-testid="landing-vergelijking">
      <div className="card p-5 sm:p-8">
        <Eyebrow>Eerlijk vergelijken</Eyebrow>
        <h2 id="vergelijking-titel" className="mt-2 text-[1.5rem] leading-tight font-extrabold text-balance text-ink sm:text-[1.8rem]">
          Maatklaar naast wat je nu gebruikt
        </h2>
        <p className="mt-3 max-w-3xl text-[0.95rem] leading-relaxed text-ink-soft">
          De meeste vakmensen typen offertes nog in Word of Excel. Een boekhoudpakket of groot bouw-ERP kan meer, maar vraagt ook meer: een account,
          inrichting en een maandbedrag. Maatklaar doet bewust alleen de keten van inmeten tot akkoord, naast wat je al hebt.
        </p>

        {/* Mobiel: gestapelde kaarten, geen horizontaal scrollen */}
        <div className="mt-6 grid gap-4 md:hidden">
          {VERGELIJKING_RIJEN.map((rij) => (
            <div key={rij.onderwerp} className="rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-200">
              <p className="font-semibold text-ink">{rij.onderwerp}</p>
              <dl className="mt-3 grid gap-2.5">
                {rij.cellen.map((cel, i) => (
                  <div key={VERGELIJKING_KOLOMMEN[i]} className={i === 0 ? 'rounded-xl bg-gold-300/25 p-2.5 ring-1 ring-gold-300' : 'p-2.5'}>
                    <dt className="text-[0.72rem] font-semibold tracking-wide text-ink-muted uppercase">{VERGELIJKING_KOLOMMEN[i]}</dt>
                    <dd className="mt-1 text-[0.9rem] leading-relaxed">
                      <CelInhoud cel={cel} sterk={i === 0} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        {/* Tablet/laptop: tabel */}
        <div className="mt-6 hidden overflow-hidden rounded-2xl ring-1 ring-sand-200 md:block">
          <table className="w-full border-collapse text-left text-[0.9rem] leading-relaxed">
            <thead>
              <tr className="bg-ink text-sand-50">
                <th scope="col" className="p-3.5 font-semibold">
                  Waar het om gaat
                </th>
                {VERGELIJKING_KOLOMMEN.map((kolom, i) => (
                  <th key={kolom} scope="col" className={`p-3.5 font-semibold ${i === 0 ? 'bg-gold-300 text-ink' : ''}`}>
                    {kolom}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {VERGELIJKING_RIJEN.map((rij) => (
                <tr key={rij.onderwerp} className="align-top">
                  <th scope="row" className="p-3.5 font-semibold text-ink">
                    {rij.onderwerp}
                  </th>
                  {rij.cellen.map((cel, i) => (
                    <td key={VERGELIJKING_KOLOMMEN[i]} className={`p-3.5 ${i === 0 ? 'bg-gold-300/20' : ''}`}>
                      <CelInhoud cel={cel} sterk={i === 0} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 grid gap-2 text-[0.86rem] leading-relaxed text-ink-muted">
          <p>
            <strong className="text-ink">Over de prijzen in Maatklaar:</strong> dat zijn voorbeeldprijzen, fictief als startpunt. Je past ze aan naar je
            eigen prijzen en daarna rekent de app met jouw prijzen. Controleer voorbeeldprijzen altijd voordat je een offerte verstuurt.
          </p>
          <p>
            De maandbedragen hierboven zijn indicaties van gangbare pakketten in december 2026, exclusief btw. Pakketten en functies verschillen per
            aanbieder; controleer de actuele prijs bij de aanbieder zelf.
          </p>
        </div>
      </div>
    </section>
  )
}
