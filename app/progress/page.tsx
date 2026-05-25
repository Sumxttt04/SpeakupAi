'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { BottomNav } from '@/components/dashboard/BottomNav'
import { getLevel } from '@/lib/streaks'

const BADGES = [
  { icon: '🔥', name: 'First Spark',    desc: 'First session',     condition: (s: number) => s >= 1 },
  { icon: '📅', name: 'Week Warrior',   desc: '7-day streak',      condition: (_s: number, streak: number) => streak >= 7 },
  { icon: '✏️', name: 'Grammar Guru',   desc: '10 perfect sessions',condition: (_s: number, _st: number, perfect: number) => perfect >= 10 },
  { icon: '📚', name: 'Word Wizard',    desc: '50 words mastered', condition: (_s: number, _st: number, _p: number, words: number) => words >= 50 },
  { icon: '🎤', name: 'Voice Champ',    desc: '20 voice sessions', condition: (s: number) => s >= 20 },
  { icon: '⭐', name: 'Month Master',   desc: '30-day streak',     condition: (_s: number, streak: number) => streak >= 30 },
]

type Stats = {
  sessions: number; streak: number; longestStreak: number
  totalXP: number; level: number; words: number
  perfectSessions: number; avgScore: number
  weekScores: { day: string; score: number; active: boolean }[]
}

export default function ProgressPage() {
  const [stats, setStats] = useState<Stats>({
    sessions: 0, streak: 0, longestStreak: 0, totalXP: 0, level: 1, words: 0,
    perfectSessions: 0, avgScore: 0,
    weekScores: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => ({ day: d, score: 0, active: false }))
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      const [{ data: streakData }, { data: sessions }, { count: wordCount }] = await Promise.all([
        supabase.from('user_streaks').select('*').eq('user_id', user.id).single(),
        supabase.from('practice_sessions').select('score,errors_found,created_at').eq('user_id', user.id),
        supabase.from('vocabulary_progress').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'mastered'),
      ])

      const totalSessions = sessions?.length || 0
      const perfectSessions = sessions?.filter(s => s.errors_found === 0).length || 0
      const avgScore = sessions?.length ? Math.round(sessions.reduce((a, s) => a + (s.score || 0), 0) / sessions.length) : 0

      // Build week scores
      const now = new Date()
      const weekDays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
      const weekScores = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day => {
        const dayIdx = weekDays.indexOf(day)
        const dayDate = new Date(now)
        const diff = (now.getDay() - dayIdx + 7) % 7
        dayDate.setDate(now.getDate() - diff)
        const dateStr = dayDate.toISOString().split('T')[0]
        const daySessions = sessions?.filter(s => s.created_at?.startsWith(dateStr)) || []
        const score = daySessions.length > 0 ? Math.round(daySessions.reduce((a, s) => a + (s.score || 0), 0) / daySessions.length) : 0
        return { day, score, active: daySessions.length > 0 }
      })

      setStats({
        sessions: totalSessions,
        streak: streakData?.current_streak || 0,
        longestStreak: streakData?.longest_streak || 0,
        totalXP: streakData?.total_xp || 0,
        level: streakData?.level || 1,
        words: wordCount || 0,
        perfectSessions,
        avgScore,
        weekScores,
      })
      setLoading(false)
    }
    load()
  }, [])

  const levelInfo = getLevel(stats.totalXP)
  const maxScore  = Math.max(...stats.weekScores.map(w => w.score), 1)

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-6">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="text-gray-400 hover:text-gray-600 text-xl">←</Link>
          <h1 className="font-semibold text-gray-900">My progress</h1>
          <div className="w-8" />
        </div>

        {loading ? (
          <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
        ) : (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { label: 'Total sessions', value: stats.sessions.toString(),    emoji: '💬' },
                { label: 'Total XP',       value: `${stats.totalXP} XP`,       emoji: '⚡' },
                { label: 'Longest streak', value: `${stats.longestStreak}d`,    emoji: '🔥' },
                { label: 'Words mastered', value: stats.words.toString(),       emoji: '📚' },
                { label: 'Avg score',      value: stats.avgScore ? `${stats.avgScore}%` : '—', emoji: '⭐' },
                { label: 'Level',          value: `${stats.level} · ${levelInfo.name}`, emoji: '🏆' },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-2xl border border-gray-200 p-4">
                  <div className="text-xl mb-2">{s.emoji}</div>
                  <p className="text-xl font-semibold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* This week */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
              <h2 className="text-sm font-medium text-gray-900 mb-4">This week — grammar score</h2>
              <div className="flex items-end justify-between gap-2 h-28">
                {stats.weekScores.map(w => (
                  <div key={w.day} className="flex flex-col items-center gap-1.5 flex-1">
                    {w.score > 0 && (
                      <p className="text-xs text-gray-500">{w.score}%</p>
                    )}
                    <div className="w-full rounded-t-lg transition-all"
                      style={{
                        height: w.active ? `${(w.score / maxScore) * 80}px` : '4px',
                        minHeight: '4px',
                        background: w.active ? '#534AB7' : '#e5e7eb',
                      }} />
                    <p className="text-xs text-gray-400">{w.day}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Badges */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
              <h2 className="text-sm font-medium text-gray-900 mb-4">Achievements</h2>
              <div className="grid grid-cols-3 gap-3">
                {BADGES.map(b => {
                  const unlocked = b.condition(stats.sessions, stats.streak, stats.perfectSessions, stats.words)
                  return (
                    <div key={b.name}
                      className={`flex flex-col items-center text-center p-3 rounded-xl border transition-colors ${
                        unlocked ? 'border-brand-200 bg-brand-50' : 'border-gray-200 bg-gray-50 opacity-50'
                      }`}>
                      <span className="text-2xl mb-1">{b.icon}</span>
                      <p className="text-xs font-medium text-gray-900">{b.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5 leading-tight">{b.desc}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            {stats.sessions === 0 && (
              <div className="bg-brand-600 text-white rounded-2xl p-5 text-center">
                <p className="text-xl mb-1">🚀</p>
                <p className="font-semibold mb-1">Start your journey today!</p>
                <p className="text-brand-200 text-sm mb-4">Complete your first session to unlock real progress tracking.</p>
                <Link href="/practice"
                  className="inline-block bg-white text-brand-700 font-semibold px-6 py-2 rounded-full text-sm hover:bg-brand-50 transition-colors">
                  Start practising →
                </Link>
              </div>
            )}
          </>
        )}
      </div>
      <BottomNav active="progress" />
    </main>
  )
}
