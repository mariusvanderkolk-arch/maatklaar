import { AlertTriangle, Check, Ruler } from 'lucide-react'
import { Button, Card } from './ui'
import { projectStore } from '../lib/store'
import { meetMeldingen, type MeetMelding } from '../lib/meetcontroles'
import { ga } from '../lib/router'
import { toast } from './Toast'
import type { Project } from '../lib/types'

/**
 * Meetcontroles tijdens het inmeten en als samenvatting vóór versturen.
 * Nooit blokkerend: elke melding kan met "Klopt zo" weg voor dit project.
 */
export function MeetControles({ p, variant = 'inmeten' }: { p: Project; variant?: 'inmeten' | 'samenvatting' }) {
  const meldingen = meetMeldingen(p)
  if (!meldingen.length) return null
  const kloptZo = (m: MeetMelding) => {
    projectStore.werkBij(p.id, (x) => ({
      ...x,
      offerte: { ...x.offerte, meetKloptZo: [...new Set([...(x.offerte?.meetKloptZo ?? []), m.id])] },
    }))
    toast('Genoteerd: klopt zo voor dit project')
  }
  const maatAanpassen = () => {
    if (variant === 'samenvatting') ga(`/project/${p.id}/opmeten`)
    else document.getElementById('opmeten-maten')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <Card className="p-5 ring-1 ring-gold-200" data-testid="meetcontroles">
      <p className="flex items-center gap-1.5 text-[0.98rem] font-semibold">
        <Ruler className="h-4 w-4 text-gold-700" aria-hidden="true" /> Meetcontroles
      </p>
      <p className="mt-0.5 text-[0.82rem] leading-snug text-ink-muted">
        {variant === 'samenvatting'
          ? `Nog ${meldingen.length} meetpunt${meldingen.length === 1 ? '' : 'en'} om te checken. Toch versturen kan altijd.`
          : 'Maatklaar rekent mee. Klopt een maat niet, dan zie je het hier direct, nog bij de klant.'}
      </p>
      <ul className="mt-3 space-y-2">
        {meldingen.map((m) => (
          <li
            key={m.id}
            data-testid={`meetmelding-${m.id}`}
            data-ernst={m.ernst}
            className={`rounded-xl px-3 py-2.5 ring-1 ${m.ernst === 'rood' ? 'bg-rust/10 ring-rust/40' : 'bg-gold-100/70 ring-gold-300'}`}
          >
            <p className="flex items-start gap-2 text-sm leading-snug text-ink">
              <AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${m.ernst === 'rood' ? 'text-rust' : 'text-gold-700'}`} aria-hidden="true" />
              <span>{m.tekst}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5 pl-6">
              <Button size="sm" variant="secondary" onClick={maatAanpassen} data-testid={`meet-aanpassen-${m.id}`}>
                Maat aanpassen
              </Button>
              <Button size="sm" variant="ghost" icon={<Check className="h-4 w-4" />} onClick={() => kloptZo(m)} data-testid={`meet-kloptzo-${m.id}`}>
                Klopt zo
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}
