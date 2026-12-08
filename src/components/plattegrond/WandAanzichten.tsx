import { useId } from 'react'
import { getal } from '../../lib/format'
import { WANDEN, maakIndeling, type Indeling, type PlanScope, type Posities, type Wand } from '../../lib/plattegrondIndeling'
import { WAND_NAAM, wandStukken, type Stuk } from '../../lib/wandAanzicht'
import type { Afmetingen, ProjectType, TileSpec } from '../../lib/types'

const INK = '#12263A'
const LIJN = '#3E566E'
const GEEL = '#FFC41F'
const GEEL_DIEP = '#8A5B00'
const VOEG = '#DCCFB4'
const FONT = 'Inter Variable, Inter, system-ui, sans-serif'
const LETTER: Record<Wand, string> = { boven: 'A', rechts: 'B', onder: 'C', links: 'D' }

interface Props {
  afmetingen: Afmetingen
  scope: PlanScope
  type: ProjectType
  posities?: Posities
  wandtegel?: TileSpec
  className?: string
}

function TegelRaster({ x, y, w, h, tw, tt }: { x: number; y: number; w: number; h: number; tw: number; tt: number }) {
  if (tw < 2 || tt < 2) return null
  const d: string[] = []
  for (let yy = y + h - tt, n = 0; yy > y + 0.5 && n < 80; yy -= tt, n++) d.push(`M${x.toFixed(1)} ${yy.toFixed(1)}H${(x + w).toFixed(1)}`)
  for (let xx = x + tw, n = 0; xx < x + w - 0.5 && n < 120; xx += tw, n++) d.push(`M${xx.toFixed(1)} ${y.toFixed(1)}V${(y + h).toFixed(1)}`)
  return <path d={d.join('')} stroke={VOEG} strokeWidth={0.7} fill="none" />
}

