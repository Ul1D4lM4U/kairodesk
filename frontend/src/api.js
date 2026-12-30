const API_BASE = import.meta.env.VITE_API_URL || ''

async function request(path, options = {}) {
  const { headers, signal, ...rest } = options
  const requestSignal =
    signal ?? (typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined)
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    signal: requestSignal,
    headers: {
      'Content-Type': 'application/json',
      ...(headers || {}),
    },
  })

  if (!res.ok) {
    let detail = `Error HTTP ${res.status}`
    try {
      const err = await res.json()
      if (Array.isArray(err.detail)) {
        detail = err.detail.map((item) => item?.msg || JSON.stringify(item)).join('; ')
      } else if (typeof err.detail === 'string' && err.detail.trim()) {
        detail = err.detail
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(detail)
  }

  if (res.status === 204) return null
  return res.json()
}

export const api = {
  getHealth: () => request('/api/health'),
  getTickets: (params = {}) => {
    const query = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'Todos' && v !== 'Todas') query.set(k, v)
    })
    const qs = query.toString()
    return request(`/api/tickets${qs ? `?${qs}` : ''}`)
  },
  createTicket: (payload) =>
    request('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  reviewTicket: (ticketId, payload) =>
    request(`/api/tickets/${ticketId}/review`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getAnalytics: () => request('/api/analytics'),
  getKnowledge: () => request('/api/knowledge'),
  createKnowledge: (payload) =>
    request('/api/knowledge', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteKnowledge: (id) =>
    request(`/api/knowledge/${id}`, {
      method: 'DELETE',
    }),
}
