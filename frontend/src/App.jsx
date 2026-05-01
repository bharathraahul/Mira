import { useState, useEffect } from 'react'
import { getUser } from './api'
import Setup from './components/Setup'
import Dashboard from './components/Dashboard'

export default function App() {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getUser().then(u => { setUser(u); setLoading(false) })
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-violet-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-violet-400 animate-pulse" />
          <p className="text-violet-400 text-sm font-medium">Loading Mira…</p>
        </div>
      </div>
    )
  }

  return user
    ? <Dashboard user={user} onLogout={() => setUser(null)} />
    : <Setup onSetup={setUser} />
}
