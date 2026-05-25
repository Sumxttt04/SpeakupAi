// lib/speech.ts
// Voice input (speech-to-text) and voice output (text-to-speech)
// Uses the browser's FREE built-in Web Speech API
// Works in Chrome, Edge, Safari — no API key, no cost

declare global {
  interface Window {
    SpeechRecognition:       new () => SpeechRecognitionInstance
    webkitSpeechRecognition: new () => SpeechRecognitionInstance
  }
}
interface SpeechRecognitionInstance {
  lang: string; continuous: boolean; interimResults: boolean
  onresult: ((e: SpeechRecognitionEvent) => void) | null
  onend:    (() => void) | null
  onerror:  ((e: SpeechErrorEvent) => void) | null
  start(): void; stop(): void; abort(): void
}
interface SpeechRecognitionEvent {
  resultIndex: number
  results: { length: number; [i: number]: { isFinal: boolean; 0: { transcript: string } } }
}
interface SpeechErrorEvent { error: string }

export function isSpeechSupported(): boolean {
  if (typeof window === 'undefined') return false
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window
}

// Start microphone → call onResult with live text → call onEnd when done
// Returns recognition instance so caller can stop it manually
export function startListening(
  onResult: (text: string, isFinal: boolean) => void,
  onEnd: () => void
): SpeechRecognitionInstance | null {
  if (!isSpeechSupported()) return null
  const SpeechRec   = window.SpeechRecognition || window.webkitSpeechRecognition
  const recognition = new SpeechRec()
  recognition.lang            = 'en-IN'  // Indian English accent support
  recognition.continuous      = false
  recognition.interimResults  = true     // show words live as spoken
  recognition.onresult = (e: SpeechRecognitionEvent) => {
    let text = '', isFinal = false
    for (let i = e.resultIndex; i < e.results.length; i++) {
      text    += e.results[i][0].transcript
      isFinal  = e.results[i].isFinal || isFinal
    }
    onResult(text, isFinal)
  }
  recognition.onend   = onEnd
  recognition.onerror = (e: SpeechErrorEvent) => {
    console.error('Speech error:', e.error)
    onEnd()
  }
  recognition.start()
  return recognition
}

// Read text aloud — use for AI responses so user hears correct English
export function speakText(text: string, onEnd?: () => void): void {
  if (typeof window === 'undefined') return
  speechSynthesis.cancel()
  const clean     = text.replace(/[✏️✅📖🎉😊]/g, '').replace(/\n/g, ' ').trim()
  if (!clean) return
  const utterance = new SpeechSynthesisUtterance(clean)
  utterance.lang  = 'en-US'
  utterance.rate  = 0.88   // slightly slower for learners
  utterance.pitch = 1.0
  if (onEnd) utterance.onend = onEnd
  speechSynthesis.speak(utterance)
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined') return
  speechSynthesis.cancel()
}
