import { beforeEach, describe, expect, it } from 'vitest'
import { bewaarKlantUitProject, klantNummerVan, klantStore, klantVoorProject, normaliseerKlanten, nummerVoorProject, zoekKlanten, type Klant } from './klanten'
import { combineerKlanten, leesBackup, maakBackup, samenvatting } from './backup'
import { projectStore } from './store'
import { nieuwProject } from './defaults'
import { whatsappUrl } from './whatsapp'
import { waNummer } from './aanvraag'

const k = (o: Partial<Klant> = {}): Klant => ({ id: 'klant-a', naam: 'Fam. Jansen', adres: 'Laan 2, Dordrecht', telefoon: '06 12345678', btw: '', bijgewerkt: '2026-12-01T10:00:00.000Z', ...o })

beforeEach(() => {
  klantStore.vervang([])
})

describe('normaliseerKlanten', () => {
  it('verwerpt rommel, dubbele id’s en klanten zonder naam', () => {
    const r = normaliseerKlanten([k(), k(), { id: 'x', naam: 'Geen klant-id' }, { id: 'klant-b', naam: '  ' }, 5, null, { id: 'klant-c', naam: 'Bouw BV', btw: 'nl 1234.56.789 b01', telefoon: 3 }])
    expect(r.map((x) => x.id)).toEqual(['klant-a', 'klant-c'])
    expect(r[1].btw).toBe('NL123456789B01')
    expect(r[1].telefoon).toBe('')
  })
  it('geeft een lege lijst bij onzin', () => {
    expect(normaliseerKlanten('x')).toEqual([])
    expect(normaliseerKlanten(undefined)).toEqual([])
  })
  it('haalt stuurtekens weg en kapt lange velden af', () => {
    const r = normaliseerKlanten([k({ naam: 'Jan\u0000sen', adres: 'a'.repeat(500) })])
    expect(r[0].naam).toBe('Jan sen')
    expect(r[0].adres).toHaveLength(200)
  })
})

describe('klantStore', () => {
  it('voegt toe, werkt bij en verwijdert', () => {
    const a = klantStore.voegToe({ naam: 'Fam. Jansen', telefoon: '0612345678' })
    expect(a.id).toMatch(/^klant-/)
    klantStore.werkBij(a.id, { adres: 'Laan 2' })
    expect(klantStore.zoek(a.id)?.adres).toBe('Laan 2')
    klantStore.verwijder(a.id)
    expect(klantStore.alle()).toEqual([])
  })
  it('een bijwerking zet het tijdstip door voor de sync (nieuwste wint)', () => {
    klantStore.vervang([k()])
    klantStore.werkBij('klant-a', { telefoon: '0687654321' })
    expect(Date.parse(klantStore.zoek('klant-a')!.bijgewerkt)).toBeGreaterThan(Date.parse('2026-12-01T10:00:00.000Z'))
  })
})

describe('bewaarKlantUitProject', () => {
  it('maakt een nieuwe klant bij een nieuwe naam', () => {
    const r = bewaarKlantUitProject({ naam: 'Fam. De Vries', adres: 'Dorpsstraat 1', telefoon: '0611111111' })
    expect(r?.naam).toBe('Fam. De Vries')
    expect(klantStore.alle()).toHaveLength(1)
  })
  it('doet niets zonder naam', () => {
    expect(bewaarKlantUitProject({ naam: '   ', telefoon: '06' })).toBeUndefined()
    expect(klantStore.alle()).toHaveLength(0)
  })
  it('hergebruikt een klant met dezelfde naam (hoofdletters maken niet uit) en vult telefoon en btw aan', () => {
    klantStore.vervang([k({ telefoon: '' })])
    const r = bewaarKlantUitProject({ naam: 'fam. jansen', telefoon: '0687654321', btw: 'nl123456789b01' })
    expect(r?.id).toBe('klant-a')
    expect(klantStore.alle()).toHaveLength(1)
    expect(r?.telefoon).toBe('0687654321')
    expect(r?.btw).toBe('NL123456789B01')
  })
  it('overschrijft het adres van de klant niet met een ander werkadres', () => {
    klantStore.vervang([k()])
    const r = bewaarKlantUitProject({ klantId: 'klant-a', naam: 'Fam. Jansen', adres: 'Werkadres 9, Rotterdam' })
    expect(r?.adres).toBe('Laan 2, Dordrecht')
  })
  it('vult een leeg adres wel aan', () => {
    klantStore.vervang([k({ adres: '' })])
    expect(bewaarKlantUitProject({ klantId: 'klant-a', naam: 'Fam. Jansen', adres: 'Laan 2' })?.adres).toBe('Laan 2')
  })
  it('wist een telefoonnummer niet als het veld leeg blijft', () => {
    klantStore.vervang([k()])
    expect(bewaarKlantUitProject({ klantId: 'klant-a', naam: 'Fam. Jansen', telefoon: '' })?.telefoon).toBe('06 12345678')
  })
})

