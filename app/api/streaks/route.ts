import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { getLevel } from '@/lib/streaks'

// GET  /api/streaks — get current user's streak data
// POST /api/streaks — update streak after a session

export async function GET() {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll() { return cookieStore.getAll() }, setAll() {} } }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data } = await supabase
      .from('user_streaks')
      .select('*')
      .eq('user_id', user.id)
      .single()

    const levelInfo = getLevel(data?.total_xp || 0)
    return NextResponse.json({ streak: data, levelInfo })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch streak' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll() { return cookieStore.getAll() }, setAll() {} } }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { xpEarned = 10 } = await req.json()
    const today     = new Date().toISOString().split('T')[0]
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

    const { data: current } = await supabase
      .from('user_streaks')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!current) {
      const newData = { user_id: user.id, current_streak: 1, longest_streak: 1, total_xp: xpEarned, level: 1, last_active: today }
      await supabase.from('user_streaks').insert(newData)
      return NextResponse.json({ streak: 1, totalXP: xpEarned, levelUp: false })
    }

    let newStreak = current.current_streak
    if (current.last_active === yesterday) newStreak += 1
    else if (current.last_active !== today)  newStreak = 1

    const newXP     = current.total_xp + xpEarned
    const levelUp   = getLevel(newXP).level > getLevel(current.total_xp).level
    const bonus     = [7, 14, 30].includes(newStreak) ? 50 : 0

    await supabase.from('user_streaks').update({
      current_streak: newStreak,
      longest_streak: Math.max(newStreak, current.longest_streak),
      total_xp:       newXP + bonus,
      level:          getLevel(newXP + bonus).level,
      last_active:    today,
    }).eq('user_id', user.id)

    return NextResponse.json({ streak: newStreak, totalXP: newXP + bonus, levelUp, bonus })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to update streak' }, { status: 500 })
  }
}
