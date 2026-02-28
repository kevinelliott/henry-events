import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function POST(req: Request) {
  if (!stripe) return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 })
  const sig = req.headers.get('stripe-signature')!
  const body = await req.text()
  let event: any
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET || '')
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const { ticketTypeId, eventId, quantity } = session.metadata
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
      { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
    )
    const { data: event_data } = await supabase.from('events').select('user_id').eq('id', eventId).single()
    await supabase.from('orders').insert({
      event_id: eventId, ticket_type_id: ticketTypeId,
      seller_id: event_data?.user_id,
      buyer_email: session.customer_details?.email,
      buyer_name: session.customer_details?.name,
      quantity: parseInt(quantity), total: session.amount_total / 100,
      stripe_session_id: session.id, status: 'paid'
    })
    await supabase.rpc('increment_sold_count', { ticket_type_id: ticketTypeId, qty: parseInt(quantity) }).catch(() => {})
  }
  return NextResponse.json({ received: true })
}
