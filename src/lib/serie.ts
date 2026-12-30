/**
 * Serie-werk met maatherkenning: 20 badkamers met dezelfde maten in één appartementencomplex
 * hoeft de vakman maar één keer in te meten en te offereren.
 *
 * - Maatherkenning: lijken de ingevoerde maten sterk op een eerder project van hetzelfde type,
 *   dan stelt Maatklaar via een popup voor het sjabloon over te nemen. Nooit stilzwijgend.
 * - Serie starten: het bronproject wordt het sjabloon, de andere woningen zijn kopieën
 *   (maten, werkzaamheden, artikelen, eigen prijzen via de prijslijst en marge gaan mee;
 *   klantgegevens, foto's en offertes niet). Elke woning blijft een gewoon project met
 *   een eigen offerte die via WhatsApp getekend kan worden wanneer het de klant uitkomt.
 * - Afwijking per woning gaat als meer-/minderwerkbon op dat project, zodat het prijsverschil
 *   ook echt op de stukken van die woning staat.
 *
 * Alles in het bestaande datamodel (projecten in lokale opslag/cloud-sync); geen schemawijziging.
 */
import { standaardAfmetingen, uid } from './defaults'
import { metTeken, type MeerwerkItem } from './meerwerk'
import { kopieerProject } from './projectKopie'
import type { Afmetingen, Project, SerieInfo, SerieStatus } from './types'

export const SERIE_STATUS_LABEL: Record<SerieStatus, string> = {
  'te-meten': 'Te meten',
  'offerte-klaar': 'Offerte klaar',
  getekend: 'Getekend',
  'in-uitvoering': 'In uitvoering',
  klaar: 'Klaar',
}

// ——— Maatherkenning ————————————————————————————————————————————————

export interface MaatRegel {
  label: string
  /** maat in het huidige project (m) */
  nu: number
  /** maat in het eerdere project (m) */
  eerder: number
  gelijk: boolean
}

export interface MaatMatch {
  project: Project
  regels: MaatRegel[]
  /** aantal hoofdmaten dat (bijna) gelijk is */
  gelijkeMaten: number
}

const cm = (m: number) => Math.round(m * 100)

/** Hoofdmaten die de herkenning vergelijkt, per ruimtetype relevant gemaakt. */
export function maatRegels(nu: Afmetingen, eerder: Afmetingen, type: Project['type']): MaatRegel[] {
  const regel = (label: string, a: number, b: number, tolerantieCm: number): MaatRegel => ({
    label,
    nu: a,
    eerder: b,
    gelijk: Math.abs(cm(a) - cm(b)) <= tolerantieCm,
  })
  const regels = [
    regel('Lengte', nu.lengte, eerder.lengte, 2),
    regel('Breedte', nu.breedte, eerder.breedte, 2),
    regel('Hoogte', nu.hoogte, eerder.hoogte, 5),
  ]
  if (type === 'badkamer' || type === 'toilet') regels.push(regel('Tegelhoogte', nu.tegelhoogte, eerder.tegelhoogte, 5))
  if (type === 'badkamer') {
    regels.push(regel('Douchebreedte', nu.douche.breedte, eerder.douche.breedte, 5))
    regels.push(regel('Douchediepte', nu.douche.diepte, eerder.douche.diepte, 5))
  }
  return regels
}

/**
 * Sterke overeenkomst: lengte én breedte op 2 cm gelijk en de hoogte op 5 cm.
 * Bewust streng, zodat twee willekeurige verschillende badkamers geen popup krijgen.
 */
export function matenLijkenOpElkaar(nu: Afmetingen, eerder: Afmetingen, type: Project['type']): boolean {
  const regels = maatRegels(nu, eerder, type)
  return regels[0].gelijk && regels[1].gelijk && regels[2].gelijk
}

/** Zijn dit nog de beginmaten van een nieuw project? Dan is er niks ingemeten om te herkennen. */
export function zijnBeginMaten(p: Pick<Project, 'type' | 'afmetingen'>): boolean {
  const s = standaardAfmetingen(p.type)
  return cm(p.afmetingen.lengte) === cm(s.lengte) && cm(p.afmetingen.breedte) === cm(s.breedte) && cm(p.afmetingen.hoogte) === cm(s.hoogte)
}