function Aanzicht({ ind, w, a, s, type, SE, wandtegel, maxVb, ids }: {
  ind: Indeling; w: Wand; a: Afmetingen; s: PlanScope; type: ProjectType; SE: number; wandtegel?: TileSpec; maxVb: number; ids: { arc: string; tegel: string }
}) {
  const { len, stukken, tegelhoogte } = wandStukken(ind, w, a, s, type)
  const H = Math.max(0.5, a.hoogte || 2.6)
  const ml = 34, mr = 12, mt = 30, mb = 30
  const W = len * SE
  const Hh = H * SE
  const vbW = ml + W + mr
  const vbH = mt + Hh + mb
  const X = (e: number) => ml + e * SE
  const Y = (h: number) => mt + (H - h) * SE
  const tl = wandtegel ? Math.max(wandtegel.lengte, wandtegel.breedte) / 100 : 0.6
  const tb = wandtegel ? Math.min(wandtegel.lengte, wandtegel.breedte) / 100 : 0.3
  const r = (st: Stuk) => ({ x: X(st.e0), y: Y(st.h1), width: (st.e1 - st.e0) * SE, height: (st.h1 - st.h0) * SE })
  const label = (st: Stuk, y?: number, kleur = LIJN) => st.label && (st.e1 - st.e0) * SE > 26 && (
    <text x={(X(st.e0) + X(st.e1)) / 2} y={y ?? Y((st.h0 + st.h1) / 2) + 3} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={kleur} stroke="#FFFFFF" strokeWidth={3} paintOrder="stroke">{st.label}</text>
  )
  // sleutelplan: welke wand dit is
  const kp = { x: ml, y: 6, w: 26, h: 17 }
  const kpLijn = w === 'boven' ? [kp.x, kp.y, kp.x + kp.w, kp.y] : w === 'onder' ? [kp.x, kp.y + kp.h, kp.x + kp.w, kp.y + kp.h] : w === 'links' ? [kp.x, kp.y, kp.x, kp.y + kp.h] : [kp.x + kp.w, kp.y, kp.x + kp.w, kp.y + kp.h]
  const volgorde = ['verspring', 'nis', 'douche', 'douchenis', 'spatwand', 'kasten', 'koelkast', 'vaatwasser', 'spoelbak', 'kookplaat', 'voorzetwand', 'bad', 'radiator', 'wastafel', 'fontein', 'toilet', 'raam', 'deur']
  // tegelhoogte-label aan de kant zonder verspringing/nis-label
  const pilLinks = stukken.some((st) => (st.soort === 'verspring' || st.soort === 'nis' || st.soort === 'douche') && st.e0 + st.e1 > len) && !stukken.some((st) => (st.soort === 'verspring' || st.soort === 'nis' || st.soort === 'douche') && st.e0 + st.e1 <= len)
  const gesorteerd = [...stukken].sort((p, q) => volgorde.indexOf(p.soort) - volgorde.indexOf(q.soort))
  return (
    <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: `${(vbW / maxVb) * 100}%` }} className="h-auto max-w-full" xmlns="http://www.w3.org/2000/svg" role="img"
      aria-label={`Wandaanzicht ${LETTER[w]} (${WAND_NAAM[w]}), ${getal(len)} bij ${getal(H)} meter`} fontFamily={FONT}>
      <text x={ml + 34} y={14} fontSize={11} fontWeight={800} fill={INK}>Wand {LETTER[w]} <tspan fontWeight={600} fill={LIJN}>· {WAND_NAAM[w]}</tspan></text>
      <text x={ml + 34} y={25} fontSize={8} fill="#5B6E80">gezien vanuit de ruimte</text>
      <rect x={kp.x} y={kp.y} width={kp.w} height={kp.h} fill="#FFFFFF" stroke={INK} strokeOpacity={0.35} strokeWidth={1} />
      <line x1={kpLijn[0]} y1={kpLijn[1]} x2={kpLijn[2]} y2={kpLijn[3]} stroke={GEEL} strokeWidth={3.2} strokeLinecap="round" />
      {/* wand */}
      <rect x={X(0)} y={Y(H)} width={W} height={Hh} fill="#FBF8F2" />
      {tegelhoogte > 0 && (
        <g>
          <rect x={X(0)} y={Y(tegelhoogte)} width={W} height={tegelhoogte * SE} fill="#FFFFFF" />
          <TegelRaster x={X(0)} y={Y(tegelhoogte)} w={W} h={tegelhoogte * SE} tw={tl * SE} tt={tb * SE} />
        </g>
      )}
      {gesorteerd.map((st, i) => {
        const b = r(st)
        switch (st.soort) {
          case 'verspring':
          case 'nis':
            return (
              <g key={i}>
                <rect {...b} fill={`url(#${ids.arc})`} />
                {st.label && <text transform={`translate(${b.x + b.width / 2 + 3} ${b.y + b.height / 2}) rotate(-90)`} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={GEEL_DIEP} stroke="#FFFFFF" strokeWidth={3} paintOrder="stroke">{st.label}</text>}
              </g>
            )
          case 'douche':
            return <g key={i}><rect {...b} fill="#E8F1F7" fillOpacity={0.75} stroke={LIJN} strokeWidth={0.8} strokeDasharray="3 2.5" />{label(st, b.y + 11)}</g>
          case 'douchenis':
            return <g key={i}><rect {...b} fill="#FFFFFF" stroke={INK} strokeWidth={1} /><rect x={b.x + 2} y={b.y + 2} width={Math.max(0, b.width - 4)} height={Math.max(0, b.height - 4)} fill="#E3EEF6" /><text x={b.x + b.width / 2} y={b.y + b.height / 2 + 3} textAnchor="middle" fontSize={8} fontWeight={700} fill={LIJN}>nis</text></g>
          case 'spatwand':
            return <g key={i}><rect {...b} fill="#FFF3CF" /><TegelRaster x={b.x} y={b.y} w={b.width} h={b.height} tw={tl * SE} tt={tb * SE} /><rect {...b} fill="none" stroke={GEEL_DIEP} strokeWidth={0.9} />{label(st, b.y + b.height / 2 + 3, GEEL_DIEP)}</g>
          case 'kasten': {
            const n = Math.max(1, Math.round((st.e1 - st.e0) / 0.6))
            const stap = b.width / n
            return (
              <g key={i}>
                <rect x={b.x} y={b.y + 0.05 * SE} width={b.width} height={b.height - 0.05 * SE} fill="#EEF1F4" stroke={LIJN} strokeWidth={0.9} />
                <path d={Array.from({ length: n - 1 }, (_, j) => `M${(b.x + stap * (j + 1)).toFixed(1)} ${(b.y + 0.05 * SE).toFixed(1)}V${(b.y + b.height - 0.1 * SE).toFixed(1)}`).join('')} stroke={LIJN} strokeWidth={0.7} />
                <rect x={b.x} y={b.y + b.height - 0.1 * SE} width={b.width} height={0.1 * SE} fill={LIJN} fillOpacity={0.35} />
                <rect x={b.x - 1} y={b.y - 1.5} width={b.width + 2} height={0.05 * SE + 1.5} fill={INK} />
              </g>
            )
          }
          case 'koelkast':
            return <g key={i}><rect {...b} fill="#FFFFFF" stroke={INK} strokeWidth={1.1} /><line x1={b.x} y1={b.y + b.height * 0.42} x2={b.x + b.width} y2={b.y + b.height * 0.42} stroke={INK} strokeWidth={0.8} />{label(st, b.y + b.height * 0.7, INK)}</g>
          case 'vaatwasser':
            return <g key={i}><rect {...b} fill="#FFFFFF" stroke={LIJN} strokeWidth={0.8} strokeDasharray="2.5 2" />{label(st)}</g>
          case 'spoelbak':
          case 'kookplaat':
            return <rect key={i} {...b} fill={st.soort === 'spoelbak' ? '#B8C4CF' : INK} />
          case 'voorzetwand':
            return <g key={i}><rect {...b} fill={`url(#${ids.arc})`} stroke={LIJN} strokeWidth={0.8} /><rect x={(b.x + b.x + b.width) / 2 - 0.12 * SE} y={Y(1.15)} width={0.24 * SE} height={0.15 * SE} rx={1.5} fill="#FFFFFF" stroke={INK} strokeWidth={0.8} /></g>
          case 'toilet': {
            const mid = b.x + b.width / 2
            const bw = Math.min(b.width, 0.36 * SE)
            return <g key={i}><rect x={mid - bw / 2} y={b.y} width={bw} height={b.height} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={1.1} /><rect x={mid - bw / 2 - 1} y={b.y - 2.5} width={bw + 2} height={2.5} rx={1} fill={INK} /></g>
          }
          case 'wastafel':
            return (
              <g key={i}>
                <rect x={b.x} y={b.y + 0.04 * SE} width={b.width} height={b.height - 0.04 * SE} fill="#F4EFE6" stroke={LIJN} strokeWidth={0.9} />
                <rect x={b.x - 1} y={b.y} width={b.width + 2} height={0.04 * SE} fill="#FFFFFF" stroke={INK} strokeWidth={0.9} />
                <rect x={b.x + b.width * 0.1} y={Y(1.85)} width={b.width * 0.8} height={0.7 * SE} rx={2} fill="#EEF4F8" stroke={LIJN} strokeWidth={0.8} />
                {label(st, b.y + b.height / 2 + 5)}
              </g>
            )
          case 'fontein':
            return <g key={i}><rect {...b} rx={2} fill="#FFFFFF" stroke={INK} strokeWidth={1} /></g>
          case 'bad':
            return <g key={i}><rect {...b} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={1.1} /><line x1={b.x + 3} y1={b.y + 3} x2={b.x + b.width - 3} y2={b.y + 3} stroke={INK} strokeWidth={0.8} />{label(st)}</g>
          case 'radiator': {
            const n = Math.max(3, Math.round(b.height / 7))
            return <g key={i}><rect {...b} rx={1.5} fill="#FFFFFF" stroke={INK} strokeWidth={1} /><path d={Array.from({ length: n }, (_, j) => `M${(b.x + 2).toFixed(1)} ${(b.y + (b.height / (n + 1)) * (j + 1)).toFixed(1)}H${(b.x + b.width - 2).toFixed(1)}`).join('')} stroke={LIJN} strokeWidth={0.7} /></g>
          }
          case 'raam':
            return <g key={i}><rect {...b} fill="#E3EEF6" stroke={INK} strokeWidth={1.2} /><path d={`M${b.x + b.width / 2} ${b.y}V${b.y + b.height}`} stroke={INK} strokeWidth={0.8} /><path d={`M${b.x + 3} ${b.y + b.height - 3}L${b.x + b.width / 2 - 3} ${b.y + 3}`} stroke="#FFFFFF" strokeWidth={1.2} /></g>
          case 'deur':
            return <g key={i}><rect {...b} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} /><rect x={b.x + 2.5} y={b.y + 2.5} width={Math.max(0, b.width - 5)} height={Math.max(0, b.height - 2.5)} fill="none" stroke={LIJN} strokeWidth={0.6} /><circle cx={b.x + b.width - 6} cy={Y(1.05)} r={1.6} fill={INK} /></g>
          default:
            return null
        }
      })}
      {/* tegelhoogte */}
      {tegelhoogte > 0 && tegelhoogte < H - 0.01 && (
        <g>
          <line x1={X(0)} y1={Y(tegelhoogte)} x2={X(len)} y2={Y(tegelhoogte)} stroke="#C98A00" strokeWidth={1.4} />
          <g transform={`translate(${pilLinks ? X(0) + 68 : X(len) - 4} ${Y(tegelhoogte) - 8})`}>
            <rect x={-64} y={-7.5} width={64} height={15} rx={7.5} fill={GEEL} stroke={INK} strokeWidth={0.8} />
            <text x={-32} y={3.4} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={INK}>tegels {getal(tegelhoogte)} m</text>
          </g>
        </g>
      )}
      {/* omtrek wand */}
      <rect x={X(0)} y={Y(H)} width={W} height={Hh} fill="none" stroke={INK} strokeWidth={1.6} />
      <line x1={X(0) - 6} y1={Y(0)} x2={X(len) + 6} y2={Y(0)} stroke={INK} strokeWidth={2.6} />
      {/* maten */}
      <g stroke={INK} strokeOpacity={0.45} strokeWidth={0.8}>
        <line x1={X(0)} y1={Y(0) + 8} x2={X(len)} y2={Y(0) + 8} />
        <line x1={X(0)} y1={Y(0) + 4} x2={X(0)} y2={Y(0) + 12} />
        <line x1={X(len)} y1={Y(0) + 4} x2={X(len)} y2={Y(0) + 12} />
        <line x1={ml - 14} y1={Y(H)} x2={ml - 14} y2={Y(0)} />
        <line x1={ml - 18} y1={Y(H)} x2={ml - 10} y2={Y(H)} />
        <line x1={ml - 18} y1={Y(0)} x2={ml - 10} y2={Y(0)} />
      </g>
      <g transform={`translate(${X(len / 2)} ${Y(0) + 20})`}>
        <rect x={-21} y={-8} width={42} height={16} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={0.9} />
        <text y={3.6} textAnchor="middle" fontSize={9.5} fontWeight={700} fill={INK}>{getal(len)} m</text>
      </g>
      <g transform={`translate(${ml - 14} ${Y(H / 2)}) rotate(-90)`}>
        <rect x={-21} y={-8} width={42} height={16} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={0.9} />
        <text y={3.6} textAnchor="middle" fontSize={9.5} fontWeight={700} fill={INK}>{getal(H)} m</text>
      </g>
    </svg>
  )
}

/** Vier wandaanzichten (A boven, B rechts, C onder, D links) op dezelfde schaal: tegelhoogte, spatwand, deuren, ramen en sanitair. */
export function WandAanzichten({ afmetingen, scope, type, posities, wandtegel, className = '' }: Props) {
  const id = useId().replace(/:/g, '')
  const ind = maakIndeling({ afmetingen, scope, type, posities })
  const H = Math.max(0.5, afmetingen.hoogte || 2.6)
  const maxLen = Math.max(ind.L, ind.B)
  const SE = Math.min(230 / maxLen, 120 / H)
  const maxVb = 34 + maxLen * SE + 12
  const ids = { arc: `wa-arc-${id}`, tegel: `wa-t-${id}` }
  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${className}`}>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <pattern id={ids.arc} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="#F3EEE4" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="#8A5B00" strokeOpacity="0.35" strokeWidth="1.2" />
          </pattern>
        </defs>
      </svg>
      {WANDEN.map((w) => (
        <figure key={w} className="m-0 min-w-0">
          <Aanzicht ind={ind} w={w} a={afmetingen} s={scope} type={type} SE={SE} wandtegel={wandtegel} maxVb={maxVb} ids={ids} />
        </figure>
      ))}
    </div>
  )
}

