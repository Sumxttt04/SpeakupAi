import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white flex flex-col">
      {/* Navbar */}
      <nav className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎤</span>
          <span className="font-semibold text-gray-900 text-lg">SpeakUp</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Log in</Link>
          <Link href="/signup" className="text-sm bg-brand-600 text-white px-4 py-2 rounded-full hover:bg-brand-700 transition-colors font-medium">Get started free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 text-sm font-medium px-4 py-1.5 rounded-full mb-8 border border-brand-100">
          <span>✨</span> AI-powered English practice
        </div>
        <h1 className="text-4xl md:text-5xl font-semibold text-gray-900 max-w-2xl leading-tight mb-6">
          Speak English with confidence every day
        </h1>
        <p className="text-lg text-gray-500 max-w-xl mb-10 leading-relaxed">
          Practice speaking with your AI tutor, get instant grammar corrections, build vocabulary, and track your improvement — all in one clean app.
        </p>
        <div className="flex items-center gap-4 flex-wrap justify-center">
          <Link href="/signup" className="bg-brand-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-brand-700 transition-colors text-sm">
            Start practising free →
          </Link>
          <Link href="/login" className="border border-gray-200 text-gray-700 px-8 py-3 rounded-full font-medium hover:border-gray-300 transition-colors text-sm">
            Log in
          </Link>
        </div>
        <div className="flex flex-wrap gap-3 justify-center mt-12">
          {['🎤 Voice input', '🤖 AI grammar correction', '📚 Vocabulary builder', '🔥 Daily streaks', '📊 Progress tracking', '🏆 XP & levels'].map(f => (
            <span key={f} className="bg-gray-50 border border-gray-200 text-gray-600 text-sm px-4 py-1.5 rounded-full">{f}</span>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="max-w-4xl mx-auto px-6 pb-20 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: '💬', title: 'AI Conversation', desc: 'Chat with your personal AI English tutor anytime. Get grammar corrections after every message.' },
            { icon: '🎤', title: 'Voice Practice', desc: 'Speak using your microphone. Your AI tutor listens, responds, and reads back in clear English.' },
            { icon: '🔥', title: 'Daily Streaks', desc: 'Practice every day to build a streak. Earn XP, level up, and unlock achievement badges.' },
          ].map(f => (
            <div key={f.title} className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-gray-100 px-6 py-5 text-center">
        <p className="text-xs text-gray-400">Built with Next.js · Supabase · Claude AI &nbsp;·&nbsp; Free to get started</p>
      </footer>
    </main>
  )
}
