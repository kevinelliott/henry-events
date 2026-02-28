import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { Calendar, MapPin, Clock } from 'lucide-react'
import TicketCard from './TicketCard'

export const dynamic = 'force-dynamic'

async function getEvent(slug: string) {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )
  const { data: event } = await supabase.from('events').select('*, ticket_types(*)').eq('slug', slug).eq('status', 'published').single()
  return event
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const event = await getEvent(slug)
  if (!event) notFound()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Banner */}
      {event.banner_url && (
        <div className="w-full h-72 md:h-96 relative overflow-hidden">
          <img src={event.banner_url} alt={event.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${!event.banner_url ? 'mt-0' : '-mt-20 relative z-10'}`}>
          <div className="p-8">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-4">{event.title}</h1>
            <div className="flex flex-wrap gap-4 mb-6">
              {event.date && (
                <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-sm font-medium">
                  <Calendar className="w-4 h-4" />
                  {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              )}
              {event.time && (
                <div className="flex items-center gap-2 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full text-sm font-medium">
                  <Clock className="w-4 h-4" /> {event.time}
                </div>
              )}
              {event.location && (
                <div className="flex items-center gap-2 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full text-sm font-medium">
                  <MapPin className="w-4 h-4" /> {event.location}
                </div>
              )}
            </div>
            {event.description && <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{event.description}</p>}
          </div>

          {/* Ticket types */}
          {event.ticket_types && event.ticket_types.length > 0 && (
            <div className="border-t border-gray-100 p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Tickets</h2>
              <div className="space-y-4">
                {event.ticket_types.map((tt: any) => (
                  <TicketCard key={tt.id} ticketType={tt} eventId={event.id} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
