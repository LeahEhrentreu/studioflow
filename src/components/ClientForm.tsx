import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Client, ClientInput } from '../lib/clients'
import { validateClient } from '../lib/validateClient'
import type { ClientErrors } from '../lib/validateClient'

interface ClientFormProps {
  client?: Client // Missing when adding a new client
  onSave: (input: ClientInput) => Promise<void>
  onCancel: () => void
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} className="error field-error" role="alert">{message}</p> : null
}

export function ClientForm({ client, onSave, onCancel }: ClientFormProps) {
  const [name, setName] = useState(client?.name ?? '')
  const [phone, setPhone] = useState(client?.phone ?? '')
  const [email, setEmail] = useState(client?.email ?? '')
  const [notes, setNotes] = useState(client?.notes ?? '')
  const [fieldErrors, setFieldErrors] = useState<ClientErrors>({})
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  // Hides the message as soon as the field is being corrected
  function clearFieldError(field: keyof ClientErrors) {
    setFieldErrors((errors) => ({ ...errors, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    // Empty optional fields are stored as null
    const input: ClientInput = {
      name: name.trim(),
      phone: phone.trim() || null,
      email: email.trim() || null,
      notes: notes.trim() || null,
    }

    const errors = validateClient(input)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setError('')
    setIsSaving(true)
    try {
      await onSave(input)
    } catch {
      setError('השמירה נכשלה. הפרטים עדיין כאן, נסי שוב')
      setIsSaving(false)
    }
  }

  return (
    // noValidate: show our messages under the fields, not the browser popups
    <form className="form" onSubmit={handleSubmit} noValidate>
      <h2>{client ? 'עריכת לקוח' : 'לקוח חדש'}</h2>

      <label htmlFor="client-name">שם</label>
      <input
        id="client-name"
        required
        value={name}
        onChange={(event) => {
          setName(event.target.value)
          clearFieldError('name')
        }}
        aria-invalid={Boolean(fieldErrors.name)}
        aria-describedby="client-name-error"
      />
      <FieldError id="client-name-error" message={fieldErrors.name} />

      <label htmlFor="client-phone">טלפון</label>
      <input
        id="client-phone"
        type="tel"
        dir="ltr"
        value={phone}
        onChange={(event) => {
          setPhone(event.target.value)
          clearFieldError('phone')
        }}
        aria-invalid={Boolean(fieldErrors.phone)}
        aria-describedby="client-phone-error"
      />
      <FieldError id="client-phone-error" message={fieldErrors.phone} />

      <label htmlFor="client-email">אימייל</label>
      <input
        id="client-email"
        type="email"
        dir="ltr"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value)
          clearFieldError('email')
        }}
        aria-invalid={Boolean(fieldErrors.email)}
        aria-describedby="client-email-error"
      />
      <FieldError id="client-email-error" message={fieldErrors.email} />

      <label htmlFor="client-notes">הערות</label>
      <textarea
        id="client-notes"
        rows={3}
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
      />

      {error && <p className="error" role="alert">{error}</p>}

      <div className="actions">
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'שומרת...' : 'שמירה'}
        </button>
        <button type="button" className="secondary" onClick={onCancel} disabled={isSaving}>
          ביטול
        </button>
      </div>
    </form>
  )
}
