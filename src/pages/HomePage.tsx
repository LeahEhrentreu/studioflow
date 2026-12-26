import { useEffect, useState } from 'react'
import { ClientsSection } from '../components/ClientsSection'
import { supabase } from '../lib/supabaseClient'

interface Studio {
  id: string
  name: string
}

export function HomePage() {
  const [studio, setStudio] = useState<Studio | null>(null)
  const [message, setMessage] = useState('טוען...')

  useEffect(() => {
    // No filter needed: RLS returns only the studio of the logged-in user
    supabase
      .from('studios')
      .select('id, name')
      .then(({ data, error }) => {
        if (error) setMessage('טעינת הסטודיו נכשלה')
        else if (data.length === 0) setMessage('החשבון עוד לא משויך לסטודיו')
        else setStudio(data[0])
      })
  }, [])

  return (
    <main className="page">
      <header className="toolbar">
        <h1>{studio?.name ?? message}</h1>
        <button type="button" className="secondary" onClick={() => supabase.auth.signOut()}>
          התנתקות
        </button>
      </header>
      {studio && <ClientsSection studioId={studio.id} />}
    </main>
  )
}
