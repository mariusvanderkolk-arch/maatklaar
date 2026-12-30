import { SchilderPlan } from '../components/SchilderPlan'
import { ArrowLeft, ArrowRight, Calculator, CalendarDays, Camera, FileText, MapPin, MessageCircle, Pencil, ShoppingCart, SquareDashedMousePointer } from 'lucide-react'
import { KopieerProjectKnop } from '../components/KopieerProject'
import { Badge, Button } from '../components/ui'
import { OpslagIndicator } from '../components/Opslag'
import { ga, type Stap } from '../lib/router'
import { useProject } from '../lib/store'
import { ruimteLabel } from '../lib/ruimtes'
import { NietGevonden } from './ProjectForm'
import { Suspense } from 'react'
import { Measure } from './Measure'
import { laadLater } from '../lib/lazy'
import { projectStore } from '../lib/store'
import type { Project } from '../lib/types'
import { Inbox, X } from 'lucide-react'
import { merkPoort } from '../lib/merkVraag'

const Calculation = laadLater(() => import('./Calculation').then((m) => m.Calculation))
const Shopping = laadLater(() => import('./Shopping').then((m) => m.Shopping))
const Quote = laadLater(() => import('./Quote').then((m) => m.Quote))
const OntwerpScherm = laadLater(() => import('./Ontwerp').then((m) => m.OntwerpScherm))
const PlanningScherm = laadLater(() => import('./Planning').then((m) => m.PlanningScherm))
const OpleverScherm = laadLater(() => import('../components/Oplevering').then((m) => m.OpleverScherm))

export const STAPPEN: { id: Stap; label: string; kort: string; icon: typeof Camera }[] = [
  { id: 'opmeten', label: 'Opmeten', kort: 'Opmeten', icon: Camera },
  { id: 'ontwerp', label: 'Ontwerp', kort: 'Ontwerp', icon: SquareDashedMousePointer },
  { id: 'berekening', label: 'Berekening', kort: 'Bereken', icon: Calculator },
  { id: 'inkoop', label: 'Inkooplijst', kort: 'Inkoop', icon: ShoppingCart },
  { id: 'offerte', label: 'Offerte', kort: 'Offerte', icon: FileText },
  { id: 'planning', label: 'Planning & uren', kort: 'Planning', icon: CalendarDays },
]

