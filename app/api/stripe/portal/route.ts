import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function POST() {
  if (!stripe) return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 })
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const session = await stripe.billingPortal.sessions.create({
    customer: user.email || '',
    return_url: `${baseUrl}/dashboard/settings`,
  }).catch(() => null)

  if (!session) return NextResponse.json({ error: 'No Stripe customer' }, { status: 400 })
  return NextResponse.json({ url: session.url })
}