describe('zoekKlanten', () => {
  const lijst = [k({ id: 'klant-1', naam: 'Jansen', bijgewerkt: '2026-01-01T00:00:00Z' }), k({ id: 'klant-2', naam: 'De Vries', adres: 'Kerkstraat 3', telefoon: '0611223344', bijgewerkt: '2026-06-01T00:00:00Z' }), k({ id: 'klant-3', naam: 'Bakker', bijgewerkt: '2026-12-01T00:00:00Z' })]
  it('zonder zoekterm: laatst gebruikt eerst, begrensd', () => {
    expect(zoekKlanten(lijst, '', 2).map((x) => x.id)).toEqual(['klant-3', 'klant-2'])
  })
  it('zoekt op naam, adres en telefoon', () => {
    expect(zoekKlanten(lijst, 'vri').map((x) => x.id)).toEqual(['klant-2'])
    expect(zoekKlanten(lijst, 'kerk').map((x) => x.id)).toEqual(['klant-2'])
    expect(zoekKlanten(lijst, '06 11 22').map((x) => x.id)).toEqual(['klant-2'])
    expect(zoekKlanten(lijst, 'zzz')).toEqual([])
  })
})

describe('wa.me met klantnummer', () => {
  it('zet het nummer in de link; zonder nummer blijft het een kiesbaar concept', () => {
    expect(whatsappUrl('Hoi', '31612345678')).toBe('https://wa.me/31612345678?text=Hoi')
    expect(whatsappUrl('Hoi')).toBe('https://wa.me/?text=Hoi')
  })
  it('negeert een ongeldig nummer in plaats van een kapotte link te maken', () => {
    expect(whatsappUrl('Hoi', '06-123')).toBe('https://wa.me/?text=Hoi')
    expect(whatsappUrl('Hoi', '../evil')).toBe('https://wa.me/?text=Hoi')
  })
  it('klantNummerVan maakt van een NL-nummer een wa.me-nummer', () => {
    expect(klantNummerVan(k({ telefoon: '06 12345678' }))).toBe('31612345678')
    expect(klantNummerVan(k({ telefoon: '+31 (0)6 12345678' }))).toBe('31612345678')
    expect(klantNummerVan(k({ telefoon: '12' }))).toBeUndefined()
    expect(klantNummerVan(undefined)).toBeUndefined()
    expect(waNummer('06 12345678')).toBe('31612345678')
  })
})

describe('klant bij project', () => {
  it('vindt de klant via klantId, of anders via dezelfde naam', () => {
    klantStore.vervang([k()])
    const p = nieuwProject({ klant: 'Fam. Jansen', klantId: 'klant-a' })
    projectStore.voegToe(p)
    const q = nieuwProject({ klant: 'FAM. JANSEN' })
    projectStore.voegToe(q)
    const r = nieuwProject({ klant: 'Iemand anders' })
    projectStore.voegToe(r)
    expect(klantVoorProject(p.id)?.id).toBe('klant-a')
    expect(nummerVoorProject(q.id)).toBe('31612345678')
    expect(nummerVoorProject(r.id)).toBeUndefined()
    expect(nummerVoorProject(undefined, 'Fam. Jansen')).toBe('31612345678')
    expect(nummerVoorProject('bestaat-niet')).toBeUndefined()
    for (const x of [p, q, r]) projectStore.verwijder(x.id)
  })
})

describe('back-up met klanten', () => {
  const basis = { projecten: [], fotos: [], prijzen: {}, facturen: [] }
  it('neemt klanten mee en leest ze terug', () => {
    const b = maakBackup({ ...basis, klanten: [k()] })
    const terug = leesBackup(JSON.stringify(b))
    expect(terug.klanten).toEqual([k()])
    expect(samenvatting(terug).klanten).toBe(1)
  })
  it('laat het veld weg zonder klanten en leest oude back-ups', () => {
    const b = maakBackup(basis)
    expect('klanten' in b).toBe(false)
    expect(leesBackup(JSON.stringify(b)).klanten).toBeUndefined()
  })
  it('combineert op id (bestand wint) of vervangt; een oude back-up wist niets', () => {
    const huidig = [k(), k({ id: 'klant-b', naam: 'Bakker' })]
    const bestand = [k({ telefoon: '0600000000' })]
    expect(combineerKlanten(huidig, bestand, 'samenvoegen').map((x) => [x.id, x.telefoon])).toEqual([['klant-b', '06 12345678'], ['klant-a', '0600000000']])
    expect(combineerKlanten(huidig, bestand, 'vervangen')).toEqual(bestand)
    expect(combineerKlanten(huidig, undefined, 'vervangen')).toEqual(huidig)
  })
})
