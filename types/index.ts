// types/index.ts — shared TypeScript types used across the app

export type Message = {
  role:    'user' | 'assistant'
  content: string
}

export type Correction = {
  original:    string
  corrected:   string
  explanation: string
}

export type SessionType = 'conversation' | 'challenge' | 'vocabulary'

export type WordStatus = 'new' | 'learning' | 'mastered'

export type Level = {
  level: number
  name:  string
  minXP: number
}

export type StreakData = {
  current_streak: number
  longest_streak: number
  total_xp:       number
  level:          number
  last_active:    string | null
}

export type VocabWord = {
  id:              string
  word:            string
  phonetic:        string
  definition:      string
  example:         string
  type:            string
  hindi:           string
}
