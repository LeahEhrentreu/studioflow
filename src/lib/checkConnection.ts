// Returns true if Supabase answers and accepts our key
export async function checkConnection(): Promise<boolean> {
  const url = `${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`
  const headers = { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY }

  try {
    const response = await fetch(url, { headers })
    return response.ok
  } catch {
    return false
  }
}
