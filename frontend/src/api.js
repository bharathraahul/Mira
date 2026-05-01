const BASE = 'http://localhost:8000'

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || 'Request failed')
  }
  return res.json()
}

export const getUser        = ()           => req('/user').catch(() => null)
export const setupUser      = (data)       => req('/setup', { method: 'POST', body: JSON.stringify(data) })
export const startCheckin   = ()           => req('/checkin/start', { method: 'POST' })
export const sendMessage    = (session_id, message) =>
  req('/checkin/message', { method: 'POST', body: JSON.stringify({ session_id, message }) })
export const getCheckins    = ()           => req('/checkins')
export const generateReport = ()           => req('/report/generate', { method: 'POST' })
