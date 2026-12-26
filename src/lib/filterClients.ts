import type { Client } from './clients'

const digitsOnly = (text: string) => text.replace(/\D/g, '')

// Finds clients by name, email or phone. Phone search ignores dashes and spaces
export function filterClients(clients: Client[], search: string): Client[] {
  const text = search.trim().toLowerCase()
  if (!text) return clients

  // Treat the search as a phone number only if it has nothing but phone characters
  const phone = /^[\d\s()+-]+$/.test(text) ? digitsOnly(text) : ''

  return clients.filter(
    (client) =>
      client.name.toLowerCase().includes(text) ||
      client.email?.toLowerCase().includes(text) ||
      (phone !== '' && digitsOnly(client.phone ?? '').includes(phone)),
  )
}
