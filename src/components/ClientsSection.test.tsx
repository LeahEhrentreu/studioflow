// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import * as api from '../lib/clients'
import type { Client } from '../lib/clients'
import { ClientsSection } from './ClientsSection'

// Replaces the real Supabase calls, so tests need no network or account
vi.mock('../lib/clients')

const active: Client = {
  id: '1', name: 'כהן', phone: '050-1234567', email: null, notes: null, archived_at: null,
}
const archived: Client = { ...active, id: '2', name: 'לוי', archived_at: '2026-01-01' }

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(api.fetchClients).mockResolvedValue([active, archived])
})
afterEach(cleanup)

it('shows active clients, and archived ones only in the archive', async () => {
  render(<ClientsSection studioId="s1" />)
  expect(await screen.findByText('כהן')).toBeTruthy()
  expect(screen.queryByText('לוי')).toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'ארכיון' }))
  expect(screen.getByText('לוי')).toBeTruthy()
  expect(screen.queryByText('כהן')).toBeNull()
})

it('adds a client to the current studio and saves empty fields as null', async () => {
  render(<ClientsSection studioId="s1" />)
  await userEvent.click(screen.getByRole('button', { name: 'לקוח חדש' }))
  await userEvent.type(screen.getByLabelText('שם'), ' מזרחי ')
  await userEvent.click(screen.getByRole('button', { name: 'שמירה' }))

  expect(api.createClientRecord).toHaveBeenCalledWith('s1', {
    name: 'מזרחי', phone: null, email: null, notes: null,
  })
  expect(await screen.findByRole('heading', { name: 'לקוחות' })).toBeTruthy()
})

it('rejects a name made only of spaces', async () => {
  render(<ClientsSection studioId="s1" />)
  await userEvent.click(screen.getByRole('button', { name: 'לקוח חדש' }))
  await userEvent.type(screen.getByLabelText('שם'), '   ')
  await userEvent.click(screen.getByRole('button', { name: 'שמירה' }))

  expect(screen.getByRole('alert').textContent).toContain('צריך למלא שם')
  expect(api.createClientRecord).not.toHaveBeenCalled()
})

it('does not save an invalid phone', async () => {
  render(<ClientsSection studioId="s1" />)
  await userEvent.click(screen.getByRole('button', { name: 'לקוח חדש' }))
  await userEvent.type(screen.getByLabelText('שם'), 'מאיר')
  await userEvent.type(screen.getByLabelText('טלפון'), '02/78413513atcgvhybujnkl')
  await userEvent.click(screen.getByRole('button', { name: 'שמירה' }))

  const message = screen.getByRole('alert')
  expect(message.textContent).toContain('מספר הטלפון לא תקין')
  // The message sits directly under the phone field
  expect(screen.getByLabelText('טלפון').nextElementSibling).toBe(message)
  expect(api.createClientRecord).not.toHaveBeenCalled()

  // It disappears once the phone is being corrected
  await userEvent.clear(screen.getByLabelText('טלפון'))
  expect(screen.queryByRole('alert')).toBeNull()
})

it('keeps what was typed when saving fails', async () => {
  vi.mocked(api.updateClientRecord).mockRejectedValue(new Error('offline'))
  render(<ClientsSection studioId="s1" />)
  await userEvent.click(await screen.findByRole('button', { name: 'עריכת כהן' }))
  await userEvent.type(screen.getByLabelText('שם'), ' חדש')
  await userEvent.click(screen.getByRole('button', { name: 'שמירה' }))

  expect((await screen.findByRole('alert')).textContent).toContain('השמירה נכשלה')
  expect(screen.getByLabelText<HTMLInputElement>('שם').value).toBe('כהן חדש')
})

it('archives a client', async () => {
  render(<ClientsSection studioId="s1" />)
  await userEvent.click(await screen.findByRole('button', { name: 'ארכוב כהן' }))
  expect(api.updateClientRecord).toHaveBeenCalledWith('1', {
    archived_at: expect.any(String),
  })
})

it('shows an error when loading fails', async () => {
  vi.mocked(api.fetchClients).mockRejectedValue(new Error('offline'))
  render(<ClientsSection studioId="s1" />)
  expect((await screen.findByRole('alert')).textContent).toContain('טעינת הלקוחות נכשלה')
})
