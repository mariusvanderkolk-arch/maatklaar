import { UserRound } from 'lucide-react'
import { TextField } from './ui'
import { useKlanten, zoekKlanten, type Klant } from '../lib/klanten'

/**
 * Klantveld met zoek-terwijl-je-typt uit de klantenlijst. Zonder tekst staan de laatst gebruikte klanten klaar;
 * tik op een klant om naam, telefoon en btw-id (en een leeg adres) over te nemen.
 */
export function KlantKiezer({ naam, gekozenId, onNaam, onKies }: { naam: string; gekozenId?: string; onNaam: (v: string) => void; onKies: (k: Klant) => void }) {
  const klanten = useKlanten()
  const gekozen = klanten.find((k) => k.id === gekozenId)
  const exact = gekozen && gekozen.naam === naam.trim()
  const voorstellen = exact || klanten.length === 0 ? [] : zoekKlanten(klanten, naam, naam.trim() ? 4 : 4).filter((k) => k.naam.toLowerCase() !== naam.trim().toLowerCase())
  return (
    <div className="min-w-0" data-testid="klant-kiezer">
      <TextField label="Klant" value={naam} onChange={onNaam} placeholder="Naam opdrachtgever" autoComplete="off" />
      {exact && (
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-sage-700" data-testid="klant-gekozen">
          <UserRound className="h-3.5 w-3.5" aria-hidden /> Uit je klantenlijst
        </p>
      )}
      {voorstellen.length > 0 && (
        <div className="mt-2" data-testid="klant-voorstellen">
          <p className="mb-1.5 text-xs text-ink-muted">{naam.trim() ? 'Bedoel je:' : 'Eerdere klanten:'}</p>
          <div className="flex flex-wrap gap-1.5">
            {voorstellen.map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => onKies(k)}
                className="inline-flex min-h-[2.5rem] max-w-full items-center gap-1.5 rounded-full bg-sand-50 px-3.5 text-[0.85rem] font-medium text-ink ring-1 ring-sand-200 active:bg-sand-100"
                data-testid={`klant-voorstel-${k.id}`}
              >
                <UserRound className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden />
                <span className="truncate">{k.naam}</span>
                {k.adres && <span className="hidden max-w-[9rem] truncate text-xs min-[420px]:inline font-normal text-ink-muted">· {k.adres}</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
