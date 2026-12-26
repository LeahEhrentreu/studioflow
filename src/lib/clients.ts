import { supabase } from './supabaseClient'

export interface Client {
  id: string
  name: string
  email: string | null
  phone: string | null
  notes: string | null
  archived_at: string | null
}

// The fields the photographer fills in
export type ClientInput = Pick<Client, 'name' | 'email' | 'phone' | 'notes'>

const COLUMNS = 'id, name, email, phone, notes, archived_at'

export async function fetchClients(studioId: string): Promise<Client[]> {
  const { data, error } = await supabase
    .from('clients')
    .select(COLUMNS)
    .eq('studio_id', studioId)
    .order('name')
  if (error) throw error
  return data
}

export async function createClientRecord(studioId: string, input: ClientInput) {
  const { error } = await supabase
    .from('clients')
    .insert({ ...input, studio_id: studioId })
  if (error) throw error
}

export async function updateClientRecord(
  id: string,
  changes: Partial<ClientInput & Pick<Client, 'archived_at'>>,
) {
  // single() turns "no row was updated" into an error instead of a silent success
  const { error } = await supabase
    .from('clients')
    .update(changes)
    .eq('id', id)
    .select('id')
    .single()
  if (error) throw error
}
