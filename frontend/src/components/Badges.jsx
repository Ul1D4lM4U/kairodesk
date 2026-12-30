import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flame,
  Frown,
  Minus,
  PenLine,
  ShieldAlert,
  Smile,
  XCircle,
} from 'lucide-react'
import { CategoryIcon, ChannelIcon } from './BrandMark'

export function CategoryBadge({ category }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-accent-line bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-ink">
      <CategoryIcon category={category} className="h-3 w-3 shrink-0" />
      {category}
    </span>
  )
}

export function ChannelTag({ channel }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-secondary">
      <ChannelIcon channel={channel} className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
      {channel}
    </span>
  )
}

export function PriorityBadge({ priority }) {
  const styles = {
    Alta: 'bg-rose-50 text-rose-700 border-rose-200',
    Media: 'bg-amber-50 text-amber-800 border-amber-200',
    Baja: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
        styles[priority] || 'border-line bg-subtle text-ink-secondary'
      }`}
    >
      {priority === 'Alta' && <Flame className="h-3 w-3 shrink-0" strokeWidth={1.75} />}
      Prioridad {priority}
    </span>
  )
}

export function SentimentBadge({ sentiment }) {
  const config = {
    'Enojo / Crítico': {
      chip: 'bg-rose-50/70 text-rose-800 border-rose-200',
      Icon: AlertOctagon,
    },
    Insatisfacción: {
      chip: 'bg-amber-50/70 text-amber-800 border-amber-200',
      Icon: Frown,
    },
    Neutral: {
      chip: 'bg-subtle text-ink-secondary border-line',
      Icon: Minus,
    },
    Positivo: {
      chip: 'bg-accent-soft text-accent-ink border-accent-line',
      Icon: Smile,
    },
  }
  const current = config[sentiment] || {
    chip: 'bg-subtle text-ink-secondary border-line',
    Icon: Minus,
  }
  const Icon = current.Icon

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${current.chip}`}
    >
      <Icon className="h-3 w-3 shrink-0" strokeWidth={1.75} />
      {sentiment}
    </span>
  )
}

export function StatusBadge({ status }) {
  const styles = {
    'Pendiente de revisión': 'bg-amber-50 text-amber-800 border-amber-200',
    'Aprobado y enviado': 'bg-accent-soft text-accent-ink border-accent-line',
    'Editado y enviado': 'bg-sky-50 text-sky-800 border-sky-200',
    Descartado: 'bg-subtle text-ink-secondary border-line',
  }
  const Icon =
    status === 'Aprobado y enviado'
      ? CheckCircle2
      : status === 'Editado y enviado'
        ? PenLine
        : status === 'Descartado'
          ? XCircle
          : Clock

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
        styles[status] || 'border-line bg-subtle text-ink-secondary'
      }`}
    >
      <Icon className="h-3 w-3 shrink-0" strokeWidth={1.75} />
      {status}
    </span>
  )
}

export function SlaBadge({ ticket }) {
  const rawMins = ticket?.sla_remaining_minutes
  const mins = Number.isFinite(rawMins) ? rawMins : 0
  const absHours = Math.floor(Math.abs(mins) / 60)
  const remMins = Math.abs(mins) % 60
  const timeText = absHours > 0 ? `${absHours}h ${remMins}m` : `${remMins}m`
  const slaHours = ticket?.sla_hours ?? 0

  if (ticket?.status !== 'Pendiente de revisión') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-line bg-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-ink-secondary tabular-nums">
        <Clock className="h-3 w-3 shrink-0" strokeWidth={1.75} />
        SLA {ticket?.sla_breached ? 'vencido' : 'cumplido'} ({slaHours}h)
      </span>
    )
  }

  if (ticket?.sla_breached) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-700 tabular-nums">
        <AlertTriangle className="h-3 w-3 shrink-0" strokeWidth={1.75} />
        SLA vencido hace {timeText}
      </span>
    )
  }

  const urgent = mins <= 90
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] tabular-nums ${
        urgent
          ? 'border-rose-200 bg-rose-50 font-semibold text-rose-700'
          : 'border-line bg-subtle font-medium text-ink-secondary'
      }`}
    >
      <Clock className="h-3 w-3 shrink-0" strokeWidth={1.75} />
      SLA restante: {timeText}
    </span>
  )
}

export function SecurityAlertBadge({ suspected, flags = [] }) {
  if (!suspected) return null
  const safeFlags = Array.isArray(flags) ? flags.filter(Boolean) : []
  const tooltip =
    safeFlags.length > 0
      ? `Posible Prompt Injection: ${safeFlags.join(', ')}`
      : 'Posible intento de Prompt Injection detectado'

  return (
    <span
      title={tooltip}
      className="inline-flex items-center gap-1 rounded-md border border-rose-300 border-l-2 border-l-rose-600 bg-[#FFF5F5] px-2 py-0.5 text-[11px] font-semibold text-rose-800"
    >
      <ShieldAlert className="h-3 w-3 shrink-0 text-rose-600" strokeWidth={1.75} />
      <span>Prompt Injection</span>
      {safeFlags.length > 0 && (
        <span className="font-mono tabular-nums">({safeFlags.length})</span>
      )}
    </span>
  )
}

export function SecurityAlertBanner({ ticket }) {
  if (!ticket?.prompt_injection_suspected) return null
  const flags = Array.isArray(ticket?.security_flags)
    ? ticket.security_flags.filter(Boolean)
    : []

  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-300 border-l-2 border-l-rose-600 bg-[#FFF5F5] p-3.5 text-rose-900"
    >
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-100/80 text-rose-700">
          <ShieldAlert className="h-4 w-4" strokeWidth={1.75} />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <div className="text-[11px] font-bold tracking-wide text-rose-800 uppercase">
              Alerta de Seguridad (OWASP LLM01) · Posible Prompt Injection
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-rose-800/90">
              Se detectaron patrones sospechosos de manipulación de instrucciones en el mensaje del cliente. Verificá manualmente el contenido y la respuesta sugerida antes de aprobar o enviar.
            </p>
          </div>

          {flags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-rose-800">
                Indicadores detectados:
              </span>
              {flags.map((flag, idx) => (
                <span
                  key={`${flag}-${idx}`}
                  className="inline-flex items-center rounded border border-rose-200 bg-surface px-2 py-0.5 font-mono text-[11px] font-medium text-rose-800"
                >
                  {flag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
