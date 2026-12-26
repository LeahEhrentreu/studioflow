import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export function HomePage() {
  const [title, setTitle] = useState('טוען...')

  useEffect(() => {
    // No filter needed: RLS returns only the studio of the logged-in user
    supabase
      .from('studios')
      .select('name')
      .then(({ data, error }) => {
        if (error) setTitle('טעינת הסטודיו נכשלה')
        else if (data.length === 0) setTitle('החשבון עוד לא משויך לסטודיו')
        else setTitle(data[0].name)
      })
  }, [])

  return (
    <main className="page">
      <h1>{title}</h1>
      <button type="button" onClick={() => supabase.auth.signOut()}>
        התנתקות
      </button>
    </main>
  )
}
