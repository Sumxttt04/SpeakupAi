'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { BottomNav } from '@/components/dashboard/BottomNav'
import { speakText } from '@/lib/speech'
import { recordSession, XP_VALUES } from '@/lib/streaks'

const WORD_BANK = [
  { word: 'Articulate',   phonetic: '/ɑːrˈtɪk.jʊ.lət/', definition: 'To express thoughts clearly and effectively in speech or writing', example: 'She was very articulate during the job interview.', type: 'adjective', hindi: 'स्पष्टवाद / साफ बोलना' },
  { word: 'Persevere',    phonetic: '/ˌpɜːr.sɪˈvɪər/',  definition: 'To continue doing something despite difficulty or failure',        example: 'You must persevere even when English seems difficult.',  type: 'verb',      hindi: 'डटे रहना / हिम्मत रखना' },
  { word: 'Eloquent',     phonetic: '/ˈel.ə.kwənt/',     definition: 'Fluent and persuasive in speech or writing',                        example: 'His eloquent speech inspired the entire audience.',       type: 'adjective', hindi: 'वाकपटु / प्रभावशाली' },
  { word: 'Fluency',      phonetic: '/ˈfluː.ən.si/',     definition: 'The ability to speak or write a language smoothly and accurately',  example: 'Daily practice will help you achieve fluency in English.', type: 'noun',      hindi: 'धाराप्रवाह बोलने की क्षमता' },
  { word: 'Comprehend',   phonetic: '/ˌkɒm.prɪˈhend/',   definition: 'To understand something fully',                                     example: 'Did you comprehend what the teacher explained?',          type: 'verb',      hindi: 'समझना / ग्रहण करना' },
  { word: 'Confident',    phonetic: '/ˈkɒn.fɪ.dənt/',    definition: 'Feeling sure about your abilities or something positive',           example: 'Be confident when you speak — mistakes are normal.',      type: 'adjective', hindi: 'आत्मविश्वासी / निश्चिंत' },
  { word: 'Pronunciation',phonetic: '/prəˌnʌn.siˈeɪ.ʃən/',definition:'The way a word is spoken',                                          example: 'Good pronunciation helps people understand you clearly.',  type: 'noun',      hindi: 'उच्चारण' },
  { word: 'Vocabulary',   phonetic: '/vəˈkæb.jʊ.lər.i/', definition: 'All the words known and used by a person or language',              example: 'Reading books every day builds your vocabulary.',          type: 'noun',      hindi: 'शब्द भण्डार' },
  { word: 'Grammar',      phonetic: '/ˈɡræm.ər/',         definition: 'The rules about how words are put together in a language',          example: 'Good grammar makes your writing easy to understand.',      type: 'noun',      hindi: 'व्याकरण' },
  { word: 'Communicate',  phonetic: '/kəˈmjuː.nɪ.keɪt/', definition: 'To share or exchange information, news, or ideas',                  example: 'It is important to communicate clearly in the workplace.', type: 'verb',      hindi: 'संवाद करना / बात करना' },
]