export function ProjectScreen({ id, stap }: { id: string; stap: Stap }) {
  const p = useProject(id)
  if (!p) return <NietGevonden />
  // oplevering hoort bij de laatste tab (planning), met planning als 'vorige'
  const navStap: Stap = stap === 'oplevering' ? 'planning' : stap
  const index = STAPPEN.findIndex((s) => s.id === navStap)
  const vorige = stap === 'oplevering' ? STAPPEN[index] : STAPPEN[index - 1]
  const volgende = stap === 'oplevering' ? undefined : STAPPEN[index + 1]
  // Ontwerp: compactere kop op mobiel, zodat de plattegrond direct in beeld komt
  const compact = stap === 'ontwerp'

  return (
    <div className="pb-28">
      <div className="no-print border-b border-sand-300/60 bg-grain">
        <div className={`mx-auto max-w-6xl px-4 sm:px-6 sm:pt-7 ${compact ? 'pt-3' : 'pt-5'}`}>
          <div className="flex items-center justify-between gap-3">
            <a href="#/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
              <ArrowLeft className="h-4 w-4" /> Projecten
            </a>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <OpslagIndicator sinds={p.updatedAt} />
              <KopieerProjectKnop bron={p} />
              <Button variant="secondary" size="sm" icon={<Pencil className="h-3.5 w-3.5" />} onClick={() => ga(`/project/${p.id}/bewerken`)}>
                Bewerken
              </Button>
            </div>
          </div>
          <div className={`flex flex-wrap items-center gap-2 ${compact ? 'mt-2 sm:mt-4' : 'mt-4'}`}>
            <Badge tone="gold">{ruimteLabel(p.type)}</Badge>
            {p.voorbeeld && <Badge>Voorbeeldproject</Badge>}
            {p.serie && (
              <a href={`#/serie/${p.serie.id}`}>
                <Badge tone="ink">Serie · {p.serie.woning}</Badge>
              </a>
            )}
          </div>
          <h1 className={`mt-2 leading-[1.05] font-semibold sm:text-[2.7rem] ${compact ? 'text-[1.55rem]' : 'text-[2.1rem]'}`}>{p.naam}</h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
            <span>{p.klant || 'Geen klant'}</span>
            {p.adres && (
              <>
                <span className="text-sand-400">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {p.adres}
                </span>
              </>
            )}
          </p>
          <nav className={`-mx-2 sm:mx-0 sm:mt-6 ${compact ? 'mt-3' : 'mt-6'}`} aria-label="Stappen">
            <ol className="grid grid-cols-6 sm:flex sm:gap-2">
              {STAPPEN.map((s, i) => {
                const actief = s.id === navStap
                const klaar = i < index
                return (
                  <li key={s.id}>
                    <a
                      href={`#/project/${p.id}/${s.id}`}
                      aria-current={actief ? 'step' : undefined}
                      className={`relative flex flex-col items-center justify-center gap-1 px-0.5 pt-2 pb-3 text-[0.75rem] font-medium transition sm:flex-row sm:justify-start sm:gap-2 sm:px-3.5 sm:pb-3.5 sm:text-sm ${
                        actief ? 'text-ink' : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <span
                        className={`grid h-6 w-6 place-items-center rounded-full text-[0.75rem] font-semibold ring-1 transition ${
                          actief
                            ? 'bg-ink text-sand-50 ring-ink'
                            : klaar
                              ? 'bg-gold-100 text-gold-700 ring-gold-300'
                              : 'bg-paper text-ink-muted ring-sand-300'
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className="lg:hidden">{s.kort}</span>
                      <span className="hidden lg:inline">{s.label}</span>
                      {actief && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-gold-500" />}
                    </a>
                  </li>
                )
              })}
            </ol>
          </nav>
        </div>
      </div>

      <div className={`mx-auto max-w-6xl px-4 sm:px-6 sm:pt-8 ${compact ? 'pt-3' : 'pt-6'}`}>
        <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-sand-200/70" aria-busy="true" aria-label="Laden" />}>
        {stap === 'opmeten' && p.aanvraag && <AanvraagNotitie p={p} />}
        {stap === 'opmeten' && <Measure p={p} />}
        {stap === 'ontwerp' && (p.type === 'schilderwerk' ? <SchilderPlan p={p} /> : <OntwerpScherm p={p} />)}
        {stap === 'berekening' && <Calculation p={p} />}
        {stap === 'inkoop' && <Shopping p={p} />}
        {stap === 'offerte' && <Quote p={p} />}
        {stap === 'planning' && <PlanningScherm p={p} />}
        {stap === 'oplevering' && <OpleverScherm p={p} />}
        </Suspense>
      </div>

      <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-sand-300/70 bg-sand-100/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          {vorige ? (
            <Button variant="secondary" icon={<ArrowLeft className="h-4 w-4" />} onClick={() => ga(`/project/${p.id}/${vorige.id}`)}>
              <span className="hidden sm:inline">{vorige.label}</span>
              <span className="sm:hidden">Terug</span>
            </Button>
          ) : (
            <span className="hidden text-sm text-ink-muted sm:block">Stap 1 van {STAPPEN.length} · wijzigingen worden automatisch bewaard</span>
          )}
          {stap === 'offerte' ? (
            <button
              type="button"
              data-testid="sticky-whatsapp"
              onClick={() => window.dispatchEvent(new CustomEvent('maatklaar:stuur-whatsapp'))}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 font-semibold text-white shadow-sm transition-all duration-150 hover:bg-[#1ebe5a] active:scale-[.98]"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" /> Stuur via WhatsApp
            </button>
          ) : volgende ? (
            <Button className={vorige ? '' : 'w-full sm:w-auto'} onClick={() => ga(`/project/${p.id}/${volgende.id}`)}>
              Naar {volgende.label.toLowerCase()} <ArrowRight className="h-4 w-4" />
            </Button>
          ) : stap === 'planning' ? (
            <Button onClick={() => ga(`/project/${p.id}/oplevering`)} data-testid="naar-oplevering">
              Naar oplevering <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button icon={<FileText className="h-4 w-4" />} onClick={() => merkPoort(() => setTimeout(() => window.print(), 80))}>
              Afdrukken / PDF
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

/** Klantaanvraag (via de aanvraaglink) bovenaan Opmeten; alleen voor de aannemer. */
function AanvraagNotitie({ p }: { p: Project }) {
  return (
    <div className="no-print mb-5 flex gap-3 rounded-2xl border border-[#d3dfcd] bg-[#eef3ea] px-4 py-3.5 text-[0.85rem] leading-relaxed text-ink-soft">
      <Inbox className="mt-0.5 h-4.5 w-4.5 shrink-0 text-sage" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">Aanvraag van de klant</p>
        <p className="whitespace-pre-line break-words">{p.aanvraag!.tekst}</p>
      </div>
      <button type="button" aria-label="Aanvraag verbergen" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-muted hover:bg-white/60 hover:text-ink" onClick={() => projectStore.werkBij(p.id, (x) => ({ ...x, aanvraag: undefined }))}>
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
