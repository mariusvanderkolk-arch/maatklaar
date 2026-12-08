import { ReceiptText, Users, ChartNoAxesColumn } from 'lucide-react'

const TABS = [
  { id: 'facturen', href: '#/facturen', label: 'Facturen', Icon: ReceiptText },
  { id: 'overzicht', href: '#/overzicht', label: 'Overzicht', Icon: ChartNoAxesColumn },
  { id: 'klanten', href: '#/klanten', label: 'Klanten', Icon: Users },
] as const

/** Tabbalk voor de administratie: facturen, overzicht per maand en de klantenlijst. */
export function AdminTabs({ actief }: { actief: (typeof TABS)[number]['id'] }) {
  return (
    <nav aria-label="Administratie" className="no-print mb-5 flex gap-1 rounded-xl bg-sand-100 p-1 ring-1 ring-sand-200" data-testid="admin-tabs">
      {TABS.map(({ id, href, label, Icon }) => (
        <a
          key={id}
          href={href}
          aria-current={actief === id ? 'page' : undefined}
          className={`flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg text-[0.88rem] font-semibold transition ${actief === id ? 'bg-white text-ink shadow-sm ring-1 ring-sand-200' : 'text-ink-muted hover:text-ink'}`}
          data-testid={`tab-${id}`}
        >
          <Icon className="h-4 w-4" aria-hidden /> {label}
        </a>
      ))}
    </nav>
  )
}
