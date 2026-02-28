'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { CalendarDays, DollarSign, Ticket, Plus } from 'lucide-react'

export default function DashboardPage() {
  const [stats, setStats] = useState({ events: 0, orders: 0, revenue: 0 })
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([])
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const [evRes, ordRes] = await Promise.all([
        supabase.from('events').select('id, title, date, status').eq('user_id', user.id).order('date', { ascending: true }),
        supabase.from('orders').select('total, status').eq('seller_id', user.id).eq('status', 'paid')
      ])
      const events = evRes.data || []
      const orders = ordRes.data || []
      const revenue = orders.reduce((s, o) => s + Number(o.total || 0), 0)
      const upcoming = events.filter(e => e.date && new Date(e.date) >= new Date()).slice(0, 5)
      setStats({ events: events.length, orders: orders.length, revenue })
      setUpcomingEvents(upcoming)
    }
    load()
  }, [])

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <Link href="/dashboard/events/new" className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
          <Plus className="w-4 h-4" /> New event
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-50 p-2 rounded-lg"><CalendarDays className="w-5 h-5 text-indigo-600" /></div>
            <span className="text-sm font-medium text-gray-500">Total events</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.events}</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-50 p-2 rounded-lg"><Ticket className="w-5 h-5 text-indigo-600" /></div>
            <span className="text-sm font-medium text-gray-500">Tickets sold</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.orders}</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-emerald-50 p-2 rounded-lg"><DollarSign className="w-5 h-5 text-emerald-600" /></div>
            <span className="text-sm font-medium text-gray-500">Revenue</span>
          </div>
          <div className="text-3xl font-bold text-emerald-600">${stats.revenue.toFixed(2)}</div>
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-bold text-gray-900 mb-4">Upcoming events</h2>
        {upcomingEvents.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No upcoming events. <Link href="/dashboard/events/new" className="text-indigo-600 hover:underline">Create one</Link></p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingEvents.map(e => (
              <Link key={e.id} href={`/dashboard/events/${e.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition">
                <div>
                  <div className="font-medium text-gray-900">{e.title}</div>
                  <div className="text-sm text-gray-400">{e.date ? new Date(e.date).toLocaleDateString() : 'No date'}</div>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${e.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{e.status}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
