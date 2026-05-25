'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { MicButton } from '@/components/practice/MicButton'
import { GrammarFeedback } from '@/components/practice/GrammarFeedback'
import { speakText } from '@/lib/speech'
import { parseCorrections } from '@/lib/parseCorrections'
import { recordSession, XP_VALUES } from '@/lib/streaks'

type Message = { role: 'user' | 'assistant'; content: string }

const CHALLENGE_PROMPT = `Today's speaking challenge for the user: describe their morning routine in English for 60 seconds. Start by encouraging them to begin, then respond naturally as they speak.`

export default function PracticePage() {
  const searchParams = useSearchParams()
  const mode = searchParams.get('mode')

  const [messages, setMessages] = useState<Message[]>([{
    role: 'assistant',
    content: mode === 'challenge'
      ? "Hello! Ready for today's speaking challenge? 🎯 Tell me about your morning routine — what do you do from the moment you wake up? Speak freely, I'm listening!"
      : "Hello! I'm your English tutor 😊 How are you today? Tell me something about yourself — your name, where you're from, or what you do!",
  }])
  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(false)
  const [corrections, setCorrections] = useState<ReturnType<typeof parseCorrections>>([])
  const [sessionStart]            = useState(Date.now())
  const [errorsTotal, setErrorsTotal] = useState(0)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Save session when user leaves page
  useEffect(() => {
    return () => { saveSession() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages])

  const saveSession = useCallback(async () => {
    if (messages.length <= 1) return
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const duration = Math.round((Date.now() - sessionStart) / 1000)
    const score    = Math.max(0, 100 - errorsTotal * 10)
    const xpEarned = errorsTotal === 0 ? XP_VALUES.perfect_grammar : XP_VALUES.complete_session
    await supabase.from('practice_sessions').insert({
      user_id: user.id,
      session_type: mode === 'challenge' ? 'challenge' : 'conversation',
      messages,
      errors_found: errorsTotal,
      score,
      duration_secs: duration,
    })
    await recordSession(user.id, xpEarned)
  }, [messages, sessionStart, errorsTotal, mode])

  async function sendMessage(text?: string) {
    const msg = (text || input).trim()
    if (!msg || loading) return
    const userMsg: Message = { role: 'user', content: msg }
    const history = [...messages, userMsg]
    setMessages(history)
    setInput('')
    setLoading(true)
    setCorrections([])
    setMessages(prev => [...prev, { role: 'assistant', content: '' }])

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      })
      if (!res.ok) throw new Error(`${res.status}`)

      const reader  = res.body!.getReader()
      const decoder = new TextDecoder()
      let aiText    = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        for (const line of chunk.split('\n')) {
          if (line.startsWith('data: ')) {
            try {
              const d = JSON.parse(line.slice(6))
              if (d.type === 'content_block_delta') {
                aiText += d.delta?.text || ''
                setMessages(prev => {
                  const u = [...prev]
                  u[u.length - 1] = { role: 'assistant', content: aiText }
                  return u
                })
              }
            } catch { /* incomplete chunk */ }
          }
        }
      }

      if (autoSpeak && aiText) speakText(aiText)
      const found = parseCorrections(aiText)
      if (found.length > 0) {
        setCorrections(found)
        setErrorsTotal(t => t + found.length)
      }
    } catch (err) {
      setMessages(prev => {
        const u = [...prev]
        u[u.length - 1] = { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }
        return u
      })
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="text-gray-400 hover:text-gray-600 text-xl leading-none" aria-label="Back">←</Link>
          <div>
            <h1 className="font-semibold text-gray-900 text-sm">{mode === 'challenge' ? "Today's challenge" : 'Practice conversation'}</h1>
            <p className="text-xs text-gray-400">AI English tutor is ready</p>
          </div>
        </div>
        <button onClick={() => setAutoSpeak(v => !v)}
          className={`text-xs px-3 py-1 rounded-full border transition-colors ${autoSpeak ? 'bg-brand-100 border-brand-200 text-brand-700' : 'bg-white border-gray-200 text-gray-400'}`}>
          {autoSpeak ? '🔊 On' : '🔇 Off'}
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex animate-fade-in ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs flex-shrink-0 mr-2 mt-1">🎤</div>
            )}
            <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-brand-600 text-white rounded-br-sm'
                : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
            }`}>
              {msg.role === 'assistant' && !msg.content && loading
                ? <span className="flex gap-1">{[0,150,300].map(d => <span key={d} className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: `${d}ms` }} />)}</span>
                : <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Grammar feedback */}
      {corrections.length > 0 && (
        <GrammarFeedback corrections={corrections} onClose={() => setCorrections([])} />
      )}

      {/* Input */}
      <div className="bg-white border-t border-gray-200 p-4 flex-shrink-0">
        <div className="flex flex-col items-center gap-3 max-w-lg mx-auto">
          <MicButton onTranscript={text => sendMessage(text)} disabled={loading} />
          <div className="flex items-center gap-3 w-full">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">or type below</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>
          <div className="flex gap-2 w-full">
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder="Type your message in English…" disabled={loading}
              className="flex-1 border border-gray-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:opacity-50" />
            <button onClick={() => sendMessage()} disabled={loading || !input.trim()}
              className="bg-brand-600 text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-brand-700 disabled:opacity-40 transition-colors flex-shrink-0">
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
