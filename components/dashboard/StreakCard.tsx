'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { getLevel, getLevelProgress } from '@/lib/streaks'

export function StreakCard() {
  const [streak,   setStreak]   = useState(0)
  const [xp,       setXp]       = useState(0)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }
      const { data } = await supabase
        .from('user_streaks').select('*').eq('user_id', user.id).single()
      if (data) { setStreak(data.current_streak); setXp(data.total_xp) }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="h-28 bg-gray-100 rounded-2xl animate-pulse mb-6" />

  const level    = getLevel(xp)
  const progress = getLevelProgress(xp)

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{streak >= 3 ? '🔥' : '✨'}</span>
          <div>
            <p className="text-2xl font-semibold text-gray-900">{streak}</p>
            <p className="text-xs text-gray-500">day streak</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-semibold text-brand-600">{xp} XP</p>
          <p className="text-xs text-gray-500">Level {level.level} · {level.name}</p>
        </div>
      </div>
      <div>
        <div className="flex justify-between text-xs text-gray-400 mb-1.5">
          <span>{level.name}</span>
          <span>{progress}% to next level</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-brand-500 rounded-full transition-all duration-700"
            style={{ width: `${progress}%` }} />
        </div>
      </div>
      {streak === 0 && (
        <p className="text-xs text-gray-400 text-center mt-3">Complete a session today to start your streak! 🚀</p>
      )}
      {streak >= 7 && (
        <p className="text-xs text-brand-500 text-center mt-3 font-medium">{streak}-day streak! Keep going! 🔥</p>
      )}
    </div>
  )
}
