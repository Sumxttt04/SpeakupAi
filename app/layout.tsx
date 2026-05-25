import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SpeakUp — English Speaking Practice',
  description: 'AI-powered English speaking practice. Real conversations, grammar correction, vocabulary, and progress tracking.',
  keywords: 'English speaking practice, AI English tutor, grammar correction, vocabulary builder',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
