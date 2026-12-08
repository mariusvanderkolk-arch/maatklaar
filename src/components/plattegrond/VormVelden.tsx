import type { ReactNode } from 'react'
import { NumberField } from '../ui'
import { getal } from '../../lib/format'
import { VORM_TYPES, leesVorm } from '../../lib/plattegrondIndeling'
import { projectStore } from '../../lib/store'
import type { Project, RuimteVorm } from '../../lib/types'

function Keuze({ actief, children, onClick }: { actief: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={actief} onClick={onClick}
      className={`h-11 rounded-full px-3.5 text-[0.8rem] font-medium ring-1 ring-inset transition sm:h-8 sm:px-3 ${actief ? 'bg-ink text-sand-50 ring-ink' : 'bg-white/70 text-ink-soft ring-sand-300 hover:ring-gold-400'}`}>
      {children}
    </button>
  )
}

/** Klein icoon van de vorm (rechthoek, L, nis). */
function VormIcoon({ soort }: { soort: 'recht' | 'L' | 'nis' }) {
  const d = soort === 'recht' ? 'M2 3H18V13H2Z' : soort === 'L' ? 'M2 3H12V7H18V13H2Z' : 'M2 5H8V2H12V5H18V13H2Z'
  return <svg viewBox="0 0 20 16" className="mr-1 inline h-3.5 w-4 align-[-2px]" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
}

const HOEKEN: [NonNullable<RuimteVorm['hoek']>, string][] = [['rb', 'Rechtsboven'], ['ro', 'Rechtsonder'], ['lb', 'Linksboven'], ['lo', 'Linksonder']]
const WANDEN: [NonNullable<RuimteVorm['wand']>, string][] = [['boven', 'Boven'], ['rechts', 'Rechts'], ['onder', 'Onder'], ['links', 'Links']]
const r1 = (n: number) => Math.round(n * 10) / 10

/** Vorm van de ruimte: rechthoek, L-vorm of met nis. Oppervlak en omtrek rekenen mee. */
export function VormVelden({ p }: { p: Project }) {
  if (!VORM_TYPES.includes(p.type)) return null
  const a = p.afmetingen
  const v = a.vorm
  const L = a.lengte
  const B = a.breedte
  const zet = (vorm: RuimteVorm | undefined) =>
    projectStore.werkBij(p.id, (x) => {
      const { vorm: _oud, ...rest } = x.afmetingen
      return { ...x, afmetingen: vorm ? { ...rest, vorm } : rest }
    })
  const pas = (patch: Partial<RuimteVorm>) => v && zet({ ...v, ...patch })
  const geldig = !v || !!leesVorm(v, Math.max(0.5, L), Math.max(0.5, B))
  return (
    <div className="border-t border-sand-200 px-5 py-4 sm:px-6" data-testid="vorm-velden">
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-1 text-sm font-semibold text-ink">Vorm</p>
        <Keuze actief={!v} onClick={() => zet(undefined)}><VormIcoon soort="recht" />Rechthoek</Keuze>
        <Keuze actief={v?.soort === 'L'} onClick={() => zet({ soort: 'L', hoek: 'rb', a: r1(Math.max(0.3, L * 0.4)), b: r1(Math.max(0.3, B * 0.4)) })}><VormIcoon soort="L" />L-vorm</Keuze>
        <Keuze actief={v?.soort === 'nis'} onClick={() => zet({ soort: 'nis', wand: 'boven', a: r1(Math.min(1, Math.max(0.3, L - 0.2))), b: 0.6 })}><VormIcoon soort="nis" />Met nis</Keuze>
      </div>
      {v?.soort === 'L' && (
        <div className="mt-3 grid gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Hoek die ontbreekt">
            {HOEKEN.map(([k, t]) => <Keuze key={k} actief={(v.hoek ?? 'rb') === k} onClick={() => pas({ hoek: k })}>{t}</Keuze>)}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <NumberField compact label="Uitsparing langs lengte" unit="m" value={v.a} onChange={(n) => pas({ a: n })} />
            <NumberField compact label="Uitsparing langs breedte" unit="m" value={v.b} onChange={(n) => pas({ b: n })} />
          </div>
        </div>
      )}
      {v?.soort === 'nis' && (
        <div className="mt-3 grid gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Wand met de nis">
            {WANDEN.map(([k, t]) => <Keuze key={k} actief={(v.wand ?? 'boven') === k} onClick={() => pas({ wand: k })}>{t}</Keuze>)}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <NumberField compact label="Breedte nis" unit="m" value={v.a} onChange={(n) => pas({ a: n })} />
            <NumberField compact label="Diepte nis" unit="m" value={v.b} onChange={(n) => pas({ b: n })} />
            <NumberField compact label="Vanaf hoek" tip="Afstand van de linker- of bovenhoek tot de nis. Leeg of 0 = in het midden." unit="m" value={v.pos ?? 0} onChange={(n) => pas({ pos: n > 0 ? n : undefined })} />
          </div>
        </div>
      )}
      {v && (
        <p className={`mt-2.5 text-[0.8rem] ${geldig ? 'text-ink-muted' : 'font-medium text-rust'}`}>
          {geldig
            ? v.soort === 'L'
              ? `Lengte en breedte zijn de buitenmaten; er gaat ${getal(v.a * v.b)} m² vloer af. Omtrek blijft gelijk.`
              : `De nis komt bij de vloer (${getal(v.a * v.b)} m²) en de omtrek (${getal(2 * v.b)} m).`
            : 'Deze maten passen niet in de ruimte: maak de uitsparing kleiner dan lengte en breedte.'}
        </p>
      )}
    </div>
  )
}
