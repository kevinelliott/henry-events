'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plus, Trash2, ExternalLink } from 'lucide-react'

export default function EditEventPage() {
  const { id } = useParams()
  const [form, setForm] = useState<any>(null)
  const [tickets, setTickets] = useState<any[]>([])
  const [attendees, setAttendees] = useState<any[]>([])
  const [newTicket, setNewTicket] = useState({ name: '', price: '', quantity_limit: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: event } = await supabase.from('events').select('*').eq('id', id).single()
      const { data: tts } = await supabase.from('ticket_types').select('*').eq('event_id', id)
      const { data: orders } = await supabase.from('orders').select('*').eq('event_id', id).eq('status', 'paid')
      setForm(event)
      setTickets(tts || [])
      setAttendees(orders || [])
    }
    load()
  }, [id])

  function set(k: string, v: string) { setForm((f: any) => ({ ...f, [k]: v })) }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error: err } = await supabase.from('events').update(form).eq('id', id)
    if (err) setError(err.message)
    else setSaved(true)
    setLoading(false)
    setTimeout(() => setSaved(false), 2000)
  }

  async function addTicket() {
    if (!newTicket.name) return
    const { data } = await supabase.from('ticket_types').insert({
      event_id: id,
      name: newTicket.name,
      price: parseFloat(newTicket.price) || 0,
      quantity_limit: newTicket.quantity_limit ? parseInt(newTicket.quantity_limit) : null
    }).select().single()
    if (data) setTickets(t => [...t, data])
    setNewTicket({ name: '', price: '', quantity_limit: '' })
  }

  async function deleteTicket(ttId: string) {
    await supabase.from('ticket_types').delete().eq('id', ttId)
    setTickets(t => t.filter(x => x.id !== ttId))
  }

  if (!form) return <div className="p-8 text-gray-400">Loading...</div>

  return (
    <div className="p-8 max-w-3xl">
      <Link href="/dashboard/events" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to events
      </Link>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Edit event</h1>
        {form.status === 'published' && (
          <Link href={`/e/${form.slug}`} target="_blank" className="flex items-center gap-2 text-sm text-indigo-600 hover:underline">
            <ExternalLink className="w-4 h-4" /> View public page
          </Link>
        )}
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Event title</label>
          <input value={form.title || ''} onChange={e => set('title', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" value={form.date || ''} onChange={e => set('date', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
            <input type="time" value={form.time || ''} onChange={e => set('time', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input value={form.location || ''} onChange={e => set('location', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Banner image URL</label>
          <input type="url" value={form.banner_url || ''} onChange={e => set('banner_url', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea value={form.description || ''} onChange={e => set('description', e.target.value)} rows={4} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select value={form.status || 'draft'} onChange={e => set('status', e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="past">Past</option>
          </select>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-indigo-700 disabled:opacity-50 transition">
          {saved ? '✓ Saved' : loading ? 'Saving...' : 'Save changes'}
        </button>
      </form>

      {/* Ticket types */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Ticket types</h2>
        <div className="space-y-3 mb-4">
          {tickets.map(tt => (
            <div key={tt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium text-sm text-gray-900">{tt.name}</div>
                <div className="text-xs text-gray-400">{tt.price === 0 ? 'Free' : `$${tt.price}`} · {tt.quantity_limit ? `${tt.quantity_limit} capacity` : 'Unlimited'} · {tt.sold_count} sold</div>
              </div>
              <button onClick={() => deleteTicket(tt.id)} className="text-gray-400 hover:text-red-500 transition"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={newTicket.name} onChange={e => setNewTicket(t => ({ ...t, name: e.target.value }))} placeholder="Ticket name" className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <input value={newTicket.price} onChange={e => setNewTicket(t => ({ ...t, price: e.target.value }))} placeholder="Price" type="number" min="0" step="0.01" className="w-24 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <input value={newTicket.quantity_limit} onChange={e => setNewTicket(t => ({ ...t, quantity_limit: e.target.value }))} placeholder="Qty limit" type="number" min="1" className="w-24 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <button onClick={addTicket} className="bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700 transition"><Plus className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Attendees */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-bold text-gray-900 mb-4">Attendees ({attendees.length})</h2>
        {attendees.length === 0 ? (
          <p className="text-sm text-gray-400">No paid orders yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-gray-400 border-b border-gray-100">
              <th className="pb-2">Name</th><th className="pb-2">Email</th><th className="pb-2">Qty</th><th className="pb-2">Total</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {attendees.map(o => (
                <tr key={o.id} className="py-2">
                  <td className="py-2 font-medium text-gray-900">{o.buyer_name}</td>
                  <td className="py-2 text-gray-500">{o.buyer_email}</td>
                  <td className="py-2 text-gray-600">{o.quantity}</td>
                  <td className="py-2 text-emerald-600 font-medium">${Number(o.total).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
