import { createBrowserClient } from '@supabase/ssr'

// lib/supabase.ts — browser-side Supabase client
// Use this in all 'use client' components and pages
// Keys are read from .env.local automatically

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// TypeScript types matching your database tables
export type PracticeSession = {
  id:           string
  user_id:      string
  session_type: 'conversation' | 'challenge' | 'vocabulary'
  messages:     ChatMessage[]
  errors_found: number
  score:        number
  duration_secs:number
  created_at:   string
}

export type ChatMessage = {
  role:    'user' | 'assistant'
  content: string
}

export type VocabularyWord = {
  id:              string
  user_id:         string
  word:            string
  definition:      string | null
  status:          'new' | 'learning' | 'mastered'
  correct_count:   number
  incorrect_count: number
  created_at:      string
}

export type UserStreak = {
  user_id:        string
  current_streak: number
  longest_streak: number
  total_xp:       number
  level:          number
  last_active:    string | null
}
