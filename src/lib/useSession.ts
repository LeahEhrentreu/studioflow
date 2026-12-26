import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabaseClient'

// Tracks who is logged in. isLoading is true until Supabase gives the first answer
export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Runs once at startup, and again on every login and logout
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setIsLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return { session, isLoading }
}
