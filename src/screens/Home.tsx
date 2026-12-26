import { SnelstartKnop } from '../components/Snelstart'
import { ProefKnop } from '../components/ProefKnop'
import { VeiligVideo } from '../components/VeiligVideo'
import { VEILIG_PUNTEN } from '../lib/veiligheid'
import { Welkom } from '../components/Welkom'
import { WelkomstPopup } from '../components/WelkomstPopup'
import { LandingVertrouwen } from '../components/LandingVertrouwen'
import { HeroDemo } from '../components/HeroDemo'
import { VoorNaSlider } from '../components/marketing/VoorNaSlider'
import { HuisIllustratie } from '../components/HuisIllustratie'
import { useEffect, useState } from 'react'
import { OpvolgBadge } from '../components/OpvolgBadge'
import { ReviewsBlok } from '../components/Beoordeel'
import { reviewDialoog, reviewStatus } from '../lib/reviews'
import { Verhuiskaart } from '../components/Verhuiskaart'
import { ArrowRight, Calculator, Camera, ChevronRight, FileText, MapPin, PenLine, Ruler, PlayCircle, Plus, ShieldCheck, Sparkles } from 'lucide-react'
import { KopieerProjectKnop } from '../components/KopieerProject'
import { Badge, Button, Eyebrow, Notice } from '../components/ui'
import { APP_VERSIE_KORT } from '../lib/versie'
import { backupHerinnering } from '../lib/backup'
import { backupStatus } from '../lib/backupActies'
import { useCloud } from '../lib/cloud/sync'
import { opslag } from '../lib/veiligeOpslag'
import { sleutel } from '../lib/modus'
import { iosZonderBeginscherm } from '../lib/vasteOpslag'
import { euro, getal, kortDatum } from '../lib/format'
import { ga } from '../lib/router'
import { useProjecten } from '../lib/store'
import { useBerekening } from '../lib/useCalc'
import { indicatieTotaal } from '../lib/voorbeeldMaten'
import { actieveScope, ruimteLabel } from '../lib/ruimtes'
import type { Project } from '../lib/types'

const HERO_STAPPEN = [
  { icon: Ruler, titel: 'Meet op', tekst: 'bij de klant, typ of spreek de maten in' },
  { icon: FileText, titel: 'Offerte klaar', tekst: 'materialen en werk automatisch berekend' },
  { icon: PenLine, titel: 'Klant tekent', tekst: 'via WhatsApp, op zijn eigen telefoon' },
]



function useGrootScherm() {
  const [groot, zet] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(min-width: 1024px)').matches)
  useEffect(() => {
    const m = window.matchMedia?.('(min-width: 1024px)')
    if (!m) return
    const h = () => zet(m.matches)
    m.addEventListener?.('change', h)
    return () => m.removeEventListener?.('change', h)
  }, [])
  return groot
}

