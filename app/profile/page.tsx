'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser]     = useState<{ email?: string; name?: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user: u } } = await supabase.auth.getUser()
      if (!u) { router.push('/login'); return }
      setUser({ email: u.email, name: u.user_metadata?.full_name })
      setLoading(false)
    }
    load()
  }, [router])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-brand-600 border-t-transparent animate-spin" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-lg mx-auto pt-8">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/dashboard" className="text-gray-400 hover:text-gray-600 text-xl">←</Link>
          <h1 className="font-semibold text-gray-900 text-lg">Profile</h1>
        </div>

        {/* Avatar */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 rounded-full bg-brand-600 flex items-center justify-center text-white text-3xl font-semibold mb-3">
            {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <h2 className="text-xl font-semibold text-gray-900">{user?.name || 'User'}</h2>
          <p className="text-gray-500 text-sm mt-0.5">{user?.email}</p>
        </div>

        {/* Menu items */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden mb-4">
          {[
            { icon: '📊', label: 'My progress', href: '/progress' },
            { icon: '🏆', label: 'Achievements', href: '/progress' },
            { icon: '📚', label: 'Vocabulary list', href: '/vocabulary' },
          ].map(item => (
            <Link key={item.label} href={item.href}
              className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
              <span className="text-xl">{item.icon}</span>
              <span className="text-sm font-medium text-gray-700">{item.label}</span>
              <span className="ml-auto text-gray-400">›</span>
            </Link>
          ))}
        </div>

        <button onClick={handleLogout}
          className="w-full bg-white border border-red-200 text-red-600 py-3 rounded-2xl text-sm font-medium hover:bg-red-50 transition-colors">
          Sign out
        </button>
      </div>
    </main>
  )
}
