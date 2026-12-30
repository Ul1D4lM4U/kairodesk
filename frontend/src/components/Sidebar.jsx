import {
  BarChart3,
  BookOpen,
  Cpu,
  Database,
  Inbox,
  Send,
  Workflow,
} from 'lucide-react'
import { KairoLogo } from './BrandMark'

const NAV_ITEMS = [
  { id: 'portal', label: 'Portal de Consultas', subtitle: 'Formulario + Simulador', icon: Send },
  { id: 'queue', label: 'Revisión Humana', subtitle: 'Bandeja Human-in-the-Loop', icon: Inbox },
  { id: 'analytics', label: 'Panel de Estadísticas', subtitle: 'KPIs, Adopción IA & SLA', icon: BarChart3 },
  { id: 'knowledge', label: 'Base de Conocimiento', subtitle: 'Políticas Mini-RAG', icon: BookOpen },
]

export default function Sidebar({
  activeTab,
  onSelectTab,
  pendingCount,
  urgentCount,
  systemStatus,
  isOnline = true,
}) {
  return (
    <aside className="flex w-full flex-col justify-between border-b border-rail-line bg-rail text-[#F5F4F0] lg:min-h-screen lg:w-68 lg:shrink-0 lg:border-r lg:border-b-0">
      <div>
        {/* Brand */}
        <div className="flex items-center gap-3 border-b border-rail-line px-5 py-5">
          <KairoLogo className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <h1 className="text-[15px] font-bold tracking-tight text-[#F5F4F0]">
              KairoDesk
            </h1>
            <p className="text-[11px] text-[#85827A]">Triage &amp; SLA con IA</p>
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Navegación principal" className="space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`group relative flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors duration-150 ${
                  active
                    ? 'border-rail-line bg-rail-elevated text-[#F5F4F0]'
                    : 'border-transparent text-[#A8A49B] hover:bg-rail-elevated/60 hover:text-[#F5F4F0]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 bottom-2 left-0 w-[2.5px] rounded-r-full bg-[#34D399]"
                  />
                )}
                <div className="flex min-w-0 items-center gap-3">
                  <Icon
                    className={`h-[17px] w-[17px] shrink-0 transition-colors duration-150 ${
                      active
                        ? 'text-[#34D399]'
                        : 'text-[#85827A] group-hover:text-[#D1CCC2]'
                    }`}
                    strokeWidth={1.75}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold leading-tight">
                      {item.label}
                    </div>
                    <div
                      className={`mt-0.5 truncate text-[11px] ${
                        active ? 'text-[#A8A49B]' : 'text-[#6E6B64]'
                      }`}
                    >
                      {item.subtitle}
                    </div>
                  </div>
                </div>

                {item.id === 'queue' && pendingCount > 0 && (
                  <span
                    className={`ml-2 shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                      active
                        ? 'border-[#0F6E56]/50 bg-[#0F6E56]/25 text-[#34D399]'
                        : 'border-rail-line bg-rail-elevated text-[#D1CCC2]'
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}

                {item.id === 'analytics' && urgentCount > 0 && (
                  <span className="ml-2 shrink-0 rounded-md border border-rose-500/30 bg-rose-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-rose-300 tabular-nums">
                    {urgentCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* System status ledger */}
      <div className="border-t border-rail-line p-3.5">
        <div className="rounded-lg border border-rail-line bg-rail-elevated p-3.5 text-xs">
          <div className="flex items-center justify-between text-[10px] font-semibold tracking-wider text-[#85827A] uppercase">
            <span>Estado del Pipeline</span>
            <span
              className={`flex items-center gap-1.5 font-mono text-[10px] font-medium normal-case ${
                isOnline ? 'text-[#34D399]' : 'text-[#FB7185]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  isOnline ? 'bg-[#34D399]' : 'bg-[#FB7185]'
                }`}
              />
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>

          <div className="mt-2.5 space-y-2 border-t border-rail-line/80 pt-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11px] text-[#85827A]">
                <Cpu className="h-3.5 w-3.5" strokeWidth={1.75} /> IA
              </span>
              <span className="max-w-[135px] truncate font-mono text-[11px] font-medium text-[#E6E3DC]">
                {systemStatus?.ai_engine || 'Gemini / Demo'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11px] text-[#85827A]">
                <Database className="h-3.5 w-3.5" strokeWidth={1.75} /> DB
              </span>
              <span className="font-mono text-[11px] font-medium text-[#E6E3DC]">
                {systemStatus?.database || 'MySQL'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11px] text-[#85827A]">
                <Workflow className="h-3.5 w-3.5" strokeWidth={1.75} /> n8n
              </span>
              <span className="font-mono text-[11px] font-medium text-[#E6E3DC]">
                {systemStatus?.n8n_webhook || 'Listo'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
