'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { StreakCard } from '@/components/dashboard/StreakCard'
import { BottomNav } from '@/components/dashboard/BottomNav'

const CHALLENGES = [
  { title: 'Describe your morning routine',      desc: 'Speak for 60 seconds about what you do every morning.',        emoji: '☀️' },
  { title: 'Talk about your favourite food',      desc: 'Describe a dish you love — its taste, smell, and where you eat it.', emoji: '🍛' },
  { title: 'Introduce yourself to a stranger',   desc: 'Pretend you just met someone new. Introduce yourself in 5–7 sentences.', emoji: '🤝' },
  { title: 'Describe your city or hometown',     desc: 'Talk about where you live and what makes it special.',          emoji: '🏙️' },
  { title: 'Your biggest goal this year',        desc: 'Talk about one important goal you have and how you plan to achieve it.', emoji: '🎯' },
  { title: 'Explain your favourite hobby',       desc: 'Describe a hobby you enjoy and why it makes you happy.',        emoji: '🎨' },
  { title: 'A memorable day from your past',     desc: 'Share a day that was very important or special to you.',        emoji: '🌟' },
]

export default function DashboardPage() {
  const [userName, setUserName] = useState('there')
  const [greeting, setGreeting] = useState('Good day')
  const [challenge, setChallenge] = useState(CHALLENGES[0])
  const [stats, setStats] = useState({ sessions: 0, words: 0, avgScore: 0 })

  useEffect(() => {
    const h = new Date().getHours()
    if (h < 12) setGreeting('Good morning')
    else if (h < 17) setGreeting('Good afternoon')
    else setGreeting('Good evening')
    setChallenge(CHALLENGES[new Date().getDay() % CHALLENGES.length])

    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      if (user.user_metadata?.full_name) {
        setUserName(user.user_metadata.full_name.split(' ')[0])
      }
      // Load real session stats
      const { data: sessions } = await supabase
        .from('practice_sessions')
        .select('score')
        .eq('user_id', user.id)
      if (sessions && sessions.length > 0) {
        const avg = Math.round(sessions.reduce((a, s) => a + (s.score || 0), 0) / sessions.length)
        setStats(prev => ({ ...prev, sessions: sessions.length, avgScore: avg }))
      }
      const { count } = await supabase
        .from('vocabulary_progress')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('status', 'mastered')
      if (count) setStats(prev => ({ ...prev, words: count }))
    }
    load()
  }, [])

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{greeting}, {userName}! 👋</h1>
            <p className="text-gray-500 text-sm mt-0.5">Ready to practise your English?</p>
          </div>
          <Link href="/profile"
            className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-sm hover:bg-brand-200 transition-colors">
            {userName[0]?.toUpperCase() || 'U'}
          </Link>
        </div>

        {/* Streak + XP */}
        <StreakCard />

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Sessions',  value: stats.sessions.toString(), emoji: '💬' },
            { label: 'Words',     value: stats.words.toString(),    emoji: '📚' },
            { label: 'Avg score', value: stats.avgScore ? `${stats.avgScore}%` : '—', emoji: '⭐' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-gray-200 p-4 text-center">
              <div className="text-lg mb-1">{s.emoji}</div>
              <p className="text-xl font-semibold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Daily challenge */}
        <div className="bg-brand-600 text-white rounded-2xl p-6 mb-6">
          <p className="text-brand-200 text-xs font-medium tracking-wide uppercase mb-2">Today&apos;s challenge · +25 XP</p>
          <div className="flex items-start gap-3">
            <span className="text-3xl flex-shrink-0">{challenge.emoji}</span>
            <div>
              <h2 className="text-lg font-semibold mb-1 leading-snug">{challenge.title}</h2>
              <p className="text-brand-200 text-sm mb-4 leading-relaxed">{challenge.desc}</p>
            </div>
          </div>
          <Link href="/practice?mode=challenge"
            className="inline-block bg-white text-brand-700 font-semibold px-6 py-2.5 rounded-full hover:bg-brand-50 transition-colors text-sm">
            Start challenge →
          </Link>
        </div>

        {/* Practice modes */}
        <h3 className="text-sm font-medium text-gray-700 mb-3">Practice modes</h3>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {[
            { href: '/practice',    emoji: '💬', title: 'Free conversation', sub: 'Chat with your AI tutor' },
            { href: '/vocabulary',  emoji: '📚', title: 'Vocabulary quiz',   sub: '10 words · 5 minutes' },
            { href: '/progress',    emoji: '📊', title: 'My progress',       sub: 'Charts and history' },
            { href: '/practice?mode=pronunciation', emoji: '🔊', title: 'Pronunciation', sub: 'Speak and compare' },
          ].map(m => (
            <Link key={m.href} href={m.href}
              className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-brand-300 transition-colors">
              <div className="text-2xl mb-3">{m.emoji}</div>
              <div className="font-medium text-gray-900 text-sm">{m.title}</div>
              <div className="text-xs text-gray-500 mt-1">{m.sub}</div>
            </Link>
          ))}
        </div>

        {/* Tip */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <p className="text-xs font-medium text-amber-800 mb-1">💡 Tip of the day</p>
          <p className="text-sm text-amber-700">10 minutes of daily practice beats 1 hour once a week. Consistency is everything.</p>
        </div>
      </div>
      <BottomNav active="home" />
    </main>
  )
}
