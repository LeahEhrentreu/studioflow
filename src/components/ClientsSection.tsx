import { useEffect, useState } from 'react'
import { createClientRecord, fetchClients, updateClientRecord } from '../lib/clients'
import type { Client, ClientInput } from '../lib/clients'
import { filterClients } from '../lib/filterClients'
import { ClientForm } from './ClientForm'

export function ClientsSection({ studioId }: { studioId: string }) {
  const [clients, setClients] = useState<Client[] | null>(null) // null = not loaded yet
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [showArchived, setShowArchived] = useState(false)
  const [editing, setEditing] = useState<Client | 'new' | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  // Loads at startup, and again whenever reload() is called
  useEffect(() => {
    fetchClients(studioId).then(
      (data) => {
        setClients(data)
        setError('')
      },
      () => setError('טעינת הלקוחות נכשלה'),
    )
  }, [studioId, reloadCount])

  const reload = () => setReloadCount((count) => count + 1)

  async function handleSave(input: ClientInput) {
    if (editing === 'new') await createClientRecord(studioId, input)
    else if (editing) await updateClientRecord(editing.id, input)
    setEditing(null)
    reload()
  }

  async function toggleArchived(client: Client) {
    try {
      await updateClientRecord(client.id, {
        archived_at: client.archived_at ? null : new Date().toISOString(),
      })
    } catch {
      setError('העדכון נכשל')
      return
    }
    reload()
  }

  if (editing) {
    return (
      <ClientForm
        client={editing === 'new' ? undefined : editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
      />
    )
  }

  const inView = (clients ?? []).filter(
    (client) => (client.archived_at !== null) === showArchived,
  )
  const results = filterClients(inView, search)

  return (
    <section className="clients">
      <div className="toolbar">
        <h2>{showArchived ? 'ארכיון לקוחות' : 'לקוחות'}</h2>
        <button type="button" onClick={() => setEditing('new')}>לקוח חדש</button>
        <button
          type="button"
          className="secondary"
          onClick={() => setShowArchived(!showArchived)}
        >
          {showArchived ? 'חזרה ללקוחות' : 'ארכיון'}
        </button>
      </div>

      <input
        type="search"
        aria-label="חיפוש לקוח"
        placeholder="חיפוש לפי שם, טלפון או אימייל"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {error && (
        <p className="error" role="alert">
          {error}{' '}
          <button type="button" className="secondary" onClick={reload}>
            טעינה מחדש
          </button>
        </p>
      )}
      {!clients && !error && <p>טוען...</p>}
      {clients && results.length === 0 && (
        <p>
          {search.trim()
            ? 'לא נמצאו לקוחות מתאימים'
            : showArchived
              ? 'הארכיון ריק'
              : 'עוד אין לקוחות. אפשר להוסיף את הראשון'}
        </p>
      )}

      <ul>
        {results.map((client) => (
          <li key={client.id}>
            <div>
              <strong>{client.name}</strong>
              {client.phone && <div><bdi>{client.phone}</bdi></div>}
              {client.email && <div><bdi>{client.email}</bdi></div>}
              {client.notes && <div className="notes">{client.notes}</div>}
            </div>
            <div className="actions">
              <button
                type="button"
                className="secondary"
                aria-label={`עריכת ${client.name}`}
                onClick={() => setEditing(client)}
              >
                עריכה
              </button>
              <button
                type="button"
                className="secondary"
                aria-label={`${client.archived_at ? 'שחזור' : 'ארכוב'} ${client.name}`}
                onClick={() => toggleArchived(client)}
              >
                {client.archived_at ? 'שחזור' : 'ארכוב'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
