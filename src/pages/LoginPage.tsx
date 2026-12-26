import { useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../lib/supabaseClient'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    // On success useSession notices the login and App switches the screen
    if (error) {
      setError(
        error.code === 'invalid_credentials'
          ? 'האימייל או הסיסמה שגויים'
          : 'ההתחברות נכשלה. נסי שוב בעוד רגע',
      )
    }
    setIsSubmitting(false)
  }

  return (
    <main className="page">
      <h1>StudioFlow</h1>
      <form className="login-form" onSubmit={handleSubmit}>
        <label htmlFor="email">אימייל</label>
        <input
          id="email"
          type="email"
          dir="ltr"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <label htmlFor="password">סיסמה</label>
        <input
          id="password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        {error && <p className="error" role="alert">{error}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'מתחברת...' : 'התחברות'}
        </button>
      </form>
    </main>
  )
}
