export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10 w-full max-w-lg text-center">
        <div className="text-5xl mb-4">🎟️</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">You're in!</h1>
        <p className="text-gray-500 mb-4">Your ticket purchase was successful. Check your email for a confirmation.</p>
        {session_id && <p className="text-xs text-gray-400 font-mono bg-gray-50 rounded-lg px-3 py-2">Order: {session_id.slice(-16)}</p>}
        <a href="/" className="mt-6 inline-block text-indigo-600 text-sm font-medium hover:underline">← Back to henry events</a>
      </div>
    </div>
  )
}
