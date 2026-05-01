import { useState } from 'react'
import { setupUser } from '../api'

const fields = [
  { name: 'name',         label: 'Your name',         placeholder: 'e.g. Alex',            type: 'text'  },
  { name: 'medication',   label: 'Current medication', placeholder: 'e.g. Sertraline 50mg', type: 'text'  },
  { name: 'doctor_name',  label: "Doctor's name",      placeholder: 'e.g. Dr. Smith',       type: 'text'  },
  { name: 'doctor_email', label: "Doctor's email",     placeholder: 'doctor@clinic.com',    type: 'email' },
]

export default function Setup({ onSetup }) {
  const [form, setForm]       = useState({ name: '', medication: '', doctor_name: '', doctor_email: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await setupUser(form)
      onSetup(res.user)
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">

      {/* Soft background orbs */}
      <div className="orb w-96 h-96 bg-purple-200/50 -top-24 -left-24" />
      <div className="orb w-80 h-80 bg-green-100/60 bottom-0 right-0" />
      <div className="orb w-64 h-64 bg-indigo-100/40 top-1/2 left-1/2 -translate-x-1/2" />

      <div className="relative z-10 w-full max-w-md fade-up">

        {/* Logo mark */}
        <div className="flex flex-col items-center mb-10">
          <div style={{
            background: 'linear-gradient(135deg, #a594d4 0%, #7fb685 100%)',
            boxShadow: '0 8px 32px rgba(139,124,200,0.30)',
          }} className="w-16 h-16 rounded-[20px] flex items-center justify-center mb-5">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="5" fill="white" opacity="0.9"/>
              <circle cx="14" cy="5"  r="2.5" fill="white" opacity="0.5"/>
              <circle cx="14" cy="23" r="2.5" fill="white" opacity="0.5"/>
              <circle cx="5"  cy="14" r="2.5" fill="white" opacity="0.5"/>
              <circle cx="23" cy="14" r="2.5" fill="white" opacity="0.5"/>
            </svg>
          </div>
          <h1 style={{ color: 'var(--text)' }} className="text-3xl font-bold tracking-tight">Mira</h1>
          <p style={{ color: 'var(--text-2)' }} className="text-sm mt-2 text-center leading-relaxed max-w-xs">
            Your gentle AI companion between doctor visits
          </p>
        </div>

        {/* Card */}
        <div className="glass rounded-3xl p-8" style={{ boxShadow: 'var(--shadow-lg)' }}>
          <form onSubmit={submit} className="flex flex-col gap-5">
            {fields.map((field, i) => (
              <div key={field.name} className="fade-up" style={{ animationDelay: `${i * 0.07}s` }}>
                <label style={{ color: 'var(--text-2)', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.04em' }}
                  className="block mb-2 uppercase tracking-wide">
                  {field.label}
                </label>
                <input
                  name={field.name}
                  type={field.type}
                  value={form[field.name]}
                  onChange={handle}
                  required
                  placeholder={field.placeholder}
                  style={{
                    background: 'rgba(248,246,255,0.8)',
                    border: '1.5px solid var(--border)',
                    color: 'var(--text)',
                    transition: 'all 0.2s',
                  }}
                  onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(139,124,200,0.12)' }}
                  onBlur={e  => { e.target.style.borderColor = 'var(--border)';  e.target.style.boxShadow = 'none' }}
                  className="w-full rounded-2xl px-4 py-3 text-sm outline-none placeholder:text-gray-300"
                />
              </div>
            ))}

            {error && (
              <p className="text-sm text-center rounded-xl py-2 px-4"
                style={{ color: '#c97b7b', background: '#fdf2f2' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                background: loading
                  ? 'var(--muted)'
                  : 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dk) 100%)',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(139,124,200,0.35)',
                transition: 'all 0.2s',
              }}
              className="mt-2 text-white font-semibold rounded-2xl py-3.5 text-sm disabled:opacity-60 hover:opacity-90 active:scale-[0.98]"
            >
              {loading ? 'Setting up…' : 'Begin your journey →'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: 'var(--muted)' }}>
          Your data stays private and is never shared without your consent.
        </p>
      </div>
    </div>
  )
}
