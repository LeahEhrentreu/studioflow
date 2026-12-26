import type { ClientInput } from './clients'

// One message per invalid field. An empty object means everything is valid
export type ClientErrors = Partial<Record<'name' | 'phone' | 'email', string>>

// The same rules are enforced by the database in 0004_client_validation.sql.
// Here they give a quick, clear message. There they cannot be bypassed.
export function validateClient({ name, phone, email }: ClientInput): ClientErrors {
  const errors: ClientErrors = {}
  if (!name.trim()) errors.name = 'צריך למלא שם'
  if (phone && !isValidPhone(phone)) {
    errors.phone = 'מספר הטלפון לא תקין. צריך 9 עד 15 ספרות, למשל 050-1234567'
  }
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    errors.email = 'כתובת האימייל לא תקינה, למשל name@example.com'
  }
  return errors
}

// Digits, spaces, dashes and brackets, with an optional + at the start
function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, '').length
  return /^\+?[0-9 ()-]+$/.test(phone) && digits >= 9 && digits <= 15
}
