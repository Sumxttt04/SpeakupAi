import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// lib/supabase-server.ts — server-side Supabase client
// Use this ONLY in app/api/* routes and Server Components
// (Not in 'use client' files)

export async function createServerSupabaseClient() {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll()              { return cookieStore.getAll() },
        setAll(cookiesToSet)  {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        },
      },
    }
  )
}