/**
 * Beste eerdere project waarvan de maten sterk lijken op dit project.
 * Alleen echte projecten van hetzelfde type, niet het project zelf, niet een woning
 * uit dezelfde serie (die heeft het sjabloon al) en niet een project dat hij al afwees.
 */
export function vindMaatMatch(huidig: Project, alle: Project[], afgewezen: ReadonlySet<string> = new Set()): MaatMatch | undefined {
  if (huidig.voorbeeld || zijnBeginMaten(huidig)) return undefined
  const kandidaten = alle
    .filter(
      (p) =>
        p.id !== huidig.id &&
        !p.voorbeeld &&
        p.type === huidig.type &&
        !afgewezen.has(p.id) &&
        !(huidig.serie && p.serie?.id === huidig.serie.id) &&
        matenLijkenOpElkaar(huidig.afmetingen, p.afmetingen, huidig.type),
    )
    .map((p) => {
      const regels = maatRegels(huidig.afmetingen, p.afmetingen, huidig.type)
      return { project: p, regels, gelijkeMaten: regels.filter((r) => r.gelijk).length }
    })
    .sort((a, b) => b.gelijkeMaten - a.gelijkeMaten || b.project.updatedAt - a.project.updatedAt)
  return kandidaten[0]
}

/**
 * Sjabloon overnemen na "Ja, neem over" in de popup: maten, werkzaamheden, toegevoegde
 * artikelen, marge en tegelkeuzes van het eerdere project; naam, klant en adres van
 * het huidige project blijven staan. Klantgegevens en offertes gaan nooit mee.
 */
export function neemSjabloonOver(huidig: Project, bron: Project): Project {
  const kopie = kopieerProject(bron)
  return {
    ...huidig,
    scope: kopie.scope,
    afmetingen: kopie.afmetingen,
    wandtegel: kopie.wandtegel,
    vloertegel: kopie.vloertegel,
    legvloer: kopie.legvloer,
    snijverlies: kopie.snijverlies,
    uurtarief: kopie.uurtarief,
    onvoorzien: kopie.onvoorzien,
    marge: kopie.marge,
    margeRegels: kopie.margeRegels,
    keuken: kopie.keuken,
    container: kopie.container,
    sanitairDoorKlant: kopie.sanitairDoorKlant,
    afwerking: kopie.afwerking,
    schilderPlan: kopie.schilderPlan,
    plattegrond: kopie.plattegrond,
    extraArtikelen: kopie.extraArtikelen,
  }
}

// ——— Serie starten —————————————————————————————————————————————————

export interface SerieStart {
  serieId: string
  /** het bronproject met serie-info (wordt woning 1 van de serie) */
  bron: Project
  /** de nieuwe woningen als kopieën van het sjabloon */
  woningen: Project[]
}

export const MAX_SERIE_WONINGEN = 100

/**
 * Start een serie vanuit een bronproject: `aantal` woningen in totaal (bron telt mee),
 * genummerd vanaf `startNummer` ("Woning 12", "Woning 13", …). De kopieën starten
 * als "te meten": het sjabloon staat klaar, de vakman controleert per woning de maten.
 */
export function startSerie(
  bron: Project,
  o: { aantal: number; startNummer?: number; basisTotaal?: number; serieId?: string; nu?: number; maakId?: () => string },
): SerieStart {
  const aantal = Math.max(2, Math.min(MAX_SERIE_WONINGEN, Math.floor(o.aantal) || 2))
  const start = Math.max(1, Math.floor(o.startNummer ?? 1) || 1)
  const serieId = o.serieId ?? uid()
  const nu = o.nu ?? Date.now()
  const naam = bron.naam.trim() || 'Serie'
  const info = (i: number, bronId?: string): SerieInfo => ({
    id: serieId,
    naam,
    woning: `Woning ${start + i}`,
    ...(bronId ? { bronId } : {}),
    ...(o.basisTotaal != null && Number.isFinite(o.basisTotaal) ? { basisTotaal: Math.round(o.basisTotaal * 100) / 100 } : {}),
  })
  const bronMetSerie: Project = { ...bron, serie: info(0) }
  const woningen: Project[] = []
  for (let i = 1; i < aantal; i++) {
    const kopie = kopieerProject(bron, { id: o.maakId?.(), nu })
    woningen.push({
      ...kopie,
      naam: `${naam} · Woning ${start + i}`,
      klant: bron.klant,
      klantId: bron.klantId,
      adres: bron.adres,
      serie: { ...info(i, bron.id), status: 'te-meten' as SerieStatus },
    })
  }
  return { serieId, bron: bronMetSerie, woningen }
}

