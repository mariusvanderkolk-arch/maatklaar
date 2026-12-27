/** Zwevende hulpknop (klein, in de hoofdbundel). Het chatpaneel wordt pas geladen bij de eerste klik. */
import { Suspense, useState } from 'react'
import { MessageCircleQuestion, X } from 'lucide-react'
import type { Route } from '../../lib/router'
import { laadLater } from '../../lib/lazy'
import { track } from '../../lib/analytics'

const HulpPaneel = laadLater(() => import('./HulpPaneel').then((m) => m.HulpPaneel))

/** Schermen met een vaste balk onderaan: knop daarboven zetten. */
const MET_BALK = new Set(['project', 'nieuw', 'bewerken', 'demo', 'offerte-tekenen'])

export function HulpKnop({ route }: { route: Route }) {
  const [open, setOpen] = useState(false)
  const [geladen, setGeladen] = useState(false)
  if (route.naam === 'offerte-bekijken') return null
  const hoog = MET_BALK.has(route.naam)
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setGeladen(true)
          if (!open) track('chat_opened')
          setOpen((o) => !o)
        }}
        onPointerEnter={() => setGeladen(true)}
        aria-label={open ? 'Hulp sluiten' : 'Hulp en tips'}
        aria-expanded={open}
        aria-controls="maatklaar-hulp"
        className={`no-print fixed right-3 z-40 grid h-12 w-12 place-items-center rounded-full bg-gold-400 text-ink shadow-[0_10px_28px_-10px_rgba(18,38,58,.55)] ring-2 ring-paper transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600 active:scale-95 sm:right-6 sm:h-13 sm:w-13 ${hoog ? 'bottom-[5.4rem]' : 'bottom-4 sm:bottom-6'} ${open ? 'max-sm:hidden' : ''}`}
        style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {open ? <X className="h-5.5 w-5.5" /> : <MessageCircleQuestion className="h-6 w-6" />}
      </button>
      {geladen && (
        <Suspense fallback={null}>
          <HulpPaneel open={open} onClose={() => setOpen(false)} route={route} hoog={hoog} />
        </Suspense>
      )}
    </>
  )
}
