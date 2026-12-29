import { useState } from 'react'
import { CheckCircle2, ClipboardList, Mail, MessageCircle } from 'lucide-react'
import { Eyebrow } from './ui'
import { mailtoLink, whatsappLink } from '../lib/feedback'
import { track, trackContactKlik } from '../lib/analytics'
import {
  legeVragenlijst, MOET_KUNNEN_OPTIES, MOET_KUNNEN_VRAAG, VRAGEN,
  vragenlijstIngevuld, vragenlijstTekst, type Vragenlijst,
} from '../lib/vragenlijst'

function KeuzeKnop({ actief, onClick, children }: { actief: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={actief}
      onClick={onClick}
      className={`min-h-11 rounded-full px-3.5 py-2 text-left text-[0.88rem] font-medium ring-1 transition-all duration-150 active:scale-[.98] ${
        actief ? 'bg-ink text-sand-50 ring-ink' : 'bg-sand-50 text-ink-soft ring-sand-300 hover:bg-sand-100'
      }`}
    >
      {children}
    </button>
  )
}

/** Korte vragenlijst (1 minuut) voor vakmensen, met foto van Marius. Antwoorden via WhatsApp/e-mail. */
export function VragenlijstBlok() {
  const [v, setV] = useState<Vragenlijst>(legeVragenlijst)
  const [verstuurd, setVerstuurd] = useState(false)
  const klaar = vragenlijstIngevuld(v)
  const tekst = vragenlijstTekst(v)

  const zet = (deel: Partial<Vragenlijst>) => setV((oud) => ({ ...oud, ...deel }))
  const wisselMoetKunnen = (optie: string) =>
    zet({ moetKunnen: v.moetKunnen.includes(optie) ? v.moetKunnen.filter((x) => x !== optie) : [...v.moetKunnen, optie] })

  const verstuur = () => {
    track('vragenlijst_ingevuld', { detail: 'verstuurd' })
    setVerstuurd(true)
  }

  return (
    <section id="vragenlijst" className="mt-8 scroll-mt-20" aria-labelledby="vragenlijst-titel" data-testid="landing-vragenlijst">
      <div className="card overflow-hidden">
        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <figure className="relative min-h-56 lg:min-h-full">
            <img
              src={`${import.meta.env.BASE_URL}foto/vragenlijst-marius-1000.webp`}
              srcSet={`${import.meta.env.BASE_URL}foto/vragenlijst-marius-640.webp 640w, ${import.meta.env.BASE_URL}foto/vragenlijst-marius-1000.webp 1000w`}
              sizes="(min-width: 1024px) 460px, 100vw"
              width={1000}
              height={750}
              alt="Marius als vakman met een klembord"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[40%_30%]"
            />
            <figcaption className="absolute right-2.5 bottom-2.5 rounded-md bg-ink/75 px-2 py-0.5 text-[0.68rem] text-white">Illustratiefoto (AI)</figcaption>
          </figure>

          <div className="p-5 sm:p-8">
            <Eyebrow>Help mee: 1 minuut vragen</Eyebrow>
            <h2 id="vragenlijst-titel" className="mt-2 flex items-start gap-2 text-[1.5rem] leading-tight font-extrabold text-balance text-ink sm:text-[1.8rem]">
              <ClipboardList className="mt-1.5 h-6 w-6 shrink-0 text-gold-700" aria-hidden="true" />
              Wat zoek jij in een offerte-tool?
            </h2>
            <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-ink-soft">
              Ik bouw Maatklaar voor vakmensen zoals jij. Vertel in 1 minuut wat je nodig hebt, dan bouw ik wat echt helpt.
              Anoniem kan ook; je antwoorden gaan via WhatsApp of e-mail, niet naar een server.
            </p>

            {verstuurd ? (
              <p className="mt-6 flex items-start gap-2 rounded-2xl bg-sand-50 p-4 text-[0.95rem] font-medium text-ink ring-1 ring-sand-200" role="status">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" aria-hidden="true" />
                Bedankt! Je antwoorden staan klaar in WhatsApp of je e-mail. Druk daar nog op verzenden, dan komen ze bij Marius terecht.
              </p>
            ) : (
              <div className="mt-6 space-y-6">
                {VRAGEN.slice(0, 2).map((q) => (
                  <fieldset key={q.sleutel}>
                    <legend className="font-semibold text-ink">{q.vraag}</legend>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {q.opties.map((o) => (
                        <KeuzeKnop key={o} actief={v[q.sleutel] === o} onClick={() => zet({ [q.sleutel]: v[q.sleutel] === o ? '' : o })}>
                          {o}
                        </KeuzeKnop>
                      ))}
                    </div>
                  </fieldset>
                ))}

                <fieldset>
                  <legend className="font-semibold text-ink">{MOET_KUNNEN_VRAAG}</legend>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {MOET_KUNNEN_OPTIES.map((o) => (
                      <KeuzeKnop key={o} actief={v.moetKunnen.includes(o)} onClick={() => wisselMoetKunnen(o)}>
                        {o}
                      </KeuzeKnop>
                    ))}
                  </div>
                </fieldset>

                {VRAGEN.slice(2).map((q) => (
                  <fieldset key={q.sleutel}>
                    <legend className="font-semibold text-ink">{q.vraag}</legend>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {q.opties.map((o) => (
                        <KeuzeKnop key={o} actief={v[q.sleutel] === o} onClick={() => zet({ [q.sleutel]: v[q.sleutel] === o ? '' : o })}>
                          {o}
                        </KeuzeKnop>
                      ))}
                    </div>
                  </fieldset>
                ))}

                <div>
                  <label htmlFor="vragenlijst-mist" className="font-semibold text-ink">
                    Wat mis je nu het meest bij het maken van offertes?
                  </label>
                  <textarea
                    id="vragenlijst-mist"
                    value={v.mist}
                    onChange={(e) => zet({ mist: e.target.value })}
                    rows={2}
                    className="mt-2 w-full rounded-xl bg-sand-50 px-3.5 py-2.5 text-[0.95rem] text-ink ring-1 ring-sand-300 outline-none focus:ring-2 focus:ring-gold-500"
                    placeholder="Bijv. elke avond nog offertes typen…"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="vragenlijst-naam" className="font-semibold text-ink">
                      Naam, vak en plaats <span className="font-normal text-ink-muted">(optioneel)</span>
                    </label>
                    <input
                      id="vragenlijst-naam"
                      value={v.naamVakPlaats}
                      onChange={(e) => zet({ naamVakPlaats: e.target.value })}
                      className="mt-2 min-h-11 w-full rounded-xl bg-sand-50 px-3.5 py-2.5 text-[0.95rem] text-ink ring-1 ring-sand-300 outline-none focus:ring-2 focus:ring-gold-500"
                      placeholder="Bijv. Jan, loodgieter, Rotterdam"
                    />
                  </div>
                  <fieldset>
                    <legend className="font-semibold text-ink">Maatklaar gratis testen?</legend>
                    <div className="mt-2 flex gap-2">
                      <KeuzeKnop actief={v.testen === 'ja'} onClick={() => zet({ testen: v.testen === 'ja' ? '' : 'ja' })}>Ja, graag</KeuzeKnop>
                      <KeuzeKnop actief={v.testen === 'nee'} onClick={() => zet({ testen: v.testen === 'nee' ? '' : 'nee' })}>Nee</KeuzeKnop>
                    </div>
                  </fieldset>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={klaar ? whatsappLink(tekst) : undefined}
                    target="_blank"
                    rel="noopener"
                    aria-disabled={!klaar}
                    onClick={(e) => { if (!klaar) e.preventDefault(); else { trackContactKlik('whatsapp', 'vragenlijst'); verstuur() } }}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 font-semibold text-white transition-all duration-150 hover:bg-[#1ebe5a] active:scale-[.98] ${klaar ? '' : 'pointer-events-none opacity-45'}`}
                  >
                    <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" /> Verstuur via WhatsApp
                  </a>
                  <a
                    href={klaar ? mailtoLink(tekst) : undefined}
                    aria-disabled={!klaar}
                    onClick={(e) => { if (!klaar) e.preventDefault(); else verstuur() }}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-xl bg-sand-100 px-4 py-2.5 font-semibold text-ink ring-1 ring-sand-300 transition-all duration-150 hover:bg-sand-200 active:scale-[.98] ${klaar ? '' : 'pointer-events-none opacity-45'}`}
                  >
                    <Mail className="h-4.5 w-4.5" aria-hidden="true" /> Verstuur via e-mail
                  </a>
                </div>
                {!klaar && <p className="text-[0.86rem] text-ink-muted">Kies minstens één antwoord, dan kun je versturen.</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
