import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'

// GET /api/challenge — returns today's speaking challenge (AI generated)
// Challenge is keyed by the date, so it stays the same all day

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function GET(req: Request) {
  try {
    const url   = new URL(req.url)
    const level = url.searchParams.get('level') || '1'
    const day   = new Date().toISOString().split('T')[0]

    const prompt = `Generate ONE English speaking challenge for an Indian English learner.
User level: ${level} (1=beginner, 5=advanced)
Today's date: ${day}

Return ONLY valid JSON with no markdown, no backticks, no extra text:
{
  "title": "short topic name (max 8 words)",
  "instructions": "what the user should do (1-2 sentences)",
  "example_start": "a starter sentence they can use",
  "target_words": ["word1", "word2", "word3"],
  "duration_seconds": 60,
  "xp": 25
}`

    const response = await anthropic.messages.create({
      model:      'claude-haiku-4-5-20251001',
      max_tokens: 200,
      messages:   [{ role: 'user', content: prompt }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const challenge = JSON.parse(text.trim())

    return NextResponse.json({ challenge, date: day })
  } catch (err) {
    console.error('Challenge API error:', err)
    // Fallback challenge if AI fails
    return NextResponse.json({
      challenge: {
        title:           'Describe your morning routine',
        instructions:    'Talk for 60 seconds about what you do every morning from the time you wake up.',
        example_start:   'Every morning, I usually wake up at...',
        target_words:    ['routine', 'usually', 'afterwards'],
        duration_seconds: 60,
        xp:              25,
      },
      date: new Date().toISOString().split('T')[0],
    })
  }
}
