import { useEffect, useState } from 'react'
import { checkConnection } from './lib/checkConnection'

function App() {
  const [message, setMessage] = useState('בודק חיבור...')

  // Runs when the page loads
  useEffect(() => {
    checkConnection().then((isConnected) => {
      setMessage(isConnected ? 'מחובר ל-Supabase' : 'החיבור נכשל')
    })
  }, [])

  return (
    <main dir="rtl">
      <h1>StudioFlow</h1>
      <p>{message}</p>
    </main>
  )
}

export default App
