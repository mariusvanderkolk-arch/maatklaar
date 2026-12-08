import { useMemo, useState } from 'react'
import { Phone, Plus, Search, Trash2, UserRound } from 'lucide-react'
import { AdminTabs } from '../components/AdminTabs'
import { Button, Card, Dialog, LeegStaat, PageTitle, TextField } from '../components/ui'
import { toast } from '../components/Toast'
import { klantStore, useKlanten, type Klant } from '../lib/klanten'
import { useProjecten } from '../lib/store'
import { useFacturen } from '../lib/factuurStore'
import { effectieveStatus, factuurBtw } from '../lib/factuur'
import { euro } from '../lib/format'
import { vandaag } from '../lib/planning'
import { waNummer } from '../lib/aanvraag'
import { btwGeldig } from '../lib/bedrijf'

interface Velden {
  naam: string
  adres: string
  telefoon: string
  btw: string
}
const LEEG: Velden = { naam: '', adres: '', telefoon: '', btw: '' }

/** Klantenlijst: naam, adres, telefoon en btw-id één keer vastleggen en bij elk project kiezen. */
export function Klanten() {
  const klanten = useKlanten()
  const projecten = useProjecten()
  const facturen = useFacturen()
  const [zoek, setZoek] = useState('')
  const [bewerk, setBewerk] = useState<{ id?: string; v: Velden } | null>(null)
  const nu = vandaag()

  const rijen = useMemo(() => {
    const t = zoek.trim().toLowerCase()
    return [...klanten]
      .sort((a, b) => a.naam.localeCompare(b.naam, 'nl'))
      .filter((k) => !t || `${k.naam} ${k.adres} ${k.telefoon}`.toLowerCase().includes(t))
      .map((k) => {
        const eigen = projecten.filter((p) => p.klantId === k.id || (!p.klantId && p.klant.trim().toLowerCase() === k.naam.toLowerCase()))
        const ids = new Set(eigen.map((p) => p.id))
        const open = facturen.filter((f) => ids.has(f.projectId) && ['verzonden', 'te-laat'].includes(effectieveStatus(f, nu))).reduce((s, f) => s + factuurBtw(f).totaalIncl, 0)
        return { k, projecten: eigen.length, open }
      })
  }, [klanten, projecten, facturen, zoek, nu])

  const v = bewerk?.v
  const telFout = v && v.telefoon.trim() && !waNummer(v.telefoon) ? 'Dit lijkt geen geldig nummer; zonder geldig nummer kies je in WhatsApp zelf de ontvanger.' : null
  const btwFout = v && v.btw.trim() && !btwGeldig(v.btw) ? 'Formaat: NL123456789B01 (alleen nodig bij zakelijke klanten).' : null
  const opslaan = () => {
    if (!bewerk || !v?.naam.trim()) return
    if (bewerk.id) klantStore.werkBij(bewerk.id, v)
    else klantStore.voegToe(v)
    toast(bewerk.id ? 'Klant bijgewerkt' : 'Klant toegevoegd')
    setBewerk(null)
  }
  const verwijder = () => {
    if (!bewerk?.id) return
    const k = klanten.find((x) => x.id === bewerk.id)
    if (k && confirm(`${k.naam} uit de klantenlijst halen? Projecten en facturen blijven staan.`)) {
      klantStore.verwijder(k.id)
      setBewerk(null)
    }
  }
  const zet = (patch: Partial<Velden>) => setBewerk((b) => (b ? { ...b, v: { ...b.v, ...patch } } : b))
  const open = (k: Klant) => setBewerk({ id: k.id, v: { naam: k.naam, adres: k.adres, telefoon: k.telefoon, btw: k.btw } })

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
      <AdminTabs actief="klanten" />
      <PageTitle eyebrow="Administratie" title="Klanten" sub="Eén keer invullen, daarna kies je de klant bij een nieuw project. Telefoonnummers maken je WhatsApp-concepten kant-en-klaar; de app verstuurt nooit zelf iets." />
      <div className="mt-6 flex gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Zoek een klant</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input
            type="search"
            value={zoek}
            onChange={(e) => setZoek(e.target.value)}
            placeholder="Zoek een klant"
            className="h-12 w-full rounded-xl bg-white pr-3 pl-10 text-[0.95rem] ring-1 ring-sand-300 outline-none focus:ring-2 focus:ring-gold-400"
            data-testid="klanten-zoek"
          />
        </label>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setBewerk({ v: { ...LEEG } })} data-testid="klant-nieuw">
          Nieuw
        </Button>
      </div>

      <Card className="mt-4 overflow-hidden">
        {rijen.length === 0 ? (
          <LeegStaat
            icon={<UserRound className="h-5 w-5" />}
            titel={klanten.length ? 'Geen klant gevonden' : 'Nog geen klanten'}
            tekst={klanten.length ? 'Probeer een andere zoekterm.' : 'Klanten komen hier vanzelf bij als je ze bij een project invult. Je kunt ze ook zelf toevoegen.'}
          />
        ) : (
          <ul className="divide-y divide-sand-200" data-testid="klanten-lijst">
            {rijen.map(({ k, projecten: n, open: o }) => (
              <li key={k.id}>
                <button type="button" onClick={() => open(k)} className="flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-sand-50 sm:px-6" data-testid={`klant-rij-${k.id}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-100 text-[0.95rem] font-semibold text-ink">{k.naam.slice(0, 1).toUpperCase()}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{k.naam}</span>
                    <span className="block truncate text-[0.82rem] text-ink-soft">{[k.adres, k.telefoon].filter(Boolean).join(' · ') || 'Geen adres of telefoon'}</span>
                    <span className="block text-[0.75rem] text-ink-muted">
                      {n} {n === 1 ? 'project' : 'projecten'}
                      {k.btw ? ` · ${k.btw}` : ''}
                    </span>
                  </span>
                  {o > 0 && <span className="tabnum shrink-0 text-right text-[0.82rem] font-semibold text-ink">{euro(o)}<span className="block text-[0.7rem] font-normal text-ink-muted">open</span></span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Dialog
        open={!!bewerk}
        onClose={() => setBewerk(null)}
        title={bewerk?.id ? 'Klant bewerken' : 'Nieuwe klant'}
        footer={
          <>
            {bewerk?.id && (
              <Button variant="secondary" icon={<Trash2 className="h-4 w-4" />} onClick={verwijder} data-testid="klant-verwijder">
                Verwijderen
              </Button>
            )}
            <Button onClick={opslaan} disabled={!v?.naam.trim()} data-testid="klant-opslaan">
              Opslaan
            </Button>
          </>
        }
      >
        {v && (
          <div className="grid gap-4" data-testid="klant-formulier">
            <TextField label="Naam" value={v.naam} onChange={(x) => zet({ naam: x })} placeholder="Familie Jansen" autoFocus autoComplete="off" />
            <TextField label="Adres" value={v.adres} onChange={(x) => zet({ adres: x })} placeholder="Straat, plaats" autoComplete="off" />
            <TextField label="Telefoon" value={v.telefoon} onChange={(x) => zet({ telefoon: x })} type="tel" inputMode="tel" placeholder="06 12345678" fout={telFout} autoComplete="off" />
            <TextField label="Btw-id (zakelijke klant)" value={v.btw} onChange={(x) => zet({ btw: x })} placeholder="NL123456789B01" fout={btwFout} autoComplete="off" />
            {v.telefoon && !telFout && (
              <a href={`tel:+${waNummer(v.telefoon)}`} className="inline-flex items-center gap-2 text-[0.88rem] font-medium text-ink underline decoration-gold-400 underline-offset-4">
                <Phone className="h-4 w-4" aria-hidden /> Bel {v.naam || 'deze klant'}
              </a>
            )}
          </div>
        )}
      </Dialog>
    </div>
  )
}
