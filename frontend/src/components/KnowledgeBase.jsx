import { useState } from 'react'
import { BookOpen, Plus, Tag, Trash2 } from 'lucide-react'
import { api } from '../api'
import { CategoryBadge } from './Badges'

const EMPTY_ARTICLE = {
  title: '',
  category: 'Logística',
  keywords: '',
  content: '',
}

export default function KnowledgeBase({ articles = [], onRefresh }) {
  const [form, setForm] = useState(EMPTY_ARTICLE)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      title: form.title.trim(),
      category: form.category,
      keywords: form.keywords.trim(),
      content: form.content.trim(),
    }
    if (!payload.title || !payload.keywords || !payload.content) {
      setError('Completá título, palabras clave y contenido antes de guardar.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await api.createKnowledge(payload)
      setForm(EMPTY_ARTICLE)
      onRefresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    setDeletingId(id)
    setError(null)
    try {
      await api.deleteKnowledge(id)
      onRefresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-ink text-balance">
          Base de Conocimiento de la Empresa
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Cada consulta nueva recupera automáticamente las políticas relevantes de aquí para que la IA redacte respuestas precisas y alineadas a tus reglas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Policies list */}
        <div className="xl:col-span-7 space-y-3">
          {articles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line-strong bg-surface p-10 text-center text-sm text-ink-muted">
              No hay políticas cargadas todavía. Agregá una desde el formulario para habilitar el Mini-RAG.
            </div>
          ) : (
            articles.map((art) => {
              const kwList = (art.keywords || '')
                .split(',')
                .map((kw) => kw.trim())
                .filter(Boolean)
              return (
                <div
                  key={art.id}
                  className="surface-card p-5 transition-colors hover:border-line-strong"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CategoryBadge category={art.category} />
                      <h3 className="mt-2 flex items-center gap-2 text-base font-bold tracking-tight text-ink">
                        <BookOpen className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} />
                        {art.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === art.id}
                      onClick={() => handleDelete(art.id)}
                      title="Eliminar política"
                      aria-label={`Eliminar política ${art.title}`}
                      className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{art.content}</p>

                  {kwList.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.75} />
                      {kwList.map((kw, idx) => (
                        <span
                          key={`${art.id}-${kw}-${idx}`}
                          className="rounded-md border border-line bg-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-ink-secondary"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Add new policy form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 xl:sticky xl:top-6 h-fit surface-card p-6 space-y-4"
        >
          <div className="border-b border-line pb-3">
            <h3 className="flex items-center gap-2 text-base font-bold tracking-tight text-ink">
              <Plus className="h-4 w-4 text-accent" strokeWidth={1.75} />
              Agregar Nueva Política RAG
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Probalo en vivo: agregá una regla nueva (ej. envíos internacionales o garantía extendida) y luego enviá una consulta relacionada.
            </p>
          </div>

          <div>
            <label htmlFor="kb-title" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
              Título
            </label>
            <input
              id="kb-title"
              required
              minLength={3}
              maxLength={160}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ej: Política de Garantía Extendida"
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="kb-category" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
              Categoría
            </label>
            <select
              id="kb-category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            >
              <option value="Logística">Logística</option>
              <option value="Facturación">Facturación</option>
              <option value="Devoluciones">Devoluciones</option>
              <option value="Soporte Técnico">Soporte Técnico</option>
              <option value="Ventas">Ventas</option>
              <option value="Atención General">Atención General</option>
            </select>
          </div>

          <div>
            <label htmlFor="kb-keywords" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
              Palabras clave (separadas por coma)
            </label>
            <input
              id="kb-keywords"
              required
              minLength={2}
              maxLength={300}
              value={form.keywords}
              onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              placeholder="garantia, seguro, cobertura, falla, meses"
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="kb-content" className="mb-1.5 block text-xs font-semibold text-ink-secondary">
              Regla / Contenido oficial
            </label>
            <textarea
              id="kb-content"
              required
              minLength={15}
              maxLength={3000}
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Describí plazos, condiciones y beneficios que la IA debe citar..."
              className="input-field leading-relaxed"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            {saving ? 'Guardando...' : 'Guardar Política'}
          </button>
        </form>
      </div>
    </div>
  )
}
