import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

async function getSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )
}

export async function GET() {
  return NextResponse.json({
    tools: [
      { name: 'list_events', description: 'List all published events', inputSchema: { type: 'object', properties: {} } },
      { name: 'get_event', description: 'Get event by slug', inputSchema: { type: 'object', properties: { slug: { type: 'string' } }, required: ['slug'] } },
      { name: 'list_orders', description: 'List orders for an event', inputSchema: { type: 'object', properties: { event_id: { type: 'string' } }, required: ['event_id'] } },
      { name: 'get_attendees', description: 'Get attendees for an event', inputSchema: { type: 'object', properties: { event_id: { type: 'string' } }, required: ['event_id'] } },
    ]
  })
}

export async function POST(req: Request) {
  const { tool, input } = await req.json()
  const supabase = await getSupabase()

  if (tool === 'list_events') {
    const { data } = await supabase.from('events').select('*').eq('status', 'published')
    return NextResponse.json({ result: data })
  }
  if (tool === 'get_event') {
    const { data } = await supabase.from('events').select('*, ticket_types(*)').eq('slug', input.slug).single()
    return NextResponse.json({ result: data })
  }
  if (tool === 'list_orders') {
    const { data } = await supabase.from('orders').select('*').eq('event_id', input.event_id)
    return NextResponse.json({ result: data })
  }
  if (tool === 'get_attendees') {
    const { data } = await supabase.from('orders').select('buyer_name, buyer_email, quantity, status').eq('event_id', input.event_id).eq('status', 'paid')
    return NextResponse.json({ result: data })
  }
  return NextResponse.json({ error: 'Unknown tool' }, { status: 400 })
}
