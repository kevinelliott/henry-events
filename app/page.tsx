import Link from 'next/link'
import { Ticket, TrendingUp, Users, Zap, Check } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <Ticket className="text-indigo-600 w-6 h-6" />
          <span className="font-bold text-xl text-gray-900">henry events</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-gray-600 hover:text-gray-900 text-sm">Log in</Link>
          <Link href="/signup" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">Get started free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
          <TrendingUp className="w-4 h-4" /> Save up to 6.95% per ticket vs Eventbrite
        </div>
        <h1 className="text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
          Sell tickets without the<br />
          <span className="text-indigo-600">6.95% Eventbrite fee</span>
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Keep more of what you earn. Create beautiful event pages, sell tickets, and manage attendees — all with transparent, flat pricing.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/signup" className="bg-indigo-600 text-white px-8 py-3.5 rounded-xl font-semibold text-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">
            Start for free
          </Link>
          <Link href="#pricing" className="text-gray-700 px-8 py-3.5 rounded-xl font-semibold text-lg border border-gray-200 hover:bg-gray-50 transition">
            See pricing
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: <Ticket className="w-6 h-6 text-indigo-600" />, title: 'Beautiful event pages', desc: 'Stunning public pages with banners, descriptions, and ticket cards that convert.' },
          { icon: <Zap className="w-6 h-6 text-emerald-600" />, title: 'Instant Stripe payouts', desc: 'Money goes straight to your Stripe account. No holding periods, no surprises.' },
          { icon: <Users className="w-6 h-6 text-indigo-600" />, title: 'Attendee management', desc: 'See who\'s coming, export lists, and manage check-ins with ease.' },
        ].map(f => (
          <div key={f.title} className="p-6 rounded-2xl border border-gray-100 bg-gray-50 hover:bg-white hover:shadow-md transition">
            <div className="mb-4">{f.icon}</div>
            <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
            <p className="text-gray-500 text-sm">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-gray-50 py-24">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Simple pricing</h2>
          <p className="text-center text-gray-500 mb-12">No percentage fees. Ever.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Free', price: '$0', period: '/mo', features: ['1 active event', 'Unlimited tickets', 'Stripe payouts', 'Attendee list'], cta: 'Get started', highlight: false },
              { name: 'Pro', price: '$9', period: '/mo', features: ['Unlimited events', 'Unlimited tickets', 'Stripe payouts', 'Attendee exports', 'Priority support'], cta: 'Start Pro', highlight: true },
              { name: 'Growth', price: '$29', period: '/mo', features: ['Everything in Pro', 'API access', 'MCP integration', 'Custom domain', 'White-label pages'], cta: 'Start Growth', highlight: false },
            ].map(p => (
              <div key={p.name} className={`rounded-2xl p-8 ${p.highlight ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200' : 'bg-white border border-gray-200'}`}>
                <div className={`text-sm font-medium mb-2 ${p.highlight ? 'text-indigo-200' : 'text-gray-500'}`}>{p.name}</div>
                <div className="flex items-end gap-1 mb-6">
                  <span className={`text-4xl font-extrabold ${p.highlight ? 'text-white' : 'text-gray-900'}`}>{p.price}</span>
                  <span className={`text-sm mb-1 ${p.highlight ? 'text-indigo-200' : 'text-gray-400'}`}>{p.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {p.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className={`w-4 h-4 ${p.highlight ? 'text-indigo-300' : 'text-emerald-500'}`} />
                      <span className={p.highlight ? 'text-indigo-100' : 'text-gray-600'}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className={`block text-center py-2.5 rounded-xl font-semibold text-sm transition ${p.highlight ? 'bg-white text-indigo-600 hover:bg-indigo-50' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-gray-400 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Ticket className="w-4 h-4 text-indigo-400" />
          <span className="font-semibold text-gray-600">henry events</span>
        </div>
        © 2026 henry events. All rights reserved.
      </footer>
    </div>
  )
}
