'use client'

import { useState, useRef } from 'react'
import { startListening, isSpeechSupported } from '@/lib/speech'

type Props = {
  onTranscript: (text: string) => void
  disabled?:    boolean
}

export function MicButton({ onTranscript, disabled }: Props) {
  const [recording, setRecording] = useState(false)
  const [liveText,  setLiveText]  = useState('')
  const recRef = useRef<ReturnType<typeof startListening>>(null)

  function toggle() {
    if (recording) {
      recRef.current?.stop()
      setRecording(false)
      setLiveText('')
      return
    }
    if (!isSpeechSupported()) {
      alert('Voice input requires Chrome or Edge browser.')
      return
    }
    setRecording(true)
    recRef.current = startListening(
      (text, isFinal) => {
        setLiveText(text)
        if (isFinal && text.trim()) {
          onTranscript(text.trim())
          setLiveText('')
          setRecording(false)
        }
      },
      () => { setRecording(false); setLiveText('') }
    )
  }

  return (
    <div className="flex flex-col items-center gap-2">
      {liveText && (
        <div className="bg-brand-50 border border-brand-200 rounded-xl px-4 py-2 text-sm text-brand-700 text-center max-w-xs animate-fade-in">
          {liveText}
        </div>
      )}
      <button onClick={toggle} disabled={disabled}
        aria-label={recording ? 'Stop recording' : 'Start speaking'}
        className={[
          'w-16 h-16 rounded-full flex items-center justify-center',
          'text-white text-2xl transition-all duration-200 select-none',
          recording
            ? 'bg-red-500 ring-4 ring-red-100 scale-110 animate-pulse-ring'
            : 'bg-brand-600 hover:bg-brand-700 hover:scale-105 active:scale-95',
          'disabled:opacity-40 disabled:cursor-not-allowed',
        ].join(' ')}>
        {recording ? '⏹' : '🎤'}
      </button>
      <p className="text-xs text-gray-400">
        {recording ? 'Listening… tap to stop' : 'Tap mic to speak'}
      </p>
    </div>
  )
}
