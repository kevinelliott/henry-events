'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { ShoppingCart } from 'lucide-react'

const statusColors: Record<string, string> = {
  paid: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-yellow-50 text-yellow-700',
  failed: 'bg-red-50 text-red-700',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('orders').select('*, events(title)').eq('seller_id', user.id).order('created_at', { ascending: false })
      setOrders(data || [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="p-8 text-gray-400">Loading...</div>

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Orders</h1>
      <div className="bg-white rounded-2xl border border-gray-100">
        {orders.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="font-medium">No orders yet</p>
            <p className="text-sm mt-1">Orders will appear here once customers buy tickets</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="border-b border-gray-100">
              <tr>
                {['Buyer', 'Event', 'Qty', 'Total', 'Status', 'Date'].map(h => (
                  <th key={h} className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{o.buyer_name}</div>
                    <div className="text-xs text-gray-400">{o.buyer_email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{o.events?.title || '—'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{o.quantity}</td>
                  <td className="px-6 py-4 text-sm font-medium text-emerald-600">${Number(o.total || 0).toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[o.status] || 'bg-gray-100 text-gray-600'}`}>{o.status}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">{new Date(o.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
