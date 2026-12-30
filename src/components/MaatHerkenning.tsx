/**
 * Maatherkenning-popup op het opmeetscherm: lijken de net ingevoerde maten sterk op een
 * eerder project, dan vraagt Maatklaar of het sjabloon overgenomen mag worden.
 * Nooit stilzwijgend aannemen en na "Nee, zelf invoeren" niet blijven zeuren.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Ruler, X } from 'lucide-react'
import { getal } from '../lib/format'
import { sleutel } from '../lib/modus'
import { neemSjabloonOver, vindMaatMatch } from '../lib/serie'
import { projectStore, useProjecten } from '../lib/store'
import type { Project } from '../lib/types'
import { opslag } from '../lib/veiligeOpslag'
import { Button } from './ui'
import { toast } from './Toast'

const AFGEWEZEN_SLEUTEL = sleutel('maat-herkenning-afgewezen:v1')

function leesAfgewezen(projectId: string): Set<string> {
  try {
    const ruw = JSON.parse(opslag.getItem(AFGEWEZEN_SLEUTEL) ?? '{}') as Record<string, unknown>
    const lijst = ruw[projectId]
    return new Set(Array.isArray(lijst) ? lijst.filter((x): x is string => typeof x === 'string') : [])
  } catch {
    return new Set()
  }
}

function bewaarAfgewezen(projectId: string, bronId: string) {
  try {
    const ruw = JSON.parse(opslag.getItem(AFGEWEZEN_SLEUTEL) ?? '{}') as Record<string, string[]>
    ruw[projectId] = [...new Set([...(ruw[projectId] ?? []), bronId])]
    opslag.setItem(AFGEWEZEN_SLEUTEL, JSON.stringify(ruw))
  } catch {
    /* opslag vol: dan alleen deze sessie niet meer vragen */
  }
}

const handtekening = (p: Project) =>
  [p.afmetingen.lengte, p.afmetingen.breedte, p.afmetingen.hoogte].map((n) => Math.round(n * 100)).join('x')

export function MaatHerkenning({ p }: { p: Project }) {
  const alle = useProjecten()
  const beginHandtekening = useRef(handtekening(p))
  const [afgewezen, setAfgewezen] = useState<Set<string>>(() => leesAfgewezen(p.id))
  const [zichtbaar, setZichtbaar] = useState(false)
  const matenGewijzigd = handtekening(p) !== beginHandtekening.current

  const match = useMemo(
    () => (matenGewijzigd ? vindMaatMatch(p, alle, afgewezen) : undefined),
    [matenGewijzigd, p, alle, afgewezen],
  )

  // Even wachten tot hij klaar is met typen, dan pas de popup tonen.
  useEffect(() => {
    if (!match) {
      setZichtbaar(false)
      return
    }
    const t = setTimeout(() => setZichtbaar(true), 700)
    return () => clearTimeout(t)
  }, [match?.project.id, handtekening(p)]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!match || !zichtbaar) return null
  const bron = match.project
  const bronNaam = bron.serie?.woning ?? bron.naam ?? 'een eerder project'

  const neemOver = () => {
    projectStore.werkBij(p.id, (x) => neemSjabloonOver(x, bron))
    setZichtbaar(false)
    toast(`Sjabloon van ${bronNaam} overgenomen — controleer de maten`)
  }
  const nee = () => {
    bewaarAfgewezen(p.id, bron.id)
    setAfgewezen((s) => new Set([...s, bron.id]))
    setZichtbaar(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Maatherkenning" data-testid="maat-herkenning-popup">
      <div className="w-full max-w-md rounded-3xl bg-paper p-5 shadow-2xl ring-1 ring-sand-300 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold-100 text-gold-700 ring-1 ring-inset ring-gold-200">
            <Ruler className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[1.05rem] leading-snug font-semibold text-ink">
              Deze maten lijken op {bronNaam}. Wil je dat ik ze overneem?
            </p>
            <p className="mt-1 text-[0.85rem] leading-snug text-ink-muted">
              Werkzaamheden, artikelen en marge van “{bron.naam}” gaan dan mee. Je eigen naam en klant blijven staan.
            </p>
          </div>
          <button type="button" onClick={nee} aria-label="Sluiten" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-sand-100">
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <ul className="mt-4 divide-y divide-sand-200 rounded-2xl bg-sand-50 px-4 ring-1 ring-sand-200">
          {match.regels.map((r) => (
            <li key={r.label} className="flex items-center justify-between gap-3 py-2 text-[0.88rem]">
              <span className="text-ink-soft">{r.label}</span>
              <span className="tabnum flex items-center gap-2">
                <span className="text-ink-muted">
                  {getal(r.nu)} m · eerder {getal(r.eerder)} m
                </span>
                {r.gelijk ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#4c6547]">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} /> zelfde
                  </span>
                ) : (
                  <span className="font-semibold text-gold-700">wijkt af</span>
                )}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 grid gap-2.5">
          <Button size="lg" className="w-full" onClick={neemOver}>
            Ja, neem over
          </Button>
          <Button size="lg" variant="secondary" className="w-full" onClick={nee}>
            Nee, zelf invoeren
          </Button>
        </div>
      </div>
    </div>
  )
}
