'use client'

import Link from 'next/link'

type Tab = 'home' | 'practice' | 'vocabulary' | 'progress'
type Props = { active: Tab }

const TABS = [
  { id: 'home'       as Tab, href: '/dashboard',  emoji: '🏠', label: 'Home'     },
  { id: 'practice'   as Tab, href: '/practice',   emoji: '💬', label: 'Practice' },
  { id: 'vocabulary' as Tab, href: '/vocabulary', emoji: '📚', label: 'Vocab'    },
  { id: 'progress'   as Tab, href: '/progress',   emoji: '📊', label: 'Progress' },
]

export function BottomNav({ active }: Props) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 z-50">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {TABS.map(tab => (
          <Link key={tab.id} href={tab.href}
            className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-colors ${
              active === tab.id ? 'text-brand-600' : 'text-gray-400 hover:text-gray-600'
            }`}>
            <span className="text-xl">{tab.emoji}</span>
            <span className={`text-xs font-medium ${active === tab.id ? 'text-brand-600' : 'text-gray-400'}`}>
              {tab.label}
            </span>
            {active === tab.id && <div className="w-1 h-1 rounded-full bg-brand-600" />}
          </Link>
        ))}
      </div>
    </nav>
  )
}