/** Alle woningen van een serie, op woningnummer gesorteerd. */
export function serieWoningen(alle: Project[], serieId: string): Project[] {
  const nummer = (p: Project) => Number(/(\d+)\s*$/.exec(p.serie?.woning ?? '')?.[1] ?? 0)
  return alle.filter((p) => p.serie?.id === serieId).sort((a, b) => nummer(a) - nummer(b) || a.createdAt - b.createdAt)
}

// ——— Status en totalen —————————————————————————————————————————————

/** Status van een woning: handmatige status gaat voor, anders afgeleid uit de offerte. */
export function serieStatusVan(p: Project): SerieStatus {
  if (p.serie?.status === 'in-uitvoering' || p.serie?.status === 'klaar' || p.serie?.status === 'te-meten') return p.serie.status
  if (p.offerte?.teken?.getekend || p.offerte?.akkoord) return 'getekend'
  if (p.offerte?.teken?.token || p.offerte?.gedeeldOp) return 'offerte-klaar'
  if (p.serie?.status) return p.serie.status
  return 'offerte-klaar'
}

/** Meer-/minderwerk van deze woning (afwijkingen) als bedrag met teken, incl. btw. */
export function afwijkingBedrag(p: Project): number {
  return Math.round((p.meerwerk ?? []).reduce((s, m) => s + metTeken(m, p), 0) * 100) / 100
}

/** Totaal van één woning: offerte-indicatie plus afwijkingen (meer-/minderwerk). */
export const woningTotaal = (indicatie: number, p: Project): number =>
  Math.round((indicatie + afwijkingBedrag(p)) * 100) / 100

export interface SerieTotalen {
  aantal: number
  totaal: number
  gemiddeld: number
}

export function serieTotalen(totalen: number[]): SerieTotalen {
  const totaal = Math.round(totalen.reduce((s, t) => s + t, 0) * 100) / 100
  return { aantal: totalen.length, totaal, gemiddeld: totalen.length ? Math.round((totaal / totalen.length) * 100) / 100 : 0 }
}

/** Prijsverschil van een woning t.o.v. het sjabloon; undefined als er geen sjabloon-totaal bekend is. */
export function prijsVerschil(p: Project, totaal: number): number | undefined {
  if (p.serie?.basisTotaal == null) return undefined
  return Math.round((totaal - p.serie.basisTotaal) * 100) / 100
}

/**
 * Afwijking vastleggen als meer-/minderwerkbon op de woning, zodat het bedrag ook op
 * de stukken van die woning staat. Bestaande afwijkingsbonnen blijven staan; dit voegt er één toe.
 */
export function metAfwijking(p: Project, omschrijving: string, bedrag: number, o: { id?: string; datum?: string } = {}): Project {
  const tekst = omschrijving.trim()
  if (!tekst || !Number.isFinite(bedrag) || bedrag === 0) return p
  const bon: MeerwerkItem = {
    id: o.id ?? uid(),
    nr: (p.meerwerk ?? []).reduce((max, m) => Math.max(max, m.nr), 0) + 1,
    datum: o.datum ?? new Date().toISOString().slice(0, 10),
    soort: bedrag < 0 ? 'minder' : 'meer',
    omschrijving: tekst,
    reden: `Afwijking in serie${p.serie ? ` · ${p.serie.woning}` : ''}`,
    modus: 'bedrag',
    btw: p.arbeid9 ? 9 : 21,
    bedrag: Math.abs(Math.round(bedrag * 100) / 100),
    materiaal: 0,
    uren: 0,
  }
  return {
    ...p,
    meerwerk: [...(p.meerwerk ?? []), bon],
    ...(p.serie ? { serie: { ...p.serie, afwijking: tekst } } : {}),
  }
}
