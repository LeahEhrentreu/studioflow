import { expect, it } from 'vitest'
import { validateClient } from './validateClient'

const base = { name: 'כהן', phone: null, email: null, notes: null }

it.each(['050-123 4567', '(02) 1234567', '+972501234567', null])('accepts phone %s', (phone) => {
  expect(validateClient({ ...base, phone })).toEqual({})
})

it.each(['02/78413513atcgvhybujnkl', '12345', '1234567890123456', '050+1234567'])(
  'rejects phone %s',
  (phone) => {
    expect(validateClient({ ...base, phone })).toEqual({ phone: expect.any(String) })
  },
)

it('accepts a normal email', () => {
  expect(validateClient({ ...base, email: 'name@example.com' })).toEqual({})
})

it.each(['name@example', 'na me@example.com', 'name'])('rejects email %s', (email) => {
  expect(validateClient({ ...base, email })).toEqual({ email: expect.any(String) })
})

it('rejects a blank name', () => {
  expect(validateClient({ ...base, name: '  ' })).toEqual({ name: expect.any(String) })
})
