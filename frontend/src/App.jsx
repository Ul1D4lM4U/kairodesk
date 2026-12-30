import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { api } from './api'
import AgentQueue from './components/AgentQueue'
import AnalyticsDashboard from './components/AnalyticsDashboard'
import CustomerPortal from './components/CustomerPortal'
import KnowledgeBase from './components/KnowledgeBase'
import Sidebar from './components/Sidebar'

export default function App() {
  const [activeTab, setActiveTab] = useState('portal')
  const [tickets, setTickets] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [knowledge, setKnowledge] = useState([])
  const [selectedTicketId, setSelectedTicketId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState(null)
  const refreshSeqRef = useRef(0)

  const refreshAll = useCallback(async () => {
    const seq = ++refreshSeqRef.current
    try {
      const [tks, stats, kb] = await Promise.all([
        api.getTickets(),
        api.getAnalytics(),
        api.getKnowledge(),
      ])
      if (seq !== refreshSeqRef.current) return
      setTickets(Array.isArray(tks) ? tks : [])
      setAnalytics(stats || null)
      setKnowledge(Array.isArray(kb) ? kb : [])
      setApiError(null)
    } catch (err) {
      if (seq !== refreshSeqRef.current) return
      setApiError(err.message || 'No se pudo conectar con el backend FastAPI.')
    } finally {
      if (seq === refreshSeqRef.current) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    refreshAll()
  }, [refreshAll])

  const handleTicketCreated = (created) => {
    if (created?.id) {
      setTickets((prev) => [created, ...prev.filter((t) => t.id !== created.id)])
    }
    refreshAll()
  }

  const handleTicketUpdated = (updated) => {
    if (updated?.id) {
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
    }
    refreshAll()
  }

  const handleSelectTab = (tab) => {
    if (tab !== 'queue') {
      setSelectedTicketId(null)
    }
    setActiveTab(tab)
  }

  const handleGoToQueue = (ticketId) => {
    setSelectedTicketId(ticketId)
    setActiveTab('queue')
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink lg:flex-row">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        pendingCount={analytics?.pending_review || 0}
        urgentCount={analytics?.urgent_alerts || 0}
        systemStatus={analytics?.system_status}
        isOnline={!apiError && Boolean(analytics?.system_status)}
      />

      <main className="flex-1 overflow-y-auto p-5 sm:p-8 lg:px-10 lg:py-9">
        <div className="mx-auto max-w-7xl space-y-6">
          {apiError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 border-l-2 border-l-rose-600 bg-rose-50/80 px-4 py-3 text-xs font-medium text-rose-800"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" strokeWidth={1.75} />
                <span>
                  No se pudo conectar con la API ({apiError}). Verificá que el backend FastAPI esté activo y accesible.
                </span>
              </div>
              <button
                type="button"
                onClick={refreshAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-surface px-3 py-1.5 text-xs font-semibold text-rose-800 transition-colors duration-150 hover:bg-rose-100/70"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                Reintentar
              </button>
            </div>
          )}

          {loading ? (
            <div
              role="status"
              aria-live="polite"
              className="flex h-64 flex-col items-center justify-center gap-3 text-sm text-ink-muted"
            >
              <span
                aria-hidden="true"
                className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-accent"
              />
              <span>Inicializando KairoDesk…</span>
            </div>
          ) : (
            <div key={activeTab} className="fade-in">
              {activeTab === 'portal' && (
                <CustomerPortal
                  onTicketCreated={handleTicketCreated}
                  onGoToQueue={handleGoToQueue}
                />
              )}
              {activeTab === 'queue' && (
                <AgentQueue
                  tickets={tickets}
                  initialSelectedId={selectedTicketId}
                  onTicketUpdated={handleTicketUpdated}
                />
              )}
              {activeTab === 'analytics' && (
                <AnalyticsDashboard analytics={analytics} />
              )}
              {activeTab === 'knowledge' && (
                <KnowledgeBase articles={knowledge} onRefresh={refreshAll} />
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
