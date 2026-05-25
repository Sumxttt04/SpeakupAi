# 🎤 SpeakUp — English Speaking & Learning App

A full-stack AI-powered English speaking practice web app built with **Next.js 14**, **Supabase**, and **Claude AI**.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 💬 AI Conversation | Chat with Claude AI tutor — get grammar corrections after every message |
| 🎤 Voice Input | Speak using your microphone (Web Speech API — free, no cost) |
| 🔊 Text-to-Speech | AI responses read aloud so you hear correct English |
| 📚 Vocabulary | Daily flashcards with flip animation, Hindi hints, quiz mode |
| 🔥 Streaks | Daily streak counter + XP system + level progression |
| 🏆 Badges | Achievement badges (First Spark, Week Warrior, Grammar Guru…) |
| 📊 Progress | Weekly score chart, session history, badge collection |
| 📱 Mobile-first | Responsive design, bottom nav, works on all screen sizes |
| 🔒 Auth | Email/password + Google OAuth via Supabase |

---

## 🚀 Quick Start

### Step 1 — Install tools (do this once)

| Tool | Download |
|------|----------|
| Node.js LTS | [nodejs.org](https://nodejs.org) |
| VS Code | [code.visualstudio.com](https://code.visualstudio.com) |
| Git | [git-scm.com](https://git-scm.com) |

### Step 2 — Install dependencies

```bash
npm install
```

### Step 3 — Create your accounts (all free)

1. **Supabase** → [supabase.com](https://supabase.com) → New Project
2. **Anthropic** → [console.anthropic.com](https://console.anthropic.com) → API Keys → Create Key

### Step 4 — Set up environment variables

Copy `.env.example` to `.env.local` and fill in your keys:

```bash
cp .env.example .env.local
```

Then edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
ANTHROPIC_API_KEY=sk-ant-your-key
```

### Step 5 — Set up the database

1. Open your Supabase project
2. Click **SQL Editor** in the left sidebar
3. Open `supabase/schema.sql` from this project
4. Paste the entire contents and click **Run**

### Step 6 — Enable Google Login (optional)

1. Supabase Dashboard → Authentication → Providers → Google → Enable
2. Add your Google OAuth Client ID and Secret
3. Set Redirect URL to: `https://yourproject.supabase.co/auth/v1/callback`

### Step 7 — Run locally

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000) in **Chrome** or **Edge** (required for voice input).

---

## 📁 Project Structure

```
speakup-app/
├── app/                          ← Next.js App Router pages
│   ├── page.tsx                  ← Landing page (/)
│   ├── login/page.tsx            ← Login (/login)
│   ├── signup/page.tsx           ← Signup (/signup)
│   ├── dashboard/page.tsx        ← Dashboard (/dashboard)
│   ├── practice/page.tsx         ← AI Chat (/practice)
│   ├── vocabulary/page.tsx       ← Flashcards (/vocabulary)
│   ├── progress/page.tsx         ← Progress (/progress)
│   └── api/
│       ├── chat/route.ts         ← Claude AI endpoint (POST)
│       ├── sessions/route.ts     ← Practice sessions (GET/POST)
│       ├── streaks/route.ts      ← Streaks & XP (GET/POST)
│       ├── vocabulary/route.ts   ← Vocabulary CRUD (GET/POST)
│       └── challenge/route.ts    ← Daily challenge (GET)
│
├── components/
│   ├── practice/
│   │   ├── MicButton.tsx         ← Microphone button with live preview
│   │   └── GrammarFeedback.tsx   ← Correction cards panel
│   ├── dashboard/
│   │   ├── StreakCard.tsx         ← Streak + XP + level bar
│   │   └── BottomNav.tsx         ← Fixed bottom navigation
│   └── ui/
│       └── Toast.tsx             ← Toast notifications
│
├── lib/
│   ├── supabase.ts               ← Browser Supabase client
│   ├── supabase-server.ts        ← Server Supabase client (API routes)
│   ├── speech.ts                 ← Web Speech API helpers
│   ├── streaks.ts                ← XP + streak logic
│   └── parseCorrections.ts      ← Grammar correction parser
│
├── supabase/
│   └── schema.sql                ← Full database schema (run this in Supabase)
│
├── middleware.ts                 ← Auth protection + route guards
├── .env.example                  ← Template for environment variables
└── README.md                     ← This file
```

---

## 🌐 Deploy to Vercel (same as Trado Journal)

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "feat: SpeakUp app v1"
git remote add origin https://github.com/YOUR_USERNAME/speakup-app.git
git push -u origin main

# 2. Go to vercel.com → New Project → Import your repo
# 3. Add environment variables in Vercel Settings
# 4. Click Deploy → live in 60 seconds
```

---

## 🔑 Environment Variables Reference

| Variable | Where to get it |
|----------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project → Settings → API → anon public |
| `ANTHROPIC_API_KEY` | console.anthropic.com → API Keys → Create Key |

---

## 🔧 Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | Next.js 14 (App Router) | React + routing + API routes in one |
| Styling | Tailwind CSS | Fast utility-first styling |
| AI | Claude API (Anthropic) | Best for grammar and conversation |
| Voice | Web Speech API (browser) | Free, works in Chrome/Edge |
| Database | Supabase PostgreSQL | Free tier, auth included |
| Auth | Supabase Auth | Email + Google OAuth |
| Deployment | Vercel | Free, auto-deploy on git push |

---

## ❓ Troubleshooting

**`node --version` not found**
→ Restart your computer after installing Node.js

**Voice input not working**
→ Use Chrome or Edge browser. Click the mic and allow permission when asked.

**AI chat returns 401 error**
→ Check `ANTHROPIC_API_KEY` in your `.env.local` file. Must start with `sk-ant-`.

**Login not working**
→ Check `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.

**Vercel build fails**
→ Go to Vercel → your project → Deployments → click the failed deployment → View Logs.

**Database query returns empty**
→ Make sure you ran `supabase/schema.sql` in the Supabase SQL Editor.

---

Built with ❤️ using Next.js · Supabase · Claude AI
