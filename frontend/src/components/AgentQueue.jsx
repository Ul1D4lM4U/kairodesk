import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  BookOpenCheck,
  Check,
  Edit3,
  Mail,
  Search,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react'
import { api } from '../api'
import {
  CategoryBadge,
  ChannelTag,
  PriorityBadge,
  SecurityAlertBadge,
  SecurityAlertBanner,
  SentimentBadge,
  SlaBadge,
  StatusBadge,
} from './Badges'
import { CategoryIcon } from './BrandMark'

export default function AgentQueue({ tickets = [], initialSelectedId, onTicketUpdated }) {
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [priorityFilter, setPriorityFilter] = useState('Todas')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(initialSelectedId || tickets[0]?.id || null)

  const [draftReply, setDraftReply] = useState('')
  const [categoryAccurate, setCategoryAccurate] = useState(true)
  const [reviewerName, setReviewerName] = useState('Agente de Soporte')
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const filtered = tickets.filter((t) => {
    if (statusFilter !== 'Todos' && t.status !== statusFilter) return false
    if (priorityFilter !== 'Todas' && t.priority !== priorityFilter) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      const hit =
        (t.ticket_code || '').toLowerCase().includes(q) ||
        (t.customer_name || '').toLowerCase().includes(q) ||
        (t.subject || '').toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q)
      if (!hit) return false
    }
    return true
  })

  useEffect(() => {
    if (initialSelectedId) {
      setStatusFilter('Todos')
      setPriorityFilter('Todas')
      setSearch('')
      setSelectedId(initialSelectedId)
    }
  }, [initialSelectedId])

  const selected = filtered.find((t) => t.id === selectedId) || filtered[0] || null

  useEffect(() => {
    if (selected) {
      setDraftReply(selected.final_reply || selected.suggested_reply || '')
      setCategoryAccurate(
        selected.ai_category_accurate !== null && selected.ai_category_accurate !== undefined
          ? selected.ai_category_accurate
          : true
      )
    }
  }, [selected?.id, selected?.final_reply, selected?.status])

  useEffect(() => {
    setFeedback(null)
  }, [selected?.id])

  const handleReview = async (action) => {
    if (!selected) return
    if (!draftReply.trim()) {
      setFeedback({
        type: 'error',
        text: 'La respuesta no puede quedar vacía antes de enviar.',
      })
      return
    }
    setSaving(true)
    setFeedback(null)
    try {
      const updated = await api.reviewTicket(selected.id, {
        action,
        final_reply: draftReply.trim(),
        reviewed_by: reviewerName.trim() || 'Agente de Soporte',
        ai_category_accurate: categoryAccurate,
      })
      onTicketUpdated(updated)
      const label =
        action === 'approved'
          ? 'Respuesta aprobada sin cambios y enviada al cliente.'
          : action === 'edited'
            ? 'Respuesta editada y enviada al cliente.'
            : 'Borrador IA descartado y respuesta manual registrada.'
      setFeedback({ type: 'success', text: label })
    } catch (err) {
      setFeedback({ type: 'error', text: `Error: ${err.message}` })
    } finally {
      setSaving(false)
    }
  }

  const isEdited = selected && draftReply.trim() !== (selected.suggested_reply || '').trim()

  return (
    <div className="space-y-5">
      {/* Header + Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-ink text-balance">
            Bandeja de Revisión Humana (Human-in-the-Loop)
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Supervisá la clasificación IA, aprobá o editá los borradores y alimentá las métricas de precisión del sistema.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.75}
            />
            <input
              aria-label="Buscar ticket o cliente"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar ticket o cliente..."
              className="w-56 rounded-lg border border-line bg-surface py-2 pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
          </div>
          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
          >
            <option value="Todos">Todos los estados</option>
            <option value="Pendiente de revisión">Pendiente de revisión</option>
            <option value="Aprobado y enviado">Aprobado y enviado</option>
            <option value="Editado y enviado">Editado y enviado</option>
            <option value="Descartado">Descartado</option>
          </select>
          <select
            aria-label="Filtrar por prioridad"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
          >
            <option value="Todas">Todas las prioridades</option>
            <option value="Alta">Prioridad Alta</option>
            <option value="Media">Prioridad Media</option>
            <option value="Baja">Prioridad Baja</option>
          </select>
        </div>
      </div>

      {/* Master-Detail Layout */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left List */}
        <div className="xl:col-span-4 space-y-2.5 xl:max-h-[740px] xl:overflow-y-auto xl:pr-1">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line-strong bg-surface p-8 text-center text-xs text-ink-muted">
              No hay consultas que coincidan con los filtros actuales.
            </div>
          ) : (
            filtered.map((t) => {
              const active = selected?.id === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-accent bg-accent-soft/50 ring-1 ring-accent/20'
                      : t?.prompt_injection_suspected
                        ? 'border-rose-200 border-l-2 border-l-rose-500 bg-rose-50/30 hover:border-rose-300 hover:bg-rose-50/50'
                        : 'border-line bg-surface hover:border-line-strong hover:bg-subtle/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold tabular-nums text-accent-ink">
                      {t.ticket_code}
                    </span>
                    <StatusBadge status={t.status} />
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-ink line-clamp-1">
                    {t.subject}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-secondary">
                    <span>{t.customer_name}</span>
                    <span className="text-ink-muted">·</span>
                    <span className="inline-flex items-center gap-1">
                      <CategoryIcon category={t.category} className="h-3 w-3 text-accent" />
                      {t.category}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <PriorityBadge priority={t.priority} />
                    <SlaBadge ticket={t} />
                    <SecurityAlertBadge
                      suspected={t?.prompt_injection_suspected}
                      flags={t?.security_flags}
                    />
                  </div>
                </button>
              )
            })
          )}
        </div>

        {/* Right Detail Panel */}
        <div className="xl:col-span-8">
          {!selected ? (
            <div className="surface-card p-12 text-center text-sm text-ink-muted">
              Seleccioná una consulta de la lista para revisarla.
            </div>
          ) : (
            <div className="surface-card fade-in p-6 space-y-5">
              {/* Top header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-rail px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#F5F4F0]">
                      {selected.ticket_code}
                    </span>
                    <StatusBadge status={selected.status} />
                    <PriorityBadge priority={selected.priority} />
                    <SentimentBadge sentiment={selected.sentiment} />
                    <SecurityAlertBadge
                      suspected={selected?.prompt_injection_suspected}
                      flags={selected?.security_flags}
                    />
                  </div>
                  <h3 className="mt-2.5 text-lg font-bold tracking-tight text-ink">
                    {selected.subject}
                  </h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.75} />
                      {selected.customer_name} ({selected.customer_email})
                    </span>
                    <ChannelTag channel={selected.channel} />
                    <SlaBadge ticket={selected} />
                  </div>
                </div>

                {selected.alert_triggered && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-800">
                    <AlertTriangle className="h-3.5 w-3.5 text-rose-600" strokeWidth={1.75} />
                    Alerta n8n ({selected.n8n_status})
                  </div>
                )}
              </div>

              {/* Security Alert Banner (OWASP LLM01) */}
              <SecurityAlertBanner ticket={selected} />

              {/* Customer message */}
              <div className="rounded-lg border border-line bg-subtle p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Mensaje Original del Cliente
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">
                  {selected.message}
                </p>
              </div>

              {/* AI Analysis Summary */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="rounded-lg border border-line bg-surface p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Categoría &amp; Depto
                  </div>
                  <div className="mt-1.5">
                    <CategoryBadge category={selected.category} />
                  </div>
                  <div className="mt-1 text-xs text-ink-secondary">{selected.department}</div>
                </div>

                <div className="rounded-lg border border-line bg-surface p-3.5 md:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      Resumen IA
                    </span>
                    <span className="font-mono text-[11px] font-medium tabular-nums text-accent-ink">
                      {selected.ai_provider} ({Math.round((selected.ai_confidence ?? 0) * 100)}%)
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {selected.summary}
                  </p>
                </div>
              </div>

              {/* RAG Sources */}
              {(selected.rag_sources || []).length > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-accent-line bg-accent-soft/60 px-3.5 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-accent-ink">
                    <BookOpenCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                    Base de Conocimiento (RAG) usada:
                  </span>
                  {(selected.rag_sources || []).map((src) => (
                    <span
                      key={src}
                      className="rounded-md border border-accent-line bg-surface px-2 py-0.5 text-xs font-medium text-accent-ink"
                    >
                      {src}
                    </span>
                  ))}
                </div>
              )}

              {/* Human-in-the-Loop Editor */}
              <div className="space-y-3 rounded-xl border border-line bg-subtle/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="agent-draft-reply"
                    className="flex items-center gap-1.5 text-xs font-semibold text-ink"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
                    Respuesta Sugerida por IA (Editable antes de enviar)
                  </label>
                  <div className="flex items-center gap-2 text-xs">
                    <UserCheck className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.75} />
                    <input
                      aria-label="Nombre del agente revisor"
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      className="w-36 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                      placeholder="Tu nombre"
                    />
                  </div>
                </div>

                <textarea
                  id="agent-draft-reply"
                  rows={6}
                  value={draftReply}
                  onChange={(e) => setDraftReply(e.target.value)}
                  className="input-field p-3.5 leading-relaxed"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-secondary">
                    <input
                      type="checkbox"
                      checked={categoryAccurate}
                      onChange={(e) => setCategoryAccurate(e.target.checked)}
                      className="h-4 w-4 rounded border-line-strong accent-accent focus:ring-accent"
                    />
                    La clasificación IA (categoría y prioridad) fue precisa
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleReview('rejected')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:bg-subtle hover:text-ink disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5 text-rose-600" strokeWidth={1.75} />
                      Descartar IA
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleReview('edited')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 transition-colors hover:bg-sky-100 disabled:opacity-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {isEdited ? 'Guardar edición y enviar' : 'Enviar como editado'}
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleReview('approved')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Aprobar sin cambios
                    </button>
                  </div>
                </div>

                {feedback && (
                  <div
                    role={feedback.type === 'error' ? 'alert' : 'status'}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                      feedback.type === 'error'
                        ? 'border-rose-200 bg-rose-50 text-rose-800'
                        : 'border-accent-line bg-accent-soft text-accent-ink'
                    }`}
                  >
                    {feedback.text}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
