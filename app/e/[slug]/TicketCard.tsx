'use client'
import { useState } from 'react'
import { Ticket } from 'lucide-react'

export default function TicketCard({ ticketType, eventId }: { ticketType: any, eventId: string }) {
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(false)

  const isFree = ticketType.price === 0
  const remaining = ticketType.quantity_limit ? ticketType.quantity_limit - (ticketType.sold_count || 0) : null
  const soldOut = remaining !== null && remaining <= 0

  async function handleBuy() {
    setLoading(true)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketTypeId: ticketType.id, eventId, quantity: qty })
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else alert(data.error || 'Error creating checkout')
    } catch {
      alert('Error')
    }
    setLoading(false)
  }

  return (
    <div className={`border rounded-xl p-5 flex items-center justify-between ${soldOut ? 'border-gray-100 bg-gray-50 opacity-60' : 'border-gray-200 bg-white hover:border-indigo-200 hover:shadow-sm transition'}`}>
      <div className="flex items-start gap-3">
        <Ticket className="w-5 h-5 text-indigo-500 mt-0.5" />
        <div>
          <div className="font-semibold text-gray-900">{ticketType.name}</div>
          <div className="text-sm text-gray-500">
            {isFree ? 'Free' : `$${Number(ticketType.price).toFixed(2)}`}
            {remaining !== null && <span className="ml-2 text-orange-500">{remaining} left</span>}
          </div>
        </div>
      </div>
      {!soldOut && (
        <div className="flex items-center gap-3">
          <select value={qty} onChange={e => setQty(Number(e.target.value))} className="border border-gray-200 rounded-lg px-2 py-1 text-sm">
            {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
          <button onClick={handleBuy} disabled={loading} className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition whitespace-nowrap">
            {loading ? '...' : isFree ? 'Get ticket' : `Buy · $${(Number(ticketType.price) * qty).toFixed(2)}`}
          </button>
        </div>
      )}
      {soldOut && <span className="text-gray-400 text-sm font-medium">Sold out</span>}
    </div>
  )
}
