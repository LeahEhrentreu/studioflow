import { describe, expect, it } from 'vitest'
import type { Client } from './clients'
import { filterClients } from './filterClients'

const base = { email: null, phone: null, notes: null, archived_at: null }
const cohen: Client = { ...base, id: '1', name: 'משפחת כהן', phone: '050-123 4567' }
const levi: Client = { ...base, id: '2', name: 'Levi 2', email: 'Levi@Example.com' }
const all = [cohen, levi]

describe('filterClients', () => {
  it('returns everyone when the search is empty', () => {
    expect(filterClients(all, '  ')).toEqual(all)
  })
  it('finds by part of the name', () => {
    expect(filterClients(all, 'כהן')).toEqual([cohen])
  })
  it('finds by email, ignoring upper and lower case', () => {
    expect(filterClients(all, 'levi@example')).toEqual([levi])
  })
  it('finds by phone with or without dashes', () => {
    expect(filterClients(all, '0501234567')).toEqual([cohen])
    expect(filterClients(all, '050-1234')).toEqual([cohen])
  })
  it('does not match phones when the search mixes letters and digits', () => {
    expect(filterClients(all, 'levi 2')).toEqual([levi])
  })
  it('does not match everyone when the search is only a dash', () => {
    expect(filterClients(all, '-')).toEqual([])
  })
})
