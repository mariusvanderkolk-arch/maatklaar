/**
 * Klantenlijst: je klanten (naam, adres, telefoon, btw-id) één keer invullen en bij elk nieuw project weer kiezen.
 * Lokaal opgeslagen en, met een account, meegesynchroniseerd als documenten (soort 'klant'), net als eigen artikelen.
 * Telefoonnummers worden alleen gebruikt om een wa.me-concept direct aan de juiste klant te richten; de app verstuurt nooit zelf iets.
 */
import { useSyncExternalStore } from 'react'
import { sleutel } from './modus'
import { opslag } from './veiligeOpslag'
import { waNummer } from './aanvraag'
import { projectStore } from './store'

export interface Klant {
  /** 'klant-…' */
  id: string
  naam: string
  adres: string
  telefoon: string
  /** btw-id, voor zakelijke klanten (nodig bij 'btw verlegd') */
  btw: string
  /** ISO-tijdstip van de laatste wijziging */
  bijgewerkt: string
}

export type KlantVelden = Partial<Pick<Klant, 'naam' | 'adres' | 'telefoon' | 'btw'>>

const SLEUTEL = sleutel('klanten:v1')
const tekst = (x: unknown, max: number) => (typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '')

export function normaliseerKlanten(ruw: unknown): Klant[] {
  if (!Array.isArray(ruw)) return []
  const gezien = new Set<string>()
  const uit: Klant[] = []
  for (const k of ruw) {
    if (!k || typeof k !== 'object' || typeof k.id !== 'string' || !k.id.startsWith('klant-') || gezien.has(k.id)) continue
    const naam = tekst(k.naam, 120)
    if (!naam) continue
    gezien.add(k.id)
    uit.push({
      id: k.id.slice(0, 60),
      naam,
      adres: tekst(k.adres, 200),
      telefoon: tekst(k.telefoon, 24),
      btw: tekst(k.btw, 20).toUpperCase().replace(/[\s.]/g, ''),
      bijgewerkt: typeof k.bijgewerkt === 'string' ? k.bijgewerkt : new Date(0).toISOString(),
    })
  }
  return uit
}

let lijst: Klant[] = (() => {
  try {
    return normaliseerKlanten(JSON.parse(opslag.getItem(SLEUTEL) ?? '[]'))
  } catch {
    return []
  }
})()
const luisteraars = new Set<() => void>()
function bewaar(n: Klant[]) {
  lijst = n
  try {
    opslag.setItem(SLEUTEL, JSON.stringify(n))
  } catch {
    /* alleen deze sessie */
  }
  luisteraars.forEach((l) => l())
}

const nieuwId = () => `klant-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const zelfdeNaam = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

export const klantStore = {
  alle: () => lijst,
  zoek: (id?: string) => (id ? lijst.find((k) => k.id === id) : undefined),
  voegToe(v: KlantVelden & { naam: string }): Klant {
    const k: Klant = { id: nieuwId(), naam: tekst(v.naam, 120), adres: tekst(v.adres, 200), telefoon: tekst(v.telefoon, 24), btw: tekst(v.btw, 20).toUpperCase().replace(/[\s.]/g, ''), bijgewerkt: new Date().toISOString() }
    bewaar([...lijst, k])
    return k
  },
  werkBij(id: string, patch: KlantVelden) {
    bewaar(normaliseerKlanten(lijst.map((k) => (k.id === id ? { ...k, ...patch, bijgewerkt: new Date().toISOString() } : k))))
  },
  verwijder(id: string) {
    bewaar(lijst.filter((k) => k.id !== id))
  },
  vervang(n: Klant[]) {
    bewaar(normaliseerKlanten(n))
  },
  abonneer(l: () => void) {
    luisteraars.add(l)
    return () => luisteraars.delete(l)
  },
}

export const useKlanten = () => useSyncExternalStore(klantStore.abonneer, klantStore.alle, klantStore.alle)

/**
 * Bewaart de klantgegevens van een project in de klantenlijst (nieuw of bestaand) en geeft de klant terug.
 * - met `klantId`, of een klant met dezelfde naam: die wordt bijgewerkt (alleen ingevulde velden; het adres alleen als het nog leeg was,
 *   want het projectadres kan een ander werkadres zijn dan het adres van de klant);
 * - anders: nieuwe klant. Zonder naam gebeurt er niets.
 */
export function bewaarKlantUitProject(v: { klantId?: string; naam: string; adres?: string; telefoon?: string; btw?: string }, alle: Klant[] = lijst, store = klantStore): Klant | undefined {
  const naam = v.naam.trim()
  if (!naam) return undefined
  const bestaand = (v.klantId ? alle.find((k) => k.id === v.klantId) : undefined) ?? alle.find((k) => zelfdeNaam(k.naam, naam))
  if (!bestaand) return store.voegToe({ naam, adres: v.adres, telefoon: v.telefoon, btw: v.btw })
  const patch: KlantVelden = {}
  if (naam !== bestaand.naam) patch.naam = naam
  if (v.telefoon?.trim() && v.telefoon.trim() !== bestaand.telefoon) patch.telefoon = v.telefoon.trim()
  if (v.btw?.trim() && v.btw.trim().toUpperCase().replace(/[\s.]/g, '') !== bestaand.btw) patch.btw = v.btw
  if (!bestaand.adres && v.adres?.trim()) patch.adres = v.adres.trim()
  if (Object.keys(patch).length) store.werkBij(bestaand.id, patch)
  return store.zoek(bestaand.id) ?? bestaand
}

/** Klanten die passen bij een zoekterm (naam, adres of telefoon); zonder term de laatst gebruikte eerst. */
export function zoekKlanten(alle: Klant[], term: string, max = 6): Klant[] {
  const t = term.trim().toLowerCase()
  const cijfers = t.replace(/\D/g, '')
  const gesorteerd = [...alle].sort((a, b) => b.bijgewerkt.localeCompare(a.bijgewerkt))
  if (!t) return gesorteerd.slice(0, max)
  return gesorteerd
    .filter((k) => k.naam.toLowerCase().includes(t) || k.adres.toLowerCase().includes(t) || (cijfers.length >= 3 && k.telefoon.replace(/\D/g, '').includes(cijfers)))
    .slice(0, max)
}

/** wa.me-nummer van de klant van dit project (alleen cijfers), of undefined als er geen geldig nummer is. */
export function klantNummerVan(klant: Pick<Klant, 'telefoon'> | undefined): string | undefined {
  return (klant?.telefoon && waNummer(klant.telefoon)) || undefined
}

/** De klant bij een project (via klantId, of anders een klant met dezelfde naam als het project of de factuur). */
export function klantVoorProject(projectId?: string, klantNaam?: string): Klant | undefined {
  const p = projectId ? projectStore.alle().find((x) => x.id === projectId) : undefined
  const naam = klantNaam?.trim() || p?.klant?.trim() || ''
  return klantStore.zoek(p?.klantId) ?? (naam ? lijst.find((x) => zelfdeNaam(x.naam, naam)) : undefined)
}

/** wa.me-nummer voor een WhatsApp-concept bij dit project (via de gekoppelde klant). */
export const nummerVoorProject = (projectId?: string, klantNaam?: string): string | undefined => klantNummerVan(klantVoorProject(projectId, klantNaam))
