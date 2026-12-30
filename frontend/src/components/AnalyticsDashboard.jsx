import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Sparkles,
  Workflow,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const SENTIMENT_COLORS = {
  'Enojo / Crítico': '#BE123C',
  Insatisfacción: '#D97706',
  Neutral: '#78716C',
  Positivo: '#0F6E56',
}

const REVIEW_COLORS = ['#0F6E56', '#0369A1', '#A8A29E', '#D97706']

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null
  const entry = payload[0]
  return (
    <div
      className="rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink"
      style={{ boxShadow: '0 4px 12px rgba(20, 20, 19, 0.08)' }}
    >
      <div className="font-semibold text-ink">{label || entry.name}</div>
      <div className="mt-0.5 flex items-center gap-1.5 text-ink-secondary">
        <span>{entry.name === 'Tickets' ? 'Tickets' : 'Total'}:</span>
        <span className="font-mono font-semibold tabular-nums text-ink">
          {entry.value}
        </span>
      </div>
    </div>
  )
}

export default function AnalyticsDashboard({ analytics }) {
  if (!analytics) {
    return (
      <div className="surface-card p-10 text-center text-sm text-ink-muted">
        Cargando estadísticas...
      </div>
    )
  }

  const byCategory = Array.isArray(analytics.by_category) ? analytics.by_category : []
  const bySentiment = Array.isArray(analytics.by_sentiment) ? analytics.by_sentiment : []
  const hasSentimentData = bySentiment.some((s) => (s?.value ?? 0) > 0)
  const reviewBreakdown = Array.isArray(analytics.human_review_breakdown)
    ? analytics.human_review_breakdown
    : []
  const hasReviewData = reviewBreakdown.some((r) => (r?.value ?? 0) > 0)
  const recentAlerts = Array.isArray(analytics.recent_alerts) ? analytics.recent_alerts : []

  const kpis = [
    {
      label: 'Total de Consultas',
      value: analytics.total_tickets ?? 0,
      sub: `${analytics.pending_review ?? 0} pendientes · ${analytics.resolved_tickets ?? 0} resueltas`,
      icon: Activity,
      tone: 'border-line bg-subtle text-ink-secondary',
    },
    {
      label: 'Adopción IA (Sin Cambios)',
      value: `${analytics.ai_exact_adoption_rate ?? 0}%`,
      sub: `${analytics.ai_assisted_rate ?? 0}% asistidas · ${analytics.ai_classification_accuracy ?? 0}% precisión`,
      icon: Sparkles,
      tone: 'border-accent-line bg-accent-soft text-accent-ink',
    },
    {
      label: 'Cumplimiento SLA',
      value: `${analytics.sla_compliance_rate ?? 0}%`,
      sub: 'Alta: 2h · Media: 12h · Baja: 24h',
      icon: Clock,
      tone: 'border-line bg-subtle text-ink-secondary',
    },
    {
      label: 'Alertas Críticas n8n',
      value: analytics.urgent_alerts ?? 0,
      sub: 'Escalamientos automáticos disparados',
      icon: AlertTriangle,
      tone: 'border-rose-200 bg-rose-50 text-rose-700',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-ink text-balance">
          Panel de Estadísticas e Impacto de IA
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Monitoreá volumen operativo, calidad de clasificación IA, adopción Human-in-the-Loop y alertas de SLA en tiempo real.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div key={kpi.label} className="surface-card p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-secondary">{kpi.label}</span>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border ${kpi.tone}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </div>
              </div>
              <div className="mt-3 font-mono text-3xl font-bold tracking-tight tabular-nums lining-nums text-ink">
                {kpi.value}
              </div>
              <div className="mt-1.5 text-xs tabular-nums text-ink-muted">{kpi.sub}</div>
            </div>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Category Bar Chart */}
        <div className="xl:col-span-5 surface-card p-5">
          <h3 className="text-sm font-bold tracking-tight text-ink">Consultas por Categoría</h3>
          <p className="mb-4 text-xs text-ink-muted">Clasificación automática con IA</p>
          <div className="h-64">
            {byCategory.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-line text-xs text-ink-muted">
                Sin consultas registradas todavía.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategory} margin={{ top: 5, right: 10, left: -16, bottom: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E3DC" vertical={false} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#57554F' }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={46}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#57554F' }}
                  />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: '#F2F0EA' }} />
                  <Bar dataKey="value" name="Tickets" fill="#0F6E56" radius={[6, 6, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Sentiment Pie Chart */}
        <div className="xl:col-span-3 surface-card p-5">
          <h3 className="text-sm font-bold tracking-tight text-ink">Sentimiento del Cliente</h3>
          <p className="mb-2 text-xs text-ink-muted">Detección de fricción</p>
          <div className="h-52">
            {!hasSentimentData ? (
              <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-line text-xs text-ink-muted">
                Sin datos de sentimiento todavía.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={bySentiment}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={74}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {bySentiment.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={SENTIMENT_COLORS[entry.name] || '#78716C'}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1.5 text-[11px]">
            {bySentiment.map((s) => (
              <span key={s.name} className="inline-flex items-center gap-1.5 text-ink-secondary">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: SENTIMENT_COLORS[s.name] || '#78716C' }}
                />
                <span>{s.name}</span>
                <span className="font-mono font-medium tabular-nums text-ink">
                  ({s.value})
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Human-in-the-Loop Adoption */}
        <div className="xl:col-span-4 surface-card p-5">
          <h3 className="text-sm font-bold tracking-tight text-ink">Revisión Human-in-the-Loop</h3>
          <p className="mb-4 text-xs text-ink-muted">Tasa de adopción de borradores IA</p>
          <div className="h-64">
            {!hasReviewData ? (
              <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-line text-xs text-ink-muted">
                Sin revisiones registradas todavía.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={reviewBreakdown}
                  layout="vertical"
                  margin={{ top: 5, right: 16, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E3DC" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#57554F' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={128}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#57554F' }}
                  />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: '#F2F0EA' }} />
                  <Bar dataKey="value" name="Tickets" radius={[0, 6, 6, 0]} maxBarSize={26}>
                    {reviewBreakdown.map((entry, idx) => (
                      <Cell key={entry.name} fill={REVIEW_COLORS[idx % REVIEW_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* n8n Urgent Alerts Log */}
      <div className="surface-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold tracking-tight text-ink">
              <Workflow className="h-4 w-4 text-accent" strokeWidth={1.75} />
              Registro de Alertas SLA disparadas por n8n
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Escalamientos automáticos ante Prioridad Alta, Sentimiento Crítico o Alertas de Seguridad
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              analytics.system_status?.n8n_webhook === 'Simulado'
                ? 'border-amber-200 bg-amber-50 text-amber-800'
                : 'border-accent-line bg-accent-soft text-accent-ink'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            {analytics.system_status?.n8n_webhook === 'Simulado'
              ? 'Modo Simulado'
              : 'Workflow Activo'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <th className="py-2.5 pr-4">Ticket</th>
                <th className="py-2.5 pr-4">Severidad</th>
                <th className="py-2.5 pr-4">Motivo</th>
                <th className="py-2.5 pr-4">Canal</th>
                <th className="py-2.5">Estado n8n</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {recentAlerts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-ink-muted">
                    Todavía no se dispararon alertas críticas.
                  </td>
                </tr>
              ) : (
                recentAlerts.map((alert) => (
                  <tr key={alert.id} className="transition-colors hover:bg-subtle/50">
                    <td className="py-3 pr-4 font-mono font-semibold tabular-nums text-ink">
                      {alert.ticket_code}
                    </td>
                    <td className="py-3 pr-4">
                      {alert.severity === 'SEGURIDAD' ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-rose-300 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
                          <ShieldAlert className="h-3 w-3 text-rose-600" strokeWidth={1.75} />
                          {alert.severity}
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                            alert.severity === 'CRÍTICO'
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {alert.severity}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-ink-secondary">{alert.reason}</td>
                    <td className="py-3 pr-4 text-ink-muted">{alert.channel}</td>
                    <td className="py-3">
                      <span className="rounded-md border border-line bg-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-ink-secondary">
                        {alert.delivery_status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
