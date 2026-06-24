'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { generateItinerary } from '../../lib/api'

function ItineraryContent() {
  const params = useSearchParams()
  const router = useRouter()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeDay, setActiveDay] = useState(0)

  const tripParams = {
    destination: params.get('destination') || '',
    origin: params.get('origin') || 'Buenos Aires, Argentina',
    duration: params.get('duration') || '7 días',
    budget: params.get('budget') || 'moderado',
    travelers: params.get('travelers') || '2 personas'
  }

  useEffect(() => {
    if (!tripParams.destination) { router.push('/'); return }
    generateItinerary(tripParams)
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50">
      <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"/>
      <p className="text-gray-500 text-sm">Armando tu itinerario para <strong>{tripParams.destination}</strong>...</p>
    </div>
  )

  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <button onClick={() => router.push('/')} className="text-sm text-blue-600 hover:underline">← Volver</button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <div className="bg-blue-600 text-white px-6 py-8">
        <button onClick={() => router.push('/')} className="text-blue-200 text-sm mb-4 hover:text-white transition">← Volver</button>
        <h1 className="text-2xl font-semibold">{data.destination}</h1>
        <p className="text-blue-200 text-sm mt-1">{data.duration} · {tripParams.travelers} · presupuesto {tripParams.budget}</p>
        <p className="text-blue-100 text-sm mt-2">{data.summary}</p>
        <div className="flex gap-4 mt-4 flex-wrap">
          <span className="bg-blue-500 px-3 py-1 rounded-full text-xs">🗣 {data.language}</span>
          <span className="bg-blue-500 px-3 py-1 rounded-full text-xs">💱 {data.currency}</span>
          <span className="bg-blue-500 px-3 py-1 rounded-full text-xs">🌤 {data.best_season}</span>
          <span className={`px-3 py-1 rounded-full text-xs ${data.visa_required ? 'bg-amber-500' : 'bg-green-500'}`}>
            {data.visa_required ? '📋 Requiere visa' : '✅ Sin visa'}
          </span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 mt-6 space-y-4">

        {/* Costos estimados */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <h2 className="font-medium text-gray-700 mb-3">💰 Costo total estimado</h2>
          <div className="flex gap-4">
            <div className="flex-1 bg-green-50 rounded-lg p-3 text-center">
              <div className="text-lg font-semibold text-green-700">${data.total_estimated_cost_usd?.min}</div>
              <div className="text-xs text-gray-500">Mínimo</div>
            </div>
            <div className="flex-1 bg-blue-50 rounded-lg p-3 text-center">
              <div className="text-lg font-semibold text-blue-700">${data.total_estimated_cost_usd?.max}</div>
              <div className="text-xs text-gray-500">Máximo</div>
            </div>
          </div>
        </div>

        {/* Vuelos */}
        {data.flights && (
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h2 className="font-medium text-gray-700 mb-3">✈️ Vuelos</h2>
            <div className="text-sm text-gray-600 space-y-1.5">
              <p>🏢 Aerolíneas: <span className="font-medium">{data.flights.airlines?.join(', ')}</span></p>
              <p>⏱ Duración: <span className="font-medium">{data.flights.duration_hours}hs</span> · {data.flights.stops === 0 ? 'Directo' : `${data.flights.stops} escala(s)`}</p>
              <p>💵 Precio: <span className="font-medium">${data.flights.price_range_usd?.min} – ${data.flights.price_range_usd?.max} USD</span></p>
              <p className="text-blue-600 text-xs mt-2">💡 {data.flights.tips}</p>
            </div>
          </div>
        )}

        {/* Hoteles */}
        {data.hotels?.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h2 className="font-medium text-gray-700 mb-3">🏨 Hoteles sugeridos</h2>
            <div className="space-y-3">
              {data.hotels.map((h, i) => (
                <div key={i} className="border border-gray-100 rounded-lg p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-sm text-gray-800">{h.name}</p>
                      <p className="text-xs text-gray-400">{'★'.repeat(h.category)} · {h.zone}</p>
                    </div>
                    <span className="text-sm font-semibold text-blue-600">${h.price_per_night_usd}<span className="text-xs font-normal text-gray-400">/noche</span></span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{h.highlights}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Itinerario día a día */}
        {data.days?.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h2 className="font-medium text-gray-700 mb-3">📅 Itinerario día a día</h2>
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
              {data.days.map((d, i) => (
                <button key={i} onClick={() => setActiveDay(i)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition ${activeDay === i ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  Día {d.day}
                </button>
              ))}
            </div>
            {data.days[activeDay] && (
              <div className="space-y-3">
                <h3 className="font-medium text-gray-800">{data.days[activeDay].title}</h3>
                {[['🌅 Mañana', data.days[activeDay].morning], ['☀️ Tarde', data.days[activeDay].afternoon], ['🌙 Noche', data.days[activeDay].evening]].map(([label, text]) => (
                  <div key={label} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
                    <p className="text-sm text-gray-700">{text}</p>
                  </div>
                ))}
                <p className="text-xs text-right text-gray-400">Costo estimado del día: <strong>${data.days[activeDay].estimated_cost_usd} USD</strong></p>
              </div>
            )}
          </div>
        )}

        {/* Must know */}
        {data.must_know?.length > 0 && (
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
            <h2 className="font-medium text-amber-800 mb-2">⚠️ Datos importantes</h2>
            <ul className="space-y-1">
              {data.must_know.map((tip, i) => <li key={i} className="text-sm text-amber-700">• {tip}</li>)}
            </ul>
          </div>
        )}

        <div className="text-center pt-2">
          <a href="/compare" className="text-sm text-blue-600 hover:underline">📊 Ver comparador de precios →</a>
        </div>

      </div>
    </div>
  )
}

export default function ItineraryPage() {
  return <Suspense><ItineraryContent /></Suspense>
}
