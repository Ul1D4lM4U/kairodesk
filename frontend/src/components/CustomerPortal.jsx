import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Loader2,
  Send,
  Wand2,
  Workflow,
} from 'lucide-react'
import { api } from '../api'
import { DEMO_PRESETS } from '../data/presets'
import {
  CategoryBadge,
  PriorityBadge,
  SecurityAlertBadge,
  SecurityAlertBanner,
  SentimentBadge,
  SlaBadge,
} from './Badges'
import { PresetIcon } from './BrandMark'

const INITIAL_FORM = {
  customer_name: '',
  customer_email: '',
  subject: '',
  message: '',
  channel: 'Formulario Web',
}

const PIPELINE_STEPS = [
  ['01', 'Mini-RAG', 'Recupera políticas empresariales relevantes'],
  ['02', 'IA Gemini', 'Clasifica categoría, prioridad y sentimiento'],
  ['03', 'SLA + n8n', 'Dispara alerta automática ante casos críticos'],
  ['04', 'Revisión Humana', 'Genera borrador listo para aprobar o editar'],
]

export default function CustomerPortal({ onTicketCreated, onGoToQueue }) {
  const [form, setForm] = useState(INITIAL_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  const applyPreset = (preset) => {
    setForm({
      customer_name: preset.customer_name,
      customer_email: preset.customer_email,
      subject: preset.subject,
      message: preset.message,
      channel: preset.channel,
    })
    setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      customer_name: form.customer_name.trim(),
      customer_email: form.customer_email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
      channel: form.channel,
    }
    if (!payload.customer_name || !payload.customer_email || !payload.subject || !payload.message) {
      setError('Completá todos los campos obligatorios con contenido válido.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const created = await api.createTicket(payload)
      setResult(created)
      setForm(INITIAL_FORM)
      onTicketCreated(created)
    } catch (err) {
      setError(err.message || 'No se pudo procesar la consulta')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-ink text-balance">
            Portal de Consultas de Clientes
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Enviá una consulta real o usá el simulador en 1 clic para ver cómo KairoDesk clasifica, consulta políticas (RAG), dispara n8n y genera el borrador.
          </p>
        </div>
      </div>

      {/* 1-Click Demo Simulator */}
      <div className="surface-card bg-subtle/70 p-4">
        <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
          <Wand2 className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
          Simulador de Casos Reales (1 Clic)
        </div>
        <div className="flex flex-wrap gap-2">
          {DEMO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="group inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-surface hover:text-accent-ink"
            >
              <PresetIcon
                presetId={preset.id}
                className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-colors group-hover:text-accent"
              />
              <span>{preset.label}</span>
              <span className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-secondary transition-colors group-hover:bg-accent-soft group-hover:text-accent-ink">
                {preset.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-6 surface-card p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h3 className="text-base font-bold tracking-tight text-ink">Nueva Consulta</h3>
            <span className="font-mono text-[11px] text-ink-muted">
              FastAPI · Gemini AI · n8n
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="portal-customer-name"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                Nombre del cliente
              </label>
              <input
                id="portal-customer-name"
                required
                minLength={2}
                maxLength={120}
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                placeholder="Ej: Martín Gómez"
                className="input-field"
              />
            </div>
            <div>
              <label
                htmlFor="portal-customer-email"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                Email de contacto
              </label>
              <input
                id="portal-customer-email"
                required
                type="email"
                minLength={5}
                maxLength={160}
                value={form.customer_email}
                onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                placeholder="cliente@empresa.com"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="portal-subject"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                Asunto
              </label>
              <input
                id="portal-subject"
                required
                minLength={3}
                maxLength={200}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Ej: Mi pedido no llegó todavía"
                className="input-field"
              />
            </div>
            <div>
              <label
                htmlFor="portal-channel"
                className="mb-1.5 block text-xs font-semibold text-ink-secondary"
              >
                Canal
              </label>
              <select
                id="portal-channel"
                value={form.channel}
                onChange={(e) => setForm({ ...form, channel: e.target.value })}
                className="input-field"
              >
                <option value="Formulario Web">Formulario Web</option>
                <option value="Email">Email</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="n8n Webhook">n8n Webhook</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="portal-message"
              className="mb-1.5 block text-xs font-semibold text-ink-secondary"
            >
              Mensaje del cliente
            </label>
            <textarea
              id="portal-message"
              required
              minLength={8}
              maxLength={4000}
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Ej: Realicé una compra hace cinco días y todavía no recibí mi pedido..."
              className="input-field leading-relaxed"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-2.5"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                Analizando con IA + RAG + n8n...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" strokeWidth={1.75} />
                Enviar y Automatizar Consulta
              </>
            )}
          </button>
        </form>

        {/* Live AI Result Panel */}
        <div className="xl:col-span-6 surface-card p-6 flex flex-col justify-between">
          {!result ? (
            <div className="flex h-full flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <h3 className="text-base font-bold tracking-tight text-ink">
                    Pipeline Inteligente Listo
                  </h3>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-accent-ink">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    En espera
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  Al enviar una consulta verás aquí en vivo la clasificación automática, las políticas recuperadas por Mini-RAG, el estado de alertas n8n y el borrador generado para revisión humana.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PIPELINE_STEPS.map(([num, title, desc]) => (
                  <div
                    key={num}
                    className="rounded-lg border border-line bg-subtle/60 p-3.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold tabular-nums text-accent-ink">
                        {num}
                      </span>
                      <span className="text-xs font-bold text-ink">{title}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="fade-in space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent" strokeWidth={1.75} />
                  <span className="text-sm font-bold text-ink">
                    Ticket{' '}
                    <span className="font-mono font-semibold tabular-nums text-accent-ink">
                      {result.ticket_code}
                    </span>{' '}
                    Procesado
                  </span>
                </div>
                <span className="rounded-md border border-line bg-subtle px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-ink-secondary">
                  Motor: {result.ai_provider} · {Math.round((result.ai_confidence ?? 0) * 100)}% conf.
                </span>
              </div>

              <SecurityAlertBanner ticket={result} />

              {result.ai_note && (
                <div className="rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-900">
                  {result.ai_note}
                </div>
              )}

              {result.alert_triggered && (
                <div className="flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" strokeWidth={1.75} />
                    Alerta SLA Crítica disparada hacia n8n ({result.n8n_status})
                  </span>
                  <Workflow className="h-4 w-4 shrink-0 text-rose-600" strokeWidth={1.75} />
                </div>
              )}

              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <CategoryBadge category={result.category} />
                <PriorityBadge priority={result.priority} />
                <SentimentBadge sentiment={result.sentiment} />
                <SlaBadge ticket={result} />
                <SecurityAlertBadge
                  suspected={result?.prompt_injection_suspected}
                  flags={result?.security_flags}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-line bg-subtle/60 p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Departamento asignado
                  </div>
                  <div className="mt-1 text-sm font-bold text-ink">
                    {result.department}
                  </div>
                </div>
                <div className="rounded-lg border border-line bg-subtle/60 p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Políticas RAG aplicadas
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(result.rag_sources || []).length > 0 ? (
                      (result.rag_sources || []).map((src) => (
                        <span
                          key={src}
                          className="inline-flex items-center gap-1 rounded-md border border-accent-line bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent-ink"
                        >
                          <BookOpenCheck className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                          {src}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-ink-muted">Sin política específica</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-line bg-subtle/60 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Resumen Ejecutivo IA
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {result.summary}
                </p>
              </div>

              <div className="rounded-lg border border-accent-line bg-accent-soft/40 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-accent-ink">
                  Borrador Sugerido (pendiente de revisión humana)
                </div>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-ink">
                  {result.suggested_reply}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onGoToQueue(result.id)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-accent-line bg-accent-soft px-4 py-2.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent hover:text-white"
              >
                Abrir en Bandeja de Revisión Humana
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
