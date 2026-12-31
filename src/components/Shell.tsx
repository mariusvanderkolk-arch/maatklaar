import { BeoordeelDialoog } from './Beoordeel'
import { MerkVraag } from './MerkVraag'
import { reviewDialoog } from '../lib/reviews'
import type { ReactNode } from 'react'
import { Plus, Settings } from 'lucide-react'
import { Logo } from './Logo'
import { OpslagWaarschuwing } from './Opslag'
import { Button } from './ui'
import { TestBanner } from './Testversie'
import { InAppBanner } from './InAppBanner'
import { TEST_MODUS } from '../lib/modus'
import { APP_VERSIE_KORT } from '../lib/versie'
import { useCloud } from '../lib/cloud/sync'
import { STATUS_TEKST } from './SyncStatus'
import { ga, type Route } from '../lib/router'

export function Shell({ route, children }: { route: Route; children: ReactNode }) {
  const cloud = useCloud()
  const syncKleur = !cloud.gebruiker || !cloud.syncAan ? null : cloud.status === 'ok' ? 'bg-sage' : cloud.status === 'bezig' ? 'bg-gold-400' : cloud.status === 'offline' ? 'bg-sand-400' : 'bg-rust'
  const admin = route.naam === 'facturen' || route.naam === 'factuur' || route.naam === 'klanten' || route.naam === 'overzicht'
  const link = (actief: boolean) =>
    `rounded-lg px-1.5 py-3 text-[0.85rem] sm:py-2 font-medium whitespace-nowrap transition sm:px-3 sm:text-sm ${actief ? 'font-semibold text-ink underline decoration-gold-400 decoration-[3px] underline-offset-[10px]' : 'text-ink-muted hover:text-ink'}`
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#inhoud" onClick={(e) => { e.preventDefault(); document.getElementById('inhoud')?.focus() }} className="sr-only z-50 rounded-lg bg-ink px-4 py-2 text-sand-50 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Naar de inhoud
      </a>
      <InAppBanner />
      {TEST_MODUS && <TestBanner />}
      <header className="no-print sticky top-0 z-40 bg-paper/95 shadow-[0_1px_0_rgba(18,38,58,.06)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:h-[4.5rem] sm:gap-3 sm:px-6">
          <a href="#/" className="rounded-lg">
            <span className="lg:hidden">
              <Logo compact />
            </span>
            <span className="hidden lg:block">
              <Logo />
            </span>
            <span className="sr-only">, naar projecten</span>
          </a>
          <nav className="flex items-center gap-0.5 sm:gap-1">
            <a href="#/" aria-current={route.naam === 'home' ? 'page' : undefined} className={`${link(route.naam === 'home')} hidden sm:block`}>
              Projecten
            </a>
            <a href="#/facturen" aria-current={admin ? 'page' : undefined} className={link(admin)}>
              Facturen
            </a>
            <a href="#/prijzen" aria-current={route.naam === 'prijzen' ? 'page' : undefined} className={link(route.naam === 'prijzen')}>
              <span className="lg:hidden">Prijslijst</span>
              <span className="hidden lg:inline">Mijn prijslijst</span>
            </a>
            <a href="#/over" aria-current={route.naam === 'over' ? 'page' : undefined} className={`${link(route.naam === 'over')} hidden lg:block`}>
              Over
            </a>
            <a href="#/spel" aria-current={route.naam === 'spel' ? 'page' : undefined} className={`${link(route.naam === 'spel')} hidden md:block`}>
              Pauze-spel
            </a>
            <a
              href="#/instellingen"
              aria-label="Instellingen"
              title="Instellingen"
              aria-current={route.naam === 'instellingen' ? 'page' : undefined}
              className={`relative grid h-11 w-11 place-items-center rounded-lg transition sm:h-10 sm:w-10 ${route.naam === 'instellingen' ? 'text-ink' : 'text-ink-muted hover:text-ink'}`}
            >
              <Settings className="h-[1.15rem] w-[1.15rem]" />
              {syncKleur && (
                <span className={`absolute top-2 right-0.5 h-2 w-2 rounded-full ring-2 ring-paper sm:right-1.5 ${syncKleur}`} title={`Cloud: ${STATUS_TEKST[cloud.status]}`}>
                  <span className="sr-only">Cloud: {STATUS_TEKST[cloud.status]}</span>
                </span>
              )}
            </a>
            <span className="ml-1.5 hidden lg:block">
              <Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => ga('/nieuw')}>
                Nieuw project
              </Button>
            </span>
            <button
              type="button"
              aria-label="Nieuw project"
              onClick={() => ga('/nieuw')}
              className="ml-0.5 grid h-11 w-11 place-items-center rounded-xl bg-gold-400 text-ink shadow-[0_6px_18px_-10px_rgba(138,91,0,.75)] ring-1 ring-inset ring-gold-500/40 active:scale-95 lg:hidden"
            >
              <Plus className="h-5 w-5" />
            </button>
          </nav>
        </div>
        <div className="duimstok" aria-hidden="true" />
      </header>
      <OpslagWaarschuwing />
      <BeoordeelDialoog />
      <MerkVraag />
      <main id="inhoud" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      {/* onderruimte zodat ook de laatste regels boven de zwevende hulpknop uit te scrollen zijn */}
      <footer className={`no-print border-t border-sand-300/60 ${route.naam === 'project' ? 'pb-36' : 'pb-24'}`}>
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © 2026 Maatklaar – alle rechten voorbehouden · {TEST_MODUS ? 'testversie' : `versie ${APP_VERSIE_KORT}`} ·{' '}
            <a href="#/over" className="inline-block py-3 underline underline-offset-2 hover:text-ink sm:py-0">
              Over de app
            </a>{' '}
            ·{' '}
            <button type="button" onClick={reviewDialoog.open} className="inline-block py-3 underline underline-offset-2 hover:text-ink sm:py-0">
              Beoordeel Maatklaar
            </button>{' '}
            ·{' '}
            <a href="#/account" className="inline-block py-3 underline underline-offset-2 hover:text-ink sm:py-0">
              {cloud.gebruiker ? `Account${cloud.syncAan ? ` (${STATUS_TEKST[cloud.status].toLowerCase()})` : ''}` : 'Inloggen'}
            </a>{' '}
            ·{' '}
            <a href={`${import.meta.env.BASE_URL}offerte-maken/`} className="inline-block py-3 underline underline-offset-2 hover:text-ink sm:py-0">
              Offerte maken: tips &amp; regio's
            </a>{' '}
            ·{' '}
            <a href={`${import.meta.env.BASE_URL}gratis-offerte-app/`} className="inline-block py-3 underline underline-offset-2 hover:text-ink sm:py-0">
              Gratis offerte-app voor aannemers
            </a>{' '}
            ·{' '}
            <a href={`${import.meta.env.BASE_URL}badkamer-offerte-maken/`} className="inline-block py-3 underline underline-offset-2 hover:text-ink sm:py-0">
              Badkamer offerte maken
            </a>{' '}
            ·{' '}
            <a href={`${import.meta.env.BASE_URL}badkamer-offerte-maken-app/`} className="inline-block py-3 underline underline-offset-2 hover:text-ink sm:py-0">
              Badkamer offerte maken app
            </a>{' '}
            ·{' '}
            <a href="#/spel" className="inline-block py-3 underline underline-offset-2 hover:text-ink sm:py-0">
              Pauze-spel
            </a>{' '}
            ·{' '}
            <a href="#/privacy" className="inline-block py-3 underline underline-offset-2 hover:text-ink sm:py-0">
              Privacy
            </a>{' '}
            ·{' '}
            <a href="#/voorwaarden" className="inline-block py-3 underline underline-offset-2 hover:text-ink sm:py-0">
              Voorwaarden
            </a>
          </p>
          <p>{TEST_MODUS ? 'Voorbeeldprijzen, tenzij je eigen prijzen invult · zonder account blijven gegevens op dit apparaat' : 'Gemaakt door Marius · nu gratis · zonder account blijven gegevens op dit apparaat'}</p>
        </div>
      </footer>
    </div>
  )
}
