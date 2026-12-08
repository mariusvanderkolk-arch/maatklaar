import { Zap } from 'lucide-react'
import { Button } from './ui'
import { track } from '../lib/analytics'
import { projectStore } from '../lib/store'
import { useProjectToegang } from '../lib/billing/store'
import { proefProject } from '../lib/proefProject'
import { ga } from '../lib/router'

/** Dé hoofdknop op de homepage: direct een voorbeeld-offerte zien, zonder account en zonder typen. */
export function ProefKnop({ className = '', label = 'Probeer gratis zonder account' }: { className?: string; label?: string }) {
  const toegang = useProjectToegang()
  return (
    <Button
      size="lg"
      className={className}
      icon={<Zap className="h-4.5 w-4.5" />}
      data-testid="proef-knop"
      onClick={() => {
        track('snelstart_gestart')
        if (!toegang.mag) return ga('/nieuw') // bestaande betaalmuur/inlog
        const p = proefProject()
        projectStore.voegToe(p)
        track('project_created')
        ga(`/project/${p.id}/offerte`)
      }}
    >
      {label}
    </Button>
  )
}
