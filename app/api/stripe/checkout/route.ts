import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function POST(req: Request) {
  try {
    const { ticketTypeId, eventId, quantity = 1 } = await req.json()
    if (!stripe) return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 })

    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
      { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
    )
    const { data: tt } = await supabase.from('ticket_types').select('*, events(title, slug)').eq('id', ticketTypeId).single()
    if (!tt) return NextResponse.json({ error: 'Ticket type not found' }, { status: 404 })

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const slug = (tt.events as any)?.slug

    if (tt.price === 0) {
      const { data: order } = await supabase.from('orders').insert({
        event_id: eventId, ticket_type_id: ticketTypeId, quantity, total: 0, status: 'paid'
      }).select().single()
      return NextResponse.json({ url: `${baseUrl}/e/${slug}/success?session_id=${order?.id}` })
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price_data: { currency: 'usd', unit_amount: Math.round(Number(tt.price) * 100), product_data: { name: `${(tt.events as any)?.title} — ${tt.name}` } }, quantity }],
      metadata: { ticketTypeId, eventId, quantity: String(quantity) },
      success_url: `${baseUrl}/e/${slug}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/e/${slug}`,
    })
    return NextResponse.json({ url: session.url })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
