import { useState, useEffect, useRef } from 'react'
import { startCheckin, sendMessage } from '../api'

function TypingBubble() {
  return (
    <div className="flex items-end gap-2.5 fade-up">
      <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: 'linear-gradient(135deg, #a594d4, #7fb685)' }}>
        <span className="text-white" style={{ fontSize: 11 }}>✦</span>
      </div>
      <div className="flex gap-1.5 items-center px-4 py-3.5 rounded-2xl rounded-bl-md"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
        {[0,1,2].map(i => (
          <span key={i} className="typing-dot" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  )
}

function Bubble({ role, content }) {
  const isUser = role === 'user'
  return (
    <div className={`flex items-end gap-2.5 fade-up ${isUser ? 'flex-row-reverse' : ''}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #a594d4, #7fb685)' }}>
          <span className="text-white" style={{ fontSize: 11 }}>✦</span>
        </div>
      )}
      <div
        className="max-w-xs sm:max-w-sm text-sm leading-relaxed px-4 py-3 rounded-2xl"
        style={isUser ? {
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dk) 100%)',
          color: '#fff',
          borderBottomRightRadius: 4,
          boxShadow: '0 4px 16px rgba(139,124,200,0.25)',
        } : {
          background: 'var(--surface)',
          color: 'var(--text)',
          border: '1px solid var(--border)',
          borderBottomLeftRadius: 4,
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}
      >
        {content}
      </div>
    </div>
  )
}

export default function CheckIn({ onClose, onComplete }) {
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages]   = useState([])
  const [input, setInput]         = useState('')
  const [typing, setTyping]       = useState(false)
  const [done, setDone]           = useState(false)
  const [starting, setStarting]   = useState(true)
  const [error, setError]         = useState('')
  const bottomRef                 = useRef(null)
  const inputRef                  = useRef(null)

  useEffect(() => {
    startCheckin()
      .then(res => {
        setSessionId(res.session_id)
        setMessages([{ role: 'assistant', content: res.message }])
        setStarting(false)
        setTimeout(() => inputRef.current?.focus(), 100)
      })
      .catch(() => setError('Could not connect to Mira. Is the backend running?'))
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const send = async () => {
    if (!input.trim() || done || typing) return
    const text = input.trim()
    setInput('')
    setMessages(m => [...m, { role: 'user', content: text }])
    setTyping(true)
    setError('')
    try {
      const res = await sendMessage(sessionId, text)
      setTyping(false)
      setMessages(m => [...m, { role: 'assistant', content: res.message }])
      if (res.completed) { setDone(true); setTimeout(onComplete, 2500) }
    } catch {
      setTyping(false)
      setError('Something went wrong. Try again.')
    }
  }

  const handleKey = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <div className="fixed inset-0 flex items-end sm:items-center justify-center z-50 p-4"
      style={{ background: 'rgba(30,24,50,0.45)', backdropFilter: 'blur(8px)' }}>

      <div className="w-full max-w-lg flex flex-col rounded-3xl overflow-hidden fade-up"
        style={{ height: 620, background: 'var(--bg)', boxShadow: 'var(--shadow-lg)' }}>

        {/* ── Header ─────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-5 py-4 flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.80)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #a594d4, #7fb685)', boxShadow: '0 4px 14px rgba(139,124,200,0.30)' }}>
              <span className="text-white" style={{ fontSize: 14 }}>✦</span>
            </div>
            <div>
              <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>Mira</p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                <span className="text-xs" style={{ color: 'var(--text-2)' }}>Here for you</span>
              </div>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition hover:opacity-70"
            style={{ background: 'var(--primary-lt)', color: 'var(--primary)' }}>
            <span className="text-sm leading-none">✕</span>
          </button>
        </div>

        {/* ── Messages ────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 chat-scroll">

          {/* Soft ambient orbs inside chat */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="orb w-48 h-48 bg-purple-100/30 top-20 -right-12" style={{ filter: 'blur(40px)' }} />
            <div className="orb w-40 h-40 bg-green-100/30 bottom-20 -left-8" style={{ filter: 'blur(40px)' }} />
          </div>

          {starting && !error && (
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <div className="w-10 h-10 rounded-2xl animate-pulse"
                style={{ background: 'linear-gradient(135deg, #a594d4, #7fb685)' }} />
              <p className="text-sm" style={{ color: 'var(--muted)' }}>Starting your check-in…</p>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center px-6 py-5 rounded-2xl" style={{ background: '#fdf2f2', color: '#c97b7b' }}>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}

          {messages.map((m, i) => <Bubble key={i} {...m} />)}
          {typing && <TypingBubble />}

          {done && (
            <div className="flex justify-center pt-2 fade-up">
              <span className="text-xs px-5 py-2.5 rounded-full"
                style={{ background: 'var(--sage-lt)', color: 'var(--sage)' }}>
                ✓ Check-in saved — see you next time
              </span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* ── Input ───────────────────────────────────────────── */}
        <div className="px-4 py-4 flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.80)', backdropFilter: 'blur(12px)', borderTop: '1px solid var(--border)' }}>
          <div className="flex items-center gap-3 rounded-2xl px-4 py-2.5 transition"
            style={{ background: 'var(--primary-lt)', border: '1.5px solid transparent' }}
            onFocus={() => {}} >
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={done || starting || !!error}
              placeholder={done ? 'Check-in complete ✓' : 'Share how you\'re feeling…'}
              style={{ background: 'transparent', color: 'var(--text)', flex: 1, outline: 'none', fontSize: '0.875rem' }}
              className="placeholder:text-gray-400"
            />
            <button
              onClick={send}
              disabled={!input.trim() || done || typing}
              style={{
                background: !input.trim() || done || typing
                  ? 'var(--muted)'
                  : 'linear-gradient(135deg, var(--primary), var(--primary-dk))',
                boxShadow: !input.trim() || done || typing ? 'none' : '0 4px 14px rgba(139,124,200,0.35)',
                transition: 'all 0.2s',
              }}
              className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 active:scale-95"
            >
              <span className="text-white text-sm leading-none">↑</span>
            </button>
          </div>
          {error && <p className="text-xs text-center mt-2" style={{ color: '#c97b7b' }}>{error}</p>}
        </div>
      </div>
    </div>
  )
}
