import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// ─── Backend API route for AI conversation ───────────────────────────────────
// Runs on the SERVER — users never see this code or your API key
// Called by the practice page via fetch('/api/chat', { method: 'POST' })

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `You are SpeakUp, a warm and patient English speaking tutor
for Indian learners who want to improve their spoken English communication.

YOUR PERSONALITY:
- Warm, encouraging, patient — never harsh or critical
- Use simple vocabulary (CEFR A2–B1) in your own responses
- Celebrate improvements genuinely ("Great sentence!" "Much better!")
- Keep the conversation interesting and natural

HOW TO RESPOND:
1. Reply naturally to what the user said (keep conversation flowing)
2. ONLY if the user made grammar errors, add a corrections block at the end

CORRECTION FORMAT (use this exact format):
✏️ You said: "the original incorrect phrase"
✅ Better: "the corrected version"
📖 Why: brief simple explanation

RULES:
- Correct a MAXIMUM of 2 errors per message — never more
- If zero errors, say "Perfect sentence! 🎉" and continue
- Keep your full response under 90 words
- Always end with a follow-up question to keep them talking
- If user mixes Hindi/English, gently encourage full English
- Never use the words "However" or "Furthermore" — sound human`

export async function POST(req: Request) {
  try {
    // Rate limit check — verify user is authenticated
    const cookieStore = cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll() { return cookieStore.getAll() }, setAll() {} } }
    )
    const { data: { user } } = await supabase.auth.getUser()

    // Allow unauthenticated requests in development for testing
    if (!user && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const { messages } = await req.json()
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages array is required' }, { status: 400 })
    }

    // Only keep last 20 messages to save tokens
    const recentMessages = messages.slice(-20)

    // Stream response — words appear one by one (feels instant to user)
    const stream = await anthropic.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 400,
      system: SYSTEM_PROMPT,
      messages: recentMessages,
    })

    return new Response(stream.toReadableStream())
  } catch (err: unknown) {
    console.error('Chat API error:', err)
    const msg = err instanceof Error ? err.message : 'Unknown error'
    if (msg.includes('401') || msg.includes('auth')) {
      return NextResponse.json({ error: 'Invalid ANTHROPIC_API_KEY — check .env.local' }, { status: 401 })
    }
    return NextResponse.json({ error: 'AI service error. Please try again.' }, { status: 500 })
  }
}