export default function VocabularyPage() {
  const [idx, setIdx]           = useState(0)
  const [flipped, setFlipped]   = useState(false)
  const [showHindi, setShowHindi] = useState(false)
  const [known, setKnown]       = useState<number[]>([])
  const [reviewing, setReviewing] = useState<number[]>([])
  const [done, setDone]         = useState(false)

  const word     = WORD_BANK[idx]
  const progress = Math.round((idx / WORD_BANK.length) * 100)

  // Save mastered words to Supabase
  async function saveWord(status: 'mastered' | 'learning') {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('vocabulary_progress').upsert({
      user_id: user.id,
      word: word.word,
      definition: word.definition,
      status,
      correct_count: status === 'mastered' ? 1 : 0,
      incorrect_count: status === 'learning' ? 1 : 0,
    }, { onConflict: 'user_id,word' })
  }

  function advance() {
    setFlipped(false)
    setShowHindi(false)
    if (idx + 1 >= WORD_BANK.length) setDone(true)
    else setIdx(i => i + 1)
  }

  async function handleKnow() {
    setKnown(p => [...p, idx])
    await saveWord('mastered')
    advance()
  }

  async function handleReview() {
    setReviewing(p => [...p, idx])
    await saveWord('learning')
    advance()
  }

  async function handleDoneXP() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) await recordSession(user.id, XP_VALUES.vocabulary_quiz)
  }

  if (done) {
    handleDoneXP()
    return (
      <main className="min-h-screen bg-gray-50 pb-24 flex flex-col items-center justify-center px-4">
        <div className="text-6xl mb-6">🎉</div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Session complete!</h2>
        <p className="text-gray-500 text-sm mb-2">Known: <strong>{known.length}</strong> · To review: <strong>{reviewing.length}</strong></p>
        <p className="text-brand-600 font-semibold text-sm mb-8">+{XP_VALUES.vocabulary_quiz} XP earned!</p>
        <div className="flex gap-3">
          <button onClick={() => { setIdx(0); setDone(false); setKnown([]); setReviewing([]); setFlipped(false) }}
            className="bg-brand-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-brand-700 transition-colors">
            Practice again
          </button>
          <Link href="/dashboard"
            className="border border-gray-200 text-gray-700 px-6 py-2.5 rounded-full text-sm font-medium hover:border-gray-300 transition-colors">
            Back to home
          </Link>
        </div>
        <BottomNav active="vocabulary" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-lg mx-auto px-4 pt-6">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="text-gray-400 hover:text-gray-600 text-xl">←</Link>
          <h1 className="font-semibold text-gray-900">Vocabulary</h1>
          <span className="text-sm text-gray-500">{idx + 1} / {WORD_BANK.length}</span>
        </div>

        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-8">
          <div className="h-full bg-brand-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        {/* Flashcard */}
        <div onClick={() => setFlipped(v => !v)}
          className="bg-white border border-gray-200 rounded-3xl p-8 mb-6 cursor-pointer min-h-64 flex flex-col items-center justify-center text-center hover:border-brand-200 transition-colors select-none">
          {!flipped ? (
            <div className="animate-pop-in">
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-2 font-medium">{word.type}</p>
              <h2 className="text-4xl font-semibold text-gray-900 mb-3">{word.word}</h2>
              <p className="text-gray-400 text-sm mb-4">{word.phonetic}</p>
              <button onClick={e => { e.stopPropagation(); speakText(word.word) }}
                className="bg-brand-50 text-brand-600 px-4 py-1.5 rounded-full text-sm border border-brand-100 hover:bg-brand-100 transition-colors">
                🔊 Hear it
              </button>
              <p className="text-xs text-gray-400 mt-6">Tap card to see definition</p>
            </div>
          ) : (
            <div className="animate-fade-in">
              <p className="text-gray-700 text-base leading-relaxed mb-4">{word.definition}</p>
              <div className="bg-brand-50 rounded-xl px-4 py-3 mb-4">
                <p className="text-xs text-brand-500 mb-1">Example sentence</p>
                <p className="text-sm text-brand-800 italic">&ldquo;{word.example}&rdquo;</p>
              </div>
              {showHindi ? (
                <div className="bg-amber-50 rounded-xl px-4 py-2">
                  <p className="text-xs text-amber-600 mb-0.5">Hindi meaning</p>
                  <p className="text-sm text-amber-800">{word.hindi}</p>
                </div>
              ) : (
                <button onClick={e => { e.stopPropagation(); setShowHindi(true) }}
                  className="text-xs text-gray-400 hover:text-gray-600 underline">
                  Show Hindi meaning
                </button>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={handleReview}
            className="bg-white border border-gray-200 rounded-2xl py-4 text-sm font-medium text-gray-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors">
            🔄 Review again
          </button>
          <button onClick={handleKnow}
            className="bg-white border border-gray-200 rounded-2xl py-4 text-sm font-medium text-gray-600 hover:border-green-200 hover:bg-green-50 hover:text-green-600 transition-colors">
            ✅ I know this
          </button>
        </div>
      </div>
      <BottomNav active="vocabulary" />
    </main>
  )
}
