import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ClipboardList, Eye, FileText, MessageCircle, UserCheck, X } from 'lucide-react'
import { Button, Eyebrow, useFocusVal } from './ui'
import { ProefKnop } from './ProefKnop'
import { whatsappLink } from '../lib/feedback'
import { trackContactKlik } from '../lib/analytics'
import { opslag } from '../lib/veiligeOpslag'
import { TESTER_STAPPEN, TESTER_UITLEG, TESTER_WHATSAPP_TEKST, WELKOMSTPOPUP_SLEUTEL } from '../lib/welkomstPopup'

type Scherm = 'keuze' | 'tester' | 'vragenlijst'

function popupAlGezien(): boolean {
  try {
    return Boolean(opslag.getItem(WELKOMSTPOPUP_SLEUTEL))
  } catch {
    return true
  }
}

function markeerPopupGezien(keuze: string) {
  try {
    opslag.setItem(WELKOMSTPOPUP_SLEUTEL, keuze)
  } catch {
    /* Opslag geblokkeerd: de popup blijft in deze sessie gesloten. */
  }
}

/**
 * Welkomstpopup voor nieuwe bezoekers. Eén vraag, drie duidelijke routes.
 * De vragenlijst komt pas als vervolgstap na "Eerst rondkijken", niet als eerste scherm.
 */
export function WelkomstPopup({ bestaandeGebruiker = false }: { bestaandeGebruiker?: boolean }) {
  const [open, setOpen] = useState(() => !bestaandeGebruiker && !popupAlGezien())
  const [scherm, setScherm] = useState<Scherm>('keuze')
  const venster = useRef<HTMLDivElement>(null)
  const titelId = useId()
  useFocusVal(venster, open)

  const sluit = (keuze = 'gesloten') => {
    markeerPopupGezien(keuze)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const toets = (e: KeyboardEvent) => {
      if (e.key === 'Escape') sluit()
    }
    window.addEventListener('keydown', toets)
    const oud = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', toets)
      document.body.style.overflow = oud
    }
    // sluit gebruikt alleen stabiele setters en opslag
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  if (!open) return null

  const naarVragenlijst = () => {
    sluit('vragenlijst')
    window.setTimeout(() => {
      document.getElementById('vragenlijst')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 0)
  }

  return createPortal(
    <div
      className="no-print fixed inset-0 z-[70] flex items-end justify-center bg-ink/45 backdrop-blur-[3px] sm:items-center sm:p-6"
      onClick={() => sluit()}
      data-testid="welkomstpopup-achtergrond"
    >
      <div
        ref={venster}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titelId}
        tabIndex={-1}
        data-testid="welkomstpopup"
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-sand-300/70 bg-paper shadow-lift focus:outline-none sm:max-w-md sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative overflow-hidden border-b border-sand-200 bg-gradient-to-br from-gold-100 to-paper px-6 pt-6 pb-5 sm:px-8">
          <button
            type="button"
            aria-label="Welkomstpopup sluiten"
            onClick={() => sluit()}
            className="absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-xl text-ink-muted transition hover:bg-sand-200/70 hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <Eyebrow>Offerte-app voor vakmensen</Eyebrow>
          <h2 id={titelId} className="mt-2 pr-10 text-[1.85rem] leading-tight font-extrabold text-balance text-ink">
            {scherm === 'keuze' ? 'Welkom op Maatklaar' : scherm === 'tester' ? 'Word tester' : 'Nog één korte vraag'}
          </h2>
          <p className="mt-2 max-w-sm text-[0.98rem] leading-relaxed text-ink-soft">
            {scherm === 'keuze'
              ? 'Wat zoek je?'
              : scherm === 'tester'
                ? 'Test Maatklaar gratis en zeg eerlijk wat er beter kan.'
                : 'Wil je in 1 minuut vertellen wat jij zoekt in een offerte-tool?'}
          </p>
          <div className="duimstok absolute right-0 bottom-0 left-0" aria-hidden="true" />
        </div>

        <div className="px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8">
          {scherm === 'keuze' && (
            <div className="grid gap-2.5">
              <div onClickCapture={() => markeerPopupGezien('offerte')}>
                <ProefKnop label="Offerte maken" className="w-full" />
              </div>
              <Button
                size="lg"
                variant="secondary"
                className="w-full"
                icon={<Eye className="h-4.5 w-4.5" aria-hidden="true" />}
                onClick={() => setScherm('vragenlijst')}
              >
                Eerst rondkijken
              </Button>
              <Button
                size="lg"
                variant="dark"
                className="w-full"
                icon={<UserCheck className="h-4.5 w-4.5" aria-hidden="true" />}
                onClick={() => setScherm('tester')}
              >
                Tester worden
              </Button>
              <p className="mt-1 text-center text-[0.84rem] leading-relaxed text-ink-muted">
                Gratis proberen, zonder account. Je ziet direct een voorbeeld-offerte.
              </p>
            </div>
          )}

          {scherm === 'tester' && (
            <div>
              <ol className="grid gap-3">
                {TESTER_STAPPEN.map((stap, i) => (
                  <li key={stap} className="flex items-start gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-300 text-sm font-extrabold text-ink">
                      {i + 1}
                    </span>
                    <span className="pt-1 text-[0.96rem] leading-relaxed text-ink-soft">{stap}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-5 rounded-2xl bg-sand-50 px-4 py-3 text-[0.9rem] leading-relaxed text-ink-soft ring-1 ring-sand-200">
                {TESTER_UITLEG}
              </p>
              <a
                href={whatsappLink(TESTER_WHATSAPP_TEKST)}
                target="_blank"
                rel="noopener"
                onClick={() => { trackContactKlik('whatsapp', 'popup'); sluit('tester') }}
                className="mt-4 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-[0.95rem] font-semibold text-white shadow-sm transition-all duration-150 hover:bg-[#1ebe5a] active:scale-[.98]"
              >
                <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
                Ik wil tester worden
              </a>
              <button
                type="button"
                onClick={() => setScherm('keuze')}
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-ink-soft hover:bg-sand-200/60 hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Terug
              </button>
            </div>
          )}

          {scherm === 'vragenlijst' && (
            <div>
              <p className="flex items-start gap-3 text-[0.96rem] leading-relaxed text-ink-soft">
                <ClipboardList className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" aria-hidden="true" />
                <span>Zo bouw ik verder aan wat vakmensen echt nodig hebben. Anoniem kan ook.</span>
              </p>
              <div className="mt-5 grid gap-2.5">
                <Button size="lg" className="w-full" icon={<FileText className="h-4.5 w-4.5" aria-hidden="true" />} onClick={naarVragenlijst}>
                  Vul de vragenlijst in
                </Button>
                <Button size="lg" variant="secondary" className="w-full" onClick={() => sluit('rondkijken')}>
                  Nu rondkijken
                </Button>
              </div>
              <button
                type="button"
                onClick={() => setScherm('keuze')}
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-ink-soft hover:bg-sand-200/60 hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Terug
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
