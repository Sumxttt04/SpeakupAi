import { createClient } from '@/lib/supabase'

// lib/streaks.ts — XP, streak, and level logic
// Call recordSession() after every practice session to update the database

export const XP_VALUES = {
  complete_session: 10,   // finish any session
  perfect_grammar:  15,   // 0 errors in session
  daily_challenge:  25,   // complete daily challenge
  vocabulary_quiz:  20,   // complete vocab session
  seven_day_streak: 50,   // milestone bonus (7, 14, 30 days)
}

export const LEVELS = [
  { level: 1, name: 'Beginner',  minXP: 0    },
  { level: 2, name: 'Explorer',  minXP: 100  },
  { level: 3, name: 'Speaker',   minXP: 300  },
  { level: 4, name: 'Fluent',    minXP: 700  },
  { level: 5, name: 'Master',    minXP: 1500 },
] as const

export type LevelInfo = (typeof LEVELS)[number]

export function getLevel(totalXP: number): LevelInfo {
  let cur: LevelInfo = LEVELS[0]
  for (const lvl of LEVELS) { if (totalXP >= lvl.minXP) cur = lvl }
  return cur
}

export function getLevelProgress(totalXP: number): number {
  const cur  = getLevel(totalXP)
  const next = LEVELS.find(l => l.level === cur.level + 1)
  if (!next) return 100
  return Math.round(((totalXP - cur.minXP) / (next.minXP - cur.minXP)) * 100)
}

export async function recordSession(userId: string, xpEarned: number) {
  const supabase  = createClient()
  const today     = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

  const { data } = await supabase
    .from('user_streaks').select('*').eq('user_id', userId).single()

  if (!data) {
    await supabase.from('user_streaks').insert({
      user_id: userId, current_streak: 1, longest_streak: 1,
      total_xp: xpEarned, level: 1, last_active: today,
    })
    return { streak: 1, totalXP: xpEarned, levelUp: false }
  }

  let newStreak = data.current_streak
  if (data.last_active === yesterday) newStreak += 1
  else if (data.last_active !== today) newStreak = 1

  const bonus   = [7, 14, 30].includes(newStreak) ? XP_VALUES.seven_day_streak : 0
  const newXP   = data.total_xp + xpEarned + bonus
  const levelUp = getLevel(newXP).level > getLevel(data.total_xp).level

  await supabase.from('user_streaks').update({
    current_streak: newStreak,
    longest_streak: Math.max(newStreak, data.longest_streak),
    total_xp:       newXP,
    level:          getLevel(newXP).level,
    last_active:    today,
  }).eq('user_id', userId)

  return { streak: newStreak, totalXP: newXP, levelUp }
}
