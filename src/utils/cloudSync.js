const BACKUP_PREFIX = 'TBB1:'

export function encodeBackupCode(payload) {
  const json = JSON.stringify({ ...payload, syncedAt: new Date().toISOString() })
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  bytes.forEach((b) => { binary += String.fromCharCode(b) })
  return `${BACKUP_PREFIX}${btoa(binary)}`
}

export function decodeBackupCode(code) {
  const trimmed = (code || '').trim()
  if (!trimmed.startsWith(BACKUP_PREFIX)) throw new Error('Invalid backup code format (must start with TBB1:)')
  const binary = atob(trimmed.slice(BACKUP_PREFIX.length))
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  const parsed = JSON.parse(new TextDecoder().decode(bytes))
  if (!parsed || !parsed.plan || !Array.isArray(parsed.plan.days)) throw new Error('Backup code missing valid meal plan data')
  return parsed
}

export async function pushCloudSync(config, payload) {
  const { provider, roomId } = config
  const safeRoom = (roomId || 'my-dorm-kitchen').replace(/[^a-zA-Z0-9_-]/g, '')
  const bodyJson = JSON.stringify({ ...payload, syncedAt: new Date().toISOString() })

  if (provider === 'firebase') {
    const { firebaseProjectId, firebaseApiKey } = config
    if (!firebaseProjectId || !firebaseApiKey) throw new Error('Enter Firebase Project ID and Web API Key first.')
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseProjectId.trim())}/databases/(default)/documents/tashkent_bento_sync/${encodeURIComponent(safeRoom)}?key=${encodeURIComponent(firebaseApiKey.trim())}`
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { payload: { stringValue: bodyJson }, updatedAt: { stringValue: new Date().toISOString() } } }),
    })
    if (!res.ok) throw new Error(`Firestore sync failed (${res.status})`)
    return { ok: true, syncedAt: new Date().toISOString() }
  }

  if (provider === 'supabase') {
    const { supabaseUrl, supabaseAnonKey } = config
    if (!supabaseUrl || !supabaseAnonKey) throw new Error('Enter Supabase Project URL and Anon Key first.')
    const url = `${supabaseUrl.trim().replace(/\/+$/, '')}/rest/v1/tashkent_bento_sync`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: supabaseAnonKey.trim(), Authorization: `Bearer ${supabaseAnonKey.trim()}`, Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ id: safeRoom, payload: bodyJson, updated_at: new Date().toISOString() }),
    })
    if (!res.ok) throw new Error(`Supabase sync failed (${res.status})`)
    return { ok: true, syncedAt: new Date().toISOString() }
  }
  throw new Error('Select Firebase or Supabase provider.')
}

export async function pullCloudSync(config) {
  const { provider, roomId } = config
  const safeRoom = (roomId || 'my-dorm-kitchen').replace(/[^a-zA-Z0-9_-]/g, '')

  if (provider === 'firebase') {
    const { firebaseProjectId, firebaseApiKey } = config
    if (!firebaseProjectId || !firebaseApiKey) throw new Error('Enter Firebase Project ID and Web API Key first.')
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseProjectId.trim())}/databases/(default)/documents/tashkent_bento_sync/${encodeURIComponent(safeRoom)}?key=${encodeURIComponent(firebaseApiKey.trim())}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Firestore pull failed (${res.status})`)
    const data = await res.json()
    const raw = data?.fields?.payload?.stringValue
    if (!raw) throw new Error('No synced data found yet.')
    return JSON.parse(raw)
  }

  if (provider === 'supabase') {
    const { supabaseUrl, supabaseAnonKey } = config
    if (!supabaseUrl || !supabaseAnonKey) throw new Error('Enter Supabase Project URL and Anon Key first.')
    const url = `${supabaseUrl.trim().replace(/\/+$/, '')}/rest/v1/tashkent_bento_sync?id=eq.${encodeURIComponent(safeRoom)}&select=payload`
    const res = await fetch(url, { headers: { apikey: supabaseAnonKey.trim(), Authorization: `Bearer ${supabaseAnonKey.trim()}` } })
    if (!res.ok) throw new Error(`Supabase pull failed (${res.status})`)
    const rows = await res.json()
    if (!Array.isArray(rows) || !rows[0]?.payload) throw new Error('No synced data found yet.')
    return JSON.parse(rows[0].payload)
  }
  throw new Error('Select Firebase or Supabase provider.')
}
