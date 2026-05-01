import { useState, useEffect } from 'react'
import { getCheckins } from '../api'
import CheckIn from './CheckIn'
import Report from './Report'

function fmt(iso, type = 'date') {
  const d = new Date(iso)
  if (type === 'date') return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  if (type === 'time') return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  if (type === 'full') return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

function StatCard({ value, label, accent }) {
  return (
    <div className="rounded-3xl p-5 flex flex-col gap-1 fade-up"
      style={{ background: 'rgba(255,255,255,0.72)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}>
      <p className="text-3xl font-bold" style={{ color: accent || 'var(--primary)' }}>{value}</p>
      <p className="text-xs font-medium" style={{ color: 'var(--text-2)' }}>{label}</p>
    </div>
  )
}

function CheckInCard({ checkin, index, total, expanded, onToggle }) {
  return (
    <div className="rounded-2xl overflow-hidden fade-up transition-all"
      style={{ background: 'rgba(255,255,255,0.72)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)', animationDelay: `${index * 0.06}s` }}>

      <button className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-white/50 transition"
        onClick={onToggle}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm"
            style={{ background: 'var(--primary-lt)', color: 'var(--primary)' }}>
            {total - index}
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{fmt(checkin.date, 'full')}</p>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              {fmt(checkin.date, 'time')} · {checkin.messages.length} messages
            </p>
          </div>
        </div>
        <span className="text-xs transition-transform duration-200" style={{ color: 'var(--muted)', transform: expanded ? 'rotate(180deg)' : 'none' }}>
          ▼
        </span>
      </button>

      {expanded && (
        <div className="px-5 pb-5 border-t space-y-3 pt-4" style={{ borderColor: 'var(--border)' }}>
          <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
            {checkin.messages.map((m, j) => (
              <div key={j} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className="max-w-xs text-xs leading-relaxed px-3.5 py-2.5 rounded-xl"
                  style={m.role === 'user' ? {
                    background: 'var(--primary)',
                    color: '#fff',
                    borderBottomRightRadius: 4,
                  } : {
                    background: 'var(--primary-lt)',
                    color: 'var(--text)',
                    borderBottomLeftRadius: 4,
                  }}>
                  {m.content}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function Dashboard({ user, onLogout }) {
  const [checkins, setCheckins]       = useState([])
  const [showCheckin, setShowCheckin] = useState(false)
  const [showReport, setShowReport]   = useState(false)
  const [expanded, setExpanded]       = useState(null)

  const load = () => getCheckins().then(setCheckins)
  useEffect(() => { load() }, [])

  const handleComplete = () => { setShowCheckin(false); load() }
  const toggle = id => setExpanded(e => e === id ? null : id)

  const lastDate = checkins.length > 0 ? fmt(checkins[checkins.length - 1].date) : null

  return (
    <div className="min-h-screen relative overflow-x-hidden">

      {/* Ambient blobs */}
      <div className="orb w-96 h-96 bg-purple-200/30 -top-32 -right-32 fixed" />
      <div className="orb w-72 h-72 bg-green-100/30 bottom-0 left-0 fixed" />

      {/* ── Nav ──────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-10 px-4"
        style={{ background: 'rgba(244,241,251,0.80)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-xl mx-auto flex items-center justify-between py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #a594d4, #7fb685)' }}>
              <span className="text-white" style={{ fontSize: 10 }}>✦</span>
            </div>
            <span className="font-bold text-base" style={{ color: 'var(--text)' }}>Mira</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm" style={{ color: 'var(--text-2)' }}>Hi, {user.name} 👋</span>
            <button onClick={onLogout}
              className="text-xs rounded-xl px-3 py-1.5 font-medium transition hover:opacity-80"
              style={{ background: 'var(--primary-lt)', color: 'var(--primary)' }}>
              Reset
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-xl mx-auto px-4 py-6 space-y-5 relative z-10">

        {/* ── Hero card ────────────────────────────────────────── */}
        <div className="rounded-3xl p-6 relative overflow-hidden fade-up"
          style={{
            background: 'linear-gradient(135deg, #8b7cc8 0%, #6b5ca5 50%, #5a8f6a 100%)',
            boxShadow: '0 12px 40px rgba(139,124,200,0.30)',
          }}>
          {/* Card inner orb */}
          <div className="absolute w-48 h-48 rounded-full top-[-40px] right-[-40px] opacity-20"
            style={{ background: 'radial-gradient(circle, #fff 0%, transparent 70%)' }} />
          <div className="absolute w-32 h-32 rounded-full bottom-[-20px] left-[40%] opacity-10"
            style={{ background: 'radial-gradient(circle, #fff 0%, transparent 70%)' }} />

          <p className="text-purple-200 text-xs font-semibold uppercase tracking-widest mb-1">Medication</p>
          <p className="text-white text-xl font-bold mb-4">{user.medication}</p>

          <div className="flex items-center gap-2 mb-6">
            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">👨‍⚕️</div>
            <p className="text-purple-100 text-sm">Dr. {user.doctor_name} · {user.doctor_email}</p>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setShowCheckin(true)}
              className="flex-1 font-semibold rounded-2xl py-3 text-sm transition hover:opacity-90 active:scale-[0.98]"
              style={{ background: 'rgba(255,255,255,0.95)', color: 'var(--primary)', boxShadow: '0 4px 16px rgba(0,0,0,0.12)' }}>
              ✦ Check in with Mira
            </button>
            <button
              onClick={() => setShowReport(true)}
              disabled={checkins.length === 0}
              className="flex-1 font-semibold rounded-2xl py-3 text-sm transition disabled:opacity-40 hover:opacity-90 active:scale-[0.98]"
              style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)' }}>
              📋 Generate Report
            </button>
          </div>
        </div>

        {/* ── Stats ────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4">
          <StatCard value={checkins.length} label="Check-ins completed" />
          <StatCard value={lastDate || '—'} label="Last check-in" accent="var(--sage)" />
        </div>

        {/* ── History ──────────────────────────────────────────── */}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest mb-3 px-1"
            style={{ color: 'var(--muted)' }}>
            Check-in History
          </p>

          {checkins.length === 0 ? (
            <div className="rounded-3xl p-10 text-center fade-up"
              style={{ background: 'rgba(255,255,255,0.60)', border: '1px solid var(--border)' }}>
              <p className="text-3xl mb-3">🌱</p>
              <p className="font-semibold text-sm mb-1" style={{ color: 'var(--text)' }}>No check-ins yet</p>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Your history will appear here after your first check-in
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {[...checkins].reverse().map((ci, i) => (
                <CheckInCard
                  key={ci.id}
                  checkin={ci}
                  index={i}
                  total={checkins.length}
                  expanded={expanded === ci.id}
                  onToggle={() => toggle(ci.id)}
                />
              ))}
            </div>
          )}
        </div>

        <p className="text-center text-xs pb-6" style={{ color: 'var(--muted)' }}>
          Mira is a supportive companion, not a substitute for professional medical care.
        </p>
      </div>

      {showCheckin && <CheckIn onClose={() => setShowCheckin(false)} onComplete={handleComplete} />}
      {showReport  && <Report  checkinCount={checkins.length} onClose={() => setShowReport(false)} />}
    </div>
  )
}