export function Home() {
  const projecten = useProjecten()
  const groot = useGrootScherm()
  const gesorteerd = [...projecten].sort((a, b) => b.updatedAt - a.updatedAt)
  const heeftEigen = projecten.some((x) => !x.voorbeeld)
  const bk = backupStatus.use()
  const cloud = useCloud()
  const [hintWeg, setHintWeg] = useState(() => Number(opslag.getItem(sleutel('apparaat-hint:v1')) || 0) > Date.now())
  const [vraagReview, setVraagReview] = useState(() => reviewStatus.moetVragen())
  const herinner = backupHerinnering({ projecten, laatsteBackup: bk.laatste, gesnoozed: bk.later })
  const foto = (naam: string) => ({
    src: `${import.meta.env.BASE_URL}foto/${naam}-1000.webp?v=2`,
    srcSet: `${import.meta.env.BASE_URL}foto/${naam}-640.webp?v=2 640w, ${import.meta.env.BASE_URL}foto/${naam}-1000.webp?v=2 1000w`,
  })
  const projectenSectie = (
    <section className="mt-12">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <Eyebrow>Overzicht</Eyebrow>
          <h2 className="mt-1.5 text-[2rem] leading-none font-semibold">Je projecten</h2>
        </div>
        {projecten.length > 0 && <p className="pb-1 text-sm text-ink-muted">{projecten.length} {projecten.length === 1 ? 'project' : 'projecten'}</p>}
      </div>
      {vraagReview && (
        <Notice
          className="mb-5"
          title="Bevalt Maatklaar?"
          action={
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => { reviewStatus.later(); setVraagReview(false) }}>
                Later
              </Button>
              <Button size="sm" variant="primary" onClick={() => { reviewStatus.later(); setVraagReview(false); reviewDialoog.open() }}>
                Beoordeel Maatklaar
              </Button>
            </div>
          }
        >
          Je hebt al een paar offertes gemaakt. Wil je de app kort beoordelen? Dat kost een halve minuut.
        </Notice>
      )}
      {herinner && (
        <Notice
          className="mb-5"
          title={bk.laatste ? 'Tijd voor een nieuwe back-up' : 'Maak een back-up van je projecten'}
          action={
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => backupStatus.set({ ...bk, later: Date.now() + 7 * 24 * 3600e3 })}>
                Later
              </Button>
              <Button size="sm" variant="primary" onClick={() => ga('/instellingen/backup')}>
                Back-up maken
              </Button>
            </div>
          }
        >
          Je projecten staan alleen in deze browser. Met een back-upbestand raak je niets kwijt als je browsergegevens wist of van toestel wisselt.
        </Notice>
      )}
      {!herinner && !hintWeg && !cloud.gebruiker && projecten.some((x) => !x.voorbeeld) && (
        <Notice
          className="mb-5"
          title="Je gegevens staan alleen op dit apparaat"
          action={
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="ghost" onClick={() => { opslag.setItem(sleutel('apparaat-hint:v1'), String(Date.now() + 30 * 24 * 3600e3)); setHintWeg(true) }}>
                Begrepen
              </Button>
              <Button size="sm" variant="secondary" onClick={() => ga('/instellingen/backup')}>
                Back-up maken
              </Button>
              <Button size="sm" variant="primary" onClick={() => ga('/account')}>
                Inloggen
              </Button>
            </div>
          }
        >
          <span data-testid="apparaat-hint">
            Projecten en foto's staan nu alleen in deze browser. Wis je je browsergegevens of raak je je telefoon kwijt, dan zijn ze weg. Log in om ze (ook foto's) veilig in je account te bewaren, of maak een back-up.
            {typeof navigator !== 'undefined' && iosZonderBeginscherm(navigator.userAgent, (navigator as { standalone?: boolean }).standalone === true) && ' Op iPhone: zet de app op je beginscherm, anders kan Safari je gegevens na een tijd wissen.'}
          </span>
        </Notice>
      )}
      {gesorteerd.length === 0 ? (
        <LeegOverzicht />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {gesorteerd.map((p) => (
            <ProjectKaart key={p.id} p={p} />
          ))}
          <button
            type="button"
            onClick={() => ga('/nieuw')}
            className="group flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-sand-400/80 text-ink-muted transition hover:border-gold-400 hover:bg-paper/60 hover:text-ink"
          >
            {gesorteerd.every((p) => p.voorbeeld) ? (
              <>
                <HuisIllustratie className="h-auto w-full max-w-[260px]" />
                <span className="flex items-center gap-1.5 text-sm font-medium"><Plus className="h-4 w-4 text-gold-600" /> Start je eerste eigen project</span>
              </>
            ) : (
              <>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-paper ring-1 ring-sand-300 transition group-hover:ring-gold-300">
                  <Plus className="h-5 w-5 text-gold-600" />
                </span>
                <span className="text-sm font-medium">Nieuw project starten</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  )
  return (
    <div className="bg-grain">
      <WelkomstPopup bestaandeGebruiker={heeftEigen || Boolean(cloud.gebruiker)} />
      <div className="mx-auto max-w-6xl px-4 pt-4 pb-16 sm:px-6 sm:pt-8">
        {/* Hero */}
        <section className="card relative overflow-hidden" aria-labelledby="hero-titel">
          <div className="grid lg:grid-cols-[1.05fr_1fr]">
            <div className="order-2 self-center px-6 pt-6 pb-7 sm:px-10 sm:pt-10 lg:order-1 lg:pb-12">
              <Eyebrow>Gratis offerte-app voor aannemers en vakmensen</Eyebrow>
              <h1 id="hero-titel" className="mt-3 text-[2rem] leading-[1.06] font-extrabold text-balance text-ink sm:text-[2.9rem]">
                Bij de klant opmeten. <mark className="rounded-md bg-gold-300 px-1.5 text-ink [box-decoration-break:clone]">Eerste offerte in 5 minuten.</mark>
              </h1>
              <p className="mt-4 max-w-md text-[1rem] leading-relaxed text-ink-soft" data-testid="hero-flow">
                Jij meet op, Maatklaar rekent materialen en prijs uit en je klant tekent via WhatsApp op zijn eigen telefoon. Daarna reken je met je eigen prijzen. Gewoon op locatie, zonder gedoe achter de computer.
              </p>
              <ol className="mt-5 hidden gap-2.5 sm:grid" aria-label="Zo werkt het">
                {HERO_STAPPEN.map((st, i) => (
                  <li key={st.titel} className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-300 text-ink">
                      <st.icon className="h-5 w-5" />
                    </span>
                    <span className="text-[0.95rem] leading-snug text-ink">
                      <strong className="font-semibold">{i + 1}. {st.titel}</strong> <span className="text-ink-soft">{st.tekst}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <ProefKnop className="w-full sm:w-auto" />
              </div>
              <p className="mt-2.5 max-w-md text-[0.85rem] leading-relaxed text-ink-muted" data-testid="hero-gerust">
                Gratis proberen met alle functies · geen account of betaalgegevens nodig. Je ziet direct een voorbeeld-offerte.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-0">
                <SnelstartKnop className="-ml-3" soort="eigen" />
                <Button size="md" variant="ghost" className="-ml-3 sm:ml-0" icon={<PlayCircle className="h-4.5 w-4.5" />} onClick={() => ga('/demo')} data-testid="demo-knop">
                  Bekijk hoe het werkt
                </Button>
              </div>
            </div>
            <figure className="relative order-1 h-44 sm:h-72 lg:order-2 lg:h-auto lg:min-h-[460px]" data-testid="hero-foto">
              <img
                {...foto('hero-vakman')}
                sizes="(min-width: 1024px) 560px, 100vw"
                width={1000}
                height={750}
                alt="Een vakman meet de muur van een badkamer in terwijl hij zijn telefoon vasthoudt"
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-[35%_40%]"
              />
              <figcaption className="absolute right-2.5 bottom-2.5 rounded-md bg-ink/75 px-2 py-0.5 text-[0.68rem] text-white">Illustratiefoto (AI)</figcaption>
            </figure>
          </div>
          <div className="duimstok" aria-hidden="true" />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-4 px-6 py-5 sm:px-10 md:grid-cols-4" aria-label="Waar je op kunt rekenen">
            {[
              { icon: Sparkles, t: 'Nu gratis', b: 'Alle functies, geen betaalgegevens' },
              { icon: ShieldCheck, t: 'Geen account nodig', b: 'Zonder account lokaal; delen of sync beveiligd in de EU' },
              { icon: Calculator, t: 'Jouw prijzen', b: 'Eigen prijslijst en logo op de offerte' },
              { icon: Camera, t: 'Op je telefoon', b: 'In de browser, zonder installatie' },
            ].map((x) => (
              <li key={x.t} className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold-100 text-gold-700 ring-1 ring-gold-300">
                  <x.icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{x.t}</p>
                  <p className="mt-0.5 text-xs leading-snug text-ink-muted">{x.b}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-6 empty:hidden">
          <Welkom />
        </div>

        {/* Probeer het zelf */}
        <section id="probeer-plattegrond" className="mt-8 scroll-mt-20" aria-labelledby="probeer-titel">
          <div className="grid gap-5 lg:grid-cols-[1fr_1.05fr] lg:items-stretch">
            <div className="flex flex-col justify-center">
              <Eyebrow>Probeer het zelf</Eyebrow>
              <h2 id="probeer-titel" className="mt-2 text-[1.6rem] leading-tight font-extrabold text-balance text-ink sm:text-[2rem]">Verschuif een maat en zie de badkamer meebewegen</h2>
              <p className="mt-3 max-w-md text-[0.98rem] leading-relaxed text-ink-soft">Zo voelt Maatklaar op locatie: jij geeft de maten, de app doet de rest. Tik op + of − en kijk wat er met de oppervlakken gebeurt.</p>
              <figure className="relative mt-5 hidden overflow-hidden rounded-2xl ring-1 ring-sand-300 lg:block">
                <img {...foto('klant-tekent')} sizes="520px" width={1000} height={750} alt="Een vakman laat een stel in de keuken de offerte op zijn telefoon zien" loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
                <figcaption className="absolute right-2.5 bottom-2.5 rounded-md bg-ink/75 px-2 py-0.5 text-[0.68rem] text-white">Illustratiefoto (AI)</figcaption>
              </figure>
            </div>
            <div className="card bg-gold-100/60 p-1 sm:p-2">
              <HeroDemo compact={!groot} />
            </div>
          </div>
        </section>

        {/* Van kladje naar plattegrond */}
        <section className="mt-8" aria-labelledby="kladje-titel" data-voor-na>
          <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr] lg:items-center">
            <VoorNaSlider />
            <div>
              <Eyebrow>Van kladje naar plattegrond</Eyebrow>
              <h2 id="kladje-titel" className="mt-2 text-[1.5rem] leading-tight font-extrabold text-balance text-ink sm:text-[1.8rem]">Geen krabbel meer op een stuk karton</h2>
              <p className="mt-3 max-w-md text-[0.98rem] leading-relaxed text-ink-soft">Vul de maten in en Maatklaar tekent de ruimte mee. Sleep deuren, ramen en sanitair naar de echte plek, ook een L-vorm of nis. De plattegrond en de wandaanzichten gaan als bijlage mee met je offerte.</p>
              <p className="mt-3 text-[0.82rem] font-medium text-ink-muted">Schuif de streep om het verschil te zien.</p>
            </div>
          </div>
        </section>

        {/* Waarom Maatklaar */}
        <section className="mt-8" aria-labelledby="waarom-titel" data-waarom>
          <div className="card overflow-hidden">
            <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
              <figure className="relative h-56 lg:h-auto lg:min-h-[380px]">
                <img {...foto('op-locatie')} sizes="(min-width: 1024px) 420px, 100vw" width={1000} height={750} alt="Een aannemer checkt op locatie tevreden zijn telefoon in een woonkamer die wordt verbouwd" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[40%_30%]" />
                <figcaption className="absolute right-2.5 bottom-2.5 rounded-md bg-ink/75 px-2 py-0.5 text-[0.68rem] text-white">Illustratiefoto (AI)</figcaption>
              </figure>
              <div className="p-5 sm:p-8">
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-gold-700">Waarom Maatklaar</p>
                <h2 id="waarom-titel" className="mt-1 text-[1.5rem] leading-tight font-extrabold text-balance text-ink">Gemaakt voor de vakman op locatie, niet voor achter het bureau</h2>
                <ul className="mt-5 grid gap-5">
                  {[
                    { t: 'Eén flow, bij de klant', b: 'Opmeten, berekenen en offerte maken in één keer op je telefoon. Geen Excel-sheet, losse notities of foto’s in WhatsApp die je ’s avonds nog moet uitzoeken.' },
                    { t: 'Jouw prijzen, jouw offerte', b: 'Geen algemene rekenhulp met gemiddelde bedragen: Maatklaar rekent met je eigen prijslijst en zet je eigen logo op de offerte.' },
                    { t: 'Akkoord via WhatsApp', b: 'De klant opent de offerte op zijn telefoon en tekent direct. Geen zware software, installatie of cursus nodig. Gratis te proberen.' },
                  ].map((x) => (
                    <li key={x.t} className="border-l-4 border-gold-400 pl-4">
                      <p className="font-semibold text-ink">{x.t}</p>
                      <p className="mt-1 text-[0.92rem] leading-snug text-ink-soft">{x.b}</p>
                    </li>
                  ))}
                </ul>
                <a href={`${import.meta.env.BASE_URL}zo-ziet-maatklaar-eruit/`} className="mt-5 inline-block text-sm font-semibold text-ink underline decoration-gold-400 decoration-[3px] underline-offset-4 hover:decoration-gold-500">
                  Bekijk hoe Maatklaar eruitziet
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Privacybelofte */}
        <section className="mt-8" aria-labelledby="veilig-titel" data-vertrouwen>
          <div className="card overflow-hidden">
            <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-10">
              <div>
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-gold-700">Veilig &amp; AVG</p>
                <h2 id="veilig-titel" className="mt-1 text-xl font-semibold text-ink">Jouw gegevens, goed beschermd</h2>
                <ul className="mt-4 space-y-3 text-[0.92rem] leading-snug text-ink-soft">
                  {VEILIG_PUNTEN.map((p) => (
                    <li key={p} className="flex items-start gap-3">
                      <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold-100 ring-1 ring-gold-300">
                        <ShieldCheck className="h-4 w-4 text-gold-700" />
                      </span>
                      <span className="pt-1">{p}</span>
                    </li>
                  ))}
                </ul>
                <a href="#/privacy" className="mt-5 inline-block text-sm font-medium text-gold-700 underline underline-offset-2 hover:text-ink">
                  Lees de privacyverklaring
                </a>
              </div>
              <VeiligVideo />
            </div>
          </div>
        </section>

        {/* Uitlegvideo */}
        <section className="mt-10" aria-labelledby="zo-werkt-titel" data-uitlegvideo>
          <div className="card overflow-hidden">
            <div className="px-5 pt-5 sm:px-8 sm:pt-6">
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-gold-700">Uitleg in 55 seconden</p>
              <h2 id="zo-werkt-titel" className="mt-1 text-xl font-semibold text-ink">Zo werkt Maatklaar</h2>
              <p className="mt-1 text-sm text-ink-soft">Van project aanmaken en opmeten tot offerte met je eigen logo, laten tekenen en factuur.</p>
            </div>
            <div className="p-3 sm:p-5">
              <video
                className="aspect-video w-full rounded-xl bg-sand-100 ring-1 ring-sand-200"
                controls
                playsInline
                preload="none"
                poster={`${import.meta.env.BASE_URL}uitleg-poster-960.webp`}
              >
                <source src={`${import.meta.env.BASE_URL}uitleg.mp4`} type="video/mp4" />
                Je browser kan deze video niet afspelen.
              </video>
            </div>
          </div>
        </section>

        {/* Nieuw in deze versie: alleen voor wie al eigen projecten heeft; nieuwe bezoekers hebben dit niet nodig */}
        {projecten.some((x) => !x.voorbeeld) && (
        <section className="mt-10">
          <div className="card overflow-hidden">
            <div className="flex flex-col gap-4 bg-gradient-to-br from-gold-100/50 via-sand-50 to-paper px-5 py-5 sm:flex-row sm:items-center sm:gap-6 sm:px-8 sm:py-6">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold-200/80 text-gold-700 ring-1 ring-gold-300">
                <Sparkles className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-gold-700">Nieuw in versie {APP_VERSIE_KORT}</p>
                <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft">
                  <strong className="font-semibold text-ink">Inspreken</strong>: tik op de microfoon, zeg bijvoorbeeld “badkamer 2 bij 3 meter, tegels tot plafond,
                  inloopdouche, container 6 kuub” en Maatklaar vult ruimte, maten en onderdelen in. Je controleert alles eerst. Bekijk ook het voorbeeldproject
                  met alle onderdelen, van sloop en container tot afwerking.
                </p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="shrink-0 self-start sm:self-center"
                onClick={() => {
                  const vb = projecten.find((x) => x.voorbeeld && x.type === 'badkamer')
                  ga(vb ? `/project/${vb.id}/ontwerp` : '/over')
                }}
              >
                Bekijk het voorbeeld
              </Button>
            </div>
          </div>
        </section>
        )}

        <ReviewsBlok className="mt-10" />

        {heeftEigen ? (
          <>
            {projectenSectie}
            <LandingVertrouwen />
          </>
        ) : (
          <LandingVertrouwen />
        )}
        {/* Alleen relevant voor wie Maatklaar eerder op het oude adres gebruikte: onderaan, niet tussen hero en inhoud. */}
        <div className="mt-10 empty:hidden">
          <Verhuiskaart />
        </div>
      </div>
    </div>
  )
}

function ProjectKaart({ p }: { p: Project }) {
  const berekening = useBerekening(p)
  const { oppervlakken: o, inkoop } = berekening
  // Richtprijs = het hele offertetotaal (materialen met marge + arbeid + onvoorzien, incl. btw),
  // niet alleen het materiaal-subtotaal.
  const richtprijs = indicatieTotaal(p, berekening)
  const aantal = actieveScope(p.type, p.scope).length
  const open = () => ga(`/project/${p.id}/opmeten`)
  return (
    <article className="card group flex min-w-0 flex-col p-5 transition hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-lift sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <button type="button" onClick={open} className="min-w-0 flex-1 text-left">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <Badge tone="gold">{ruimteLabel(p.type)}</Badge>
            {p.voorbeeld && <Badge>Voorbeeld</Badge>}
            <OpvolgBadge p={p} />
          </div>
          <h3 className="truncate text-[1.6rem] leading-tight font-semibold text-ink">{p.naam || 'Naamloos project'}</h3>
          <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-ink-muted">
            {p.klant || 'Geen klant'}
            {p.adres && (
              <>
                <span className="text-sand-400">·</span>
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{p.adres}</span>
              </>
            )}
          </p>
        </button>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sand-100 text-ink-soft transition group-hover:bg-ink group-hover:text-sand-50">
          <ChevronRight className="h-4.5 w-4.5" />
        </span>
      </div>
      <button type="button" onClick={open} className="mt-5 w-full text-left">
      <dl className="grid grid-cols-3 gap-3 rounded-xl bg-sand-50 px-4 py-3.5 ring-1 ring-sand-200">
        <div>
          <dt className="text-[0.75rem] font-semibold uppercase tracking-wider text-ink-muted">Vloer</dt>
          <dd className="tabnum mt-0.5 text-[0.95rem] font-semibold">{getal(o.vloer, 1)} m²</dd>
        </div>
        <div>
          <dt className="text-[0.75rem] font-semibold uppercase tracking-wider text-ink-muted">{p.type === 'vloer' ? 'Plinten' : p.type === 'keuken' ? 'Spatwand' : 'Wand'}</dt>
          <dd className="tabnum mt-0.5 text-[0.95rem] font-semibold">{p.type === 'vloer' ? `${getal(o.plintLengte, 1)} m` : `${getal(o.wandNetto, 1)} m²`}</dd>
        </div>
        <div>
          <dt className="text-[0.75rem] font-semibold uppercase tracking-wider text-ink-muted">{inkoop.prijsStatus?.voorbeeld ? 'Richtprijs (fictief)' : 'Richtprijs'}</dt>
          <dd className="tabnum mt-0.5 text-[0.95rem] font-semibold">{euro(Math.round(richtprijs))}</dd>
        </div>
      </dl>
      </button>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <span>
          {aantal} werkzaamheden · {p.fotos.length} foto{p.fotos.length === 1 ? '' : "'s"}
        </span>
        <span>Bijgewerkt {kortDatum(p.updatedAt)}</span>
      </div>
      <div className="mt-3">
        <KopieerProjectKnop bron={p} className="w-full sm:w-auto" />
      </div>
    </article>
  )
}

function LeegOverzicht() {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <HuisIllustratie className="h-auto w-full max-w-[320px]" />
      <h3 className="mt-4 text-[1.7rem] font-semibold">Nog geen projecten</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">
        Start je eerste project: badkamer, toilet, keuken of vloer. Binnen een paar minuten heb je oppervlakken, materialen en een inkooplijst.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => ga('/nieuw')}>
          Nieuw project
        </Button>
        <Button variant="secondary" icon={<ArrowRight className="h-4 w-4" />} onClick={() => ga('/over')}>
          Hoe werkt het?
        </Button>
      </div>
    </div>
  )
}
