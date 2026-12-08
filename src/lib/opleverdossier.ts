/**
 * Opleverdossier-light: alles over één afgeronde klus op één afdrukbare pagina (PDF via Afdrukken):
 * projectgegevens, offerte en akkoord, meerwerk, opleverrapport met restpunten en foto's, handtekeningen en facturen.
 * Pure samenstelling uit bestaande projectgegevens; de app verstuurt niets.
 */
import { metTeken, bonNummer } from './meerwerk'
import { effectieveStatus, factuurBtw, STATUS_LABEL, type Factuur } from './factuur'
import { getekend, openRestpunten, restpunten, type OpleverPunt } from './oplevering'
import type { Project } from './types'

export interface DossierAkkoord {
  naam: string
  /** ISO-datum of -tijd */
  datum: string
  /** 'digitaal' = getekend via de link, 'handmatig' = door de aannemer vastgelegd */
  soort: 'digitaal' | 'handmatig'
  handtekening?: string
}

export interface DossierMeerwerk {
  bon: string
  datum: string
  soort: 'meer' | 'minder'
  omschrijving: string
  /** bedrag incl. btw met teken */
  bedrag: number
  getekend: boolean
}

export interface DossierFactuur {
  nummer: string
  datum: string
  bedrag: number
  status: string
  credit: boolean
}

export interface Dossier {
  akkoord?: DossierAkkoord
  meerwerk: DossierMeerwerk[]
  meerwerkTotaal: number
  /** restpunten (open en afgerond) */
  restpunten: OpleverPunt[]
  openRestpunten: number
  opgeleverd: boolean
  /** foto's van het project die niet al bij een restpunt staan */
  galerij: { id: string; naam: string }[]
  facturen: DossierFactuur[]
  gefactureerd: number
  /** ontbrekende onderdelen, voor een eerlijke melding bovenaan */
  hiaten: string[]
}

export function maakDossier(p: Project, facturen: Factuur[], vandaagIso: string): Dossier {
  const o = p.oplevering
  const t = p.offerte?.teken?.getekend
  const akkoord: DossierAkkoord | undefined = t
    ? { naam: t.naam, datum: t.op, soort: 'digitaal', handtekening: t.handtekening }
    : p.offerte?.akkoord
      ? { naam: p.offerte.akkoord.naam, datum: p.offerte.akkoord.datum, soort: 'handmatig' }
      : undefined
  const meerwerk: DossierMeerwerk[] = (p.meerwerk ?? [])
    .filter((m) => m.omschrijving.trim())
    .map((m) => ({ bon: bonNummer(p.offerte?.nummer, m.nr), datum: m.datum, soort: m.soort, omschrijving: m.omschrijving.trim(), bedrag: metTeken(m, p), getekend: !!m.teken?.getekend }))
  const rest = o ? restpunten(o) : []
  const bijRestpunt = new Set(rest.map((x) => x.fotoId).filter(Boolean))
  const eigen = facturen
    .filter((f) => f.projectId === p.id && f.status !== 'concept')
    .sort((a, b) => a.datum.localeCompare(b.datum) || a.nummer.localeCompare(b.nummer))
    .map((f) => ({ nummer: f.nummer, datum: f.datum, bedrag: factuurBtw(f).totaalIncl, status: STATUS_LABEL[effectieveStatus(f, vandaagIso)], credit: !!f.creditVan }))
  const hiaten: string[] = []
  if (!o) hiaten.push('Er is nog geen opleverrapport gemaakt.')
  else if (!getekend(o)) hiaten.push('Het opleverrapport is nog niet door beide partijen getekend.')
  if (!akkoord) hiaten.push('Er is geen akkoord op de offerte vastgelegd.')
  return {
    akkoord,
    meerwerk,
    meerwerkTotaal: Math.round(meerwerk.reduce((s, m) => s + m.bedrag, 0) * 100) / 100,
    restpunten: rest,
    openRestpunten: o ? openRestpunten(o).length : 0,
    opgeleverd: getekend(o),
    galerij: p.fotos.filter((f) => !bijRestpunt.has(f.id)).map((f) => ({ id: f.id, naam: f.naam })),
    facturen: eigen,
    gefactureerd: Math.round(eigen.reduce((s, f) => s + f.bedrag, 0) * 100) / 100,
    hiaten,
  }
}

/** Bestandsnaam-hint voor de PDF (de browser gebruikt de paginatitel). */
export const dossierTitel = (p: Pick<Project, 'naam' | 'klant'>): string => `Opleverdossier ${[p.naam, p.klant].filter(Boolean).join(' - ')}`.replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100)
