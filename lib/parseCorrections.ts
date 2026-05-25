// lib/parseCorrections.ts
// Parses grammar correction blocks from AI response text
// The AI marks corrections with ✏️ ✅ 📖 — we detect and extract them here

export type Correction = {
  original:    string  // what the user said incorrectly
  corrected:   string  // the better version
  explanation: string  // why it is better (simple English)
}

export function parseCorrections(aiResponse: string): Correction[] {
  const corrections: Correction[] = []
  const lines   = aiResponse.split('\n')
  let current: Partial<Correction> = {}

  for (const line of lines) {
    const t = line.trim()
    if (t.includes('✏️')) {
      current.original    = t.replace(/✏️\s*(You said:)?\s*/i, '').replace(/^[""]|[""]$/g, '').trim()
    }
    if (t.includes('✅')) {
      current.corrected   = t.replace(/✅\s*(Better:)?\s*/i, '').replace(/^[""]|[""]$/g, '').trim()
    }
    if (t.includes('📖')) {
      current.explanation = t.replace(/📖\s*(Why:)?\s*/i, '').trim()
      if (current.original && current.corrected && current.explanation) {
        corrections.push(current as Correction)
      }
      current = {}
    }
  }
  return corrections
}

export function stripCorrections(text: string): string {
  return text.split('\n')
    .filter(line => !line.includes('✏️') && !line.includes('✅') && !line.includes('📖'))
    .join('\n').trim()
}
