import { useId, useMemo, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { Plattegrond } from '../Plattegrond'
import { maakIndeling, planGeometrie, type PlanScope, type Posities } from '../../lib/plattegrondIndeling'
import type { Afmetingen } from '../../lib/types'

/** Voorbeeldbadkamer voor de vergelijking (vaste maten, geen klantgegevens). */
const MATEN: Afmetingen = {
  lengte: 2.6, breedte: 2.2, hoogte: 2.6, tegelhoogte: 2.1,
  openingen: [{ id: 'd', type: 'deur', breedte: 0.83, hoogte: 2.11, vanafVloer: 0 }, { id: 'r', type: 'raam', breedte: 0.8, hoogte: 0.6, vanafVloer: 1.5 }],
  douche: { breedte: 0.9, diepte: 1.2 }, egaliseerDikte: 0, spatwand: { lengte: 0, hoogte: 0 },
}
const SCOPE: PlanScope = { inloopdouche: true, toilet: true, wastafelmeubel: true, radiator: true, voorzetwand: true, wandtegels: true, nis: true }
const POS: Posities = { 'o:d': { w: 'onder', p: 0.25, s: 'begin' }, 'o:r': { w: 'boven', p: 0.55 }, toilet: { w: 'links', p: 1.6 }, wastafel: { w: 'onder', p: 1.75 } }
const HAND = '"Segoe Print", "Bradley Hand", "Comic Sans MS", "Chalkboard SE", cursive'
const POTLOOD = '#4A5560'

/** Een 'kladje' zoals op de bouwplaats: zelfde maten en ligging als de plattegrond, zodat de slider precies overlapt. */
function Kladje({ vbW, vbH, x0, y0, S }: { vbW: number; vbH: number; x0: number; y0: number; S: number }) {
  const L = MATEN.lengte * S
  const B = MATEN.breedte * S
  const wiebel = (x1: number, y1: number, x2: number, y2: number, k = 1.6) => {
    const mx = (x1 + x2) / 2 + (y2 - y1 === 0 ? 0 : k)
    const my = (y1 + y2) / 2 + (x2 - x1 === 0 ? 0 : -k)
    return `M${x1 - 3} ${y1 + 1}Q${mx} ${my} ${x2 + 2} ${y2 - 1}`
  }
  const lijnen: string[] = []
  for (let x = 0; x < vbW; x += 10) lijnen.push(`M${x} 0V${vbH}`)
  for (let y = 0; y < vbH; y += 10) lijnen.push(`M0 ${y}H${vbW}`)
  return (
    <svg viewBox={`0 0 ${vbW} ${vbH}`} className="block h-full w-full" aria-hidden="true">
      <rect width={vbW} height={vbH} fill="#FDFBF4" />
      <path d={lijnen.join('')} stroke="#BFD6E6" strokeWidth={0.5} />
      <g stroke={POTLOOD} strokeWidth={1.6} fill="none" strokeLinecap="round">
        <path d={wiebel(x0, y0, x0 + L, y0)} />
        <path d={wiebel(x0 + L, y0, x0 + L, y0 + B, -2)} />
        <path d={wiebel(x0 + L, y0 + B, x0, y0 + B)} />
        <path d={wiebel(x0, y0 + B, x0, y0, 2.4)} />
        {/* deur: krabbel, draait naar buiten */}
        <path d={`M${x0 + 0.3 * S} ${y0 + B}L${x0 + 0.3 * S} ${y0 + B + 0.8 * S}`} strokeWidth={1.6} />
        <path d={`M${x0 + 0.3 * S} ${y0 + B + 0.8 * S}A${0.8 * S} ${0.8 * S} 0 0 0 ${x0 + 1.1 * S} ${y0 + B}`} strokeDasharray="4 3" strokeWidth={1.1} />
        {/* douche */}
        <path d={`M${x0 + L - 0.95 * S} ${y0 + 2}L${x0 + L - 0.9 * S} ${y0 + 1.2 * S}L${x0 + L - 2} ${y0 + 1.22 * S}`} strokeWidth={1.2} />
        <path d={`M${x0 + L - 0.7 * S} ${y0 + 0.4 * S}l${0.5 * S} ${0.5 * S}M${x0 + L - 0.2 * S} ${y0 + 0.4 * S}l${-0.5 * S} ${0.5 * S}`} strokeWidth={0.9} />
        {/* wc */}
        <ellipse cx={x0 + 0.33 * S} cy={y0 + 1.6 * S} rx={0.28 * S} ry={0.18 * S} strokeWidth={1.2} />
      </g>
      <g fontFamily={HAND} fill={POTLOOD}>
        <text x={x0 + L / 2} y={y0 - 12} textAnchor="middle" fontSize={17} transform={`rotate(-2 ${x0 + L / 2} ${y0 - 12})`}>260</text>
        <text x={x0 - 14} y={y0 + B / 2} textAnchor="middle" fontSize={17} transform={`rotate(-92 ${x0 - 14} ${y0 + B / 2})`}>220</text>
        <text x={x0 + L - 0.45 * S} y={y0 + 1.45 * S} textAnchor="middle" fontSize={11}>douche 90×120</text>
        <text x={x0 + 0.75 * S} y={y0 + 1.25 * S} fontSize={12}>wc?</text>
        <text x={x0 + 1.5 * S} y={y0 + B - 10} fontSize={11}>meubel 80</text>
        <text x={x0 + 0.55 * S} y={y0 + 16} fontSize={11}>raam</text>
        <text x={x0 + L * 0.35} y={y0 + B * 0.52} fontSize={10} transform={`rotate(-4 ${x0 + L * 0.35} ${y0 + B * 0.52})`}>tegels t/m 210 ??</text>
      </g>
    </svg>
  )
}

/** Voor/na-slider: kladje op locatie tegenover dezelfde badkamer als Maatklaar-plattegrond. */
export function VoorNaSlider() {
  const [v, setV] = useState(50)
  const id = useId()
  const basis = useMemo(() => planGeometrie(maakIndeling({ afmetingen: MATEN, scope: SCOPE, type: 'badkamer', posities: POS })), [])
  const g = { ...basis, vbH: basis.vbH + 0.95 * basis.S }
  return (
    <figure className="m-0">
      <div className="mb-2 flex items-center justify-between text-[0.72rem] font-semibold" aria-hidden="true">
        <span className="rounded-full bg-white px-2.5 py-0.5 text-ink-soft ring-1 ring-sand-300">Kladje</span>
        <span className="rounded-full bg-gold-400 px-2.5 py-0.5 text-ink">Maatklaar</span>
      </div>
      <div className="relative overflow-hidden rounded-2xl bg-[#FAF7F1] ring-1 ring-sand-300" style={{ aspectRatio: `${g.vbW} / ${g.vbH}` }} data-testid="voor-na">
        <Plattegrond type="badkamer" afmetingen={MATEN} scope={SCOPE} posities={POS} bg="#FAF7F1" deurNaarBuiten className="absolute inset-0 block h-full w-full" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}>
          <Kladje vbW={g.vbW} vbH={g.vbH} x0={g.x0} y0={g.y0} S={g.S} />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-ink" style={{ left: `${v}%` }}>
          <span className="absolute top-1/2 left-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold-400 text-ink shadow-lg ring-2 ring-white">
            <MoveHorizontal className="h-5 w-5" />
          </span>
        </div>
        <label htmlFor={id} className="sr-only">Schuif tussen kladje en plattegrond</label>
        <input id={id} type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" style={{ touchAction: 'pan-y' }} />
      </div>
      <figcaption className="mt-2 text-[0.74rem] text-ink-muted">Illustratie: dezelfde badkamer van 2,6 × 2,2 m, links als kladje, rechts zoals de app hem tekent.</figcaption>
    </figure>
  )
}
