import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization')
  const token = authHeader?.replace('Bearer ', '')
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )
  const { data: profile } = await supabase.from('profiles').select('id').eq('api_key', token).single()
  if (!profile) return NextResponse.json({ error: 'Invalid API key' }, { status: 401 })
  const { data: events } = await supabase.from('events').select('*, ticket_types(*)').eq('user_id', profile.id)
  return NextResponse.json({ events })
}
