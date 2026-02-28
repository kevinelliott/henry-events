'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { Plus, CalendarDays, ExternalLink } from 'lucide-react'

const statusColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  published: 'bg-emerald-50 text-emerald-700',
  past: 'bg-orange-50 text-orange-700',
}

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('events').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      setEvents(data || [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="p-8 text-gray-400">Loading...</div>

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Events</h1>
        <Link href="/dashboard/events/new" className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
          <Plus className="w-4 h-4" /> New event
        </Link>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100">
        {events.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="font-medium">No events yet</p>
            <p className="text-sm mt-1">Create your first event to start selling tickets</p>
            <Link href="/dashboard/events/new" className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
              <Plus className="w-4 h-4" /> Create event
            </Link>
          </div>
        ) : (
          <table className="w-full">
            <thead className="border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Event</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {events.map(e => (
                <tr key={e.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{e.title}</div>
                    <div className="text-xs text-gray-400">/e/{e.slug}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{e.date ? new Date(e.date).toLocaleDateString() : '—'}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[e.status] || statusColors.draft}`}>{e.status}</span>
                  </td>
                  <td className="px-6 py-4 flex items-center gap-3">
                    <Link href={`/dashboard/events/${e.id}`} className="text-sm text-indigo-600 hover:underline">Edit</Link>
                    {e.status === 'published' && (
                      <Link href={`/e/${e.slug}`} target="_blank" className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1">
                        <ExternalLink className="w-3 h-3" /> View
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
