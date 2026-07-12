'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { generateItinerary } from '../../lib/api'

// ─── Componente de tarjeta de opción de transporte ────────────
function TransportCard({ opt }) {
  return (
    <div className={`border rounded-lg p-3 ${opt.recommended ? 'border-blue-300 bg-blue-50' : 'border-gray-100'}`}>
      <div className="flex justify-between items-start mb-1">
        <div className="flex items-center gap-2">
          <p className="font-medium text-sm text-gray-800">{opt.type}</p>
          {opt.recommended && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Recomendado</span>}
        </div>
        <span className="text-sm font-semibold text-blue-600">
          ${opt.price_usd || opt.price_range_usd?.min}
          {opt.price_range_usd && `–$${opt.price_range_usd.max}`}
          <span className="text-xs font-normal text-gray-400"> USD</span>
        </span>
      </div>
      {opt.companies && <p className="text-xs text-gray-500">🚌 {opt.companies.join(', ')}</p>}
      {opt.airlines  && <p className="text-xs text-gray-500">✈️ {opt.airlines.join(', ')}</p>}
      {opt.duration_hours > 0 && <p className="text-xs text-gray-500">⏱ {opt.duration_hours}hs de viaje</p>}
      {opt.direct === false && <p className="text-xs text-amber-600">⚠️ Con escala</p>}
      {opt.direct === true  && <p className="text-xs text-green-600">✓ Vuelo directo</p>}
      <div className="flex flex-wrap gap-1 mt-1.5">
        {opt.pros?.map(p => <span key={p} className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">✓ {p}</span>)}
        {opt.cons?.map(c => <span key={c} className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full">✗ {c}</span>)}
      </div>
    </div>
  )
}

// ─── Sección principal de transporte ─────────────────────────
function TransportSection({ data, meta }) {
  const t = data?.transport
  if (!t) return null

  const mode = t.transport_mode
  const distLabel = meta?.distance_km ? `${meta.distance_km} km` : ''

  // MODO: vuelo directo + terrestre → mostrar ambos
  if (mode === 'direct_and_land') {
    return (
      <div className="bg-white rounded-xl border border-blue-200 p-4">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className="bg-blue-100 text-blue-700 text-xs font-medium px-2 py-1 rounded-full">✈️ 🚌 Dos opciones disponibles</span>
          {distLabel && <span className="text-xs text-gray-400">{distLabel}</span>}
        </div>
        <p className="text-xs text-blue-700 bg-blue-50 rounded-lg p-2 mb-3">
          Existe vuelo directo en esta ruta. Te mostramos ambas opciones para que elijas según tu tiempo y presupuesto.
        </p>
        <div className="space-y-2">
          {t.options?.map((opt, i) => <TransportCard key={i} opt={opt} />)}
        </div>
      </div>
    )
  }

  // MODO: solo terrestre → sin vuelo directo, explicar por qué
  if (mode === 'land_only') {
    return (
      <div className="bg-white rounded-xl border border-green-200 p-4">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className="bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full">🚌 Transporte terrestre recomendado</span>
          {distLabel && <span className="text-xs text-gray-400">{distLabel}</span>}
        </div>

        {/* Alerta de ausencia de vuelo directo */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 mb-3 flex gap-2">
          <span className="text-amber-500 text-sm flex-shrink-0">⚠️</span>
          <div>
            <p className="text-xs font-medium text-amber-800">No hay vuelos directos en esta ruta</p>
            <p className="text-xs text-amber-700 mt-0.5">
              {t.direct_flight_note || 'Con escala, el tiempo total (aeropuerto + espera + vuelo + traslado) supera al bus sin trasbordo.'}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {t.options?.filter(o => o.available !== false).map((opt, i) => <TransportCard key={i} opt={opt} />)}
        </div>

        {/* Vuelo con escala como última opción */}
        {t.options?.some(o => o.available === false) && (
          <p className="text-xs text-gray-400 mt-3 italic">
            ✈️ Vuelo con escala disponible pero no recomendado por mayor tiempo y costo total.
          </p>
        )}
      </div>
    )
  }

  // MODO: comparar (distancia media)
  if (mode === 'compare') {
    return (
      <div className="bg-white rounded-xl border border-amber-200 p-4">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className="bg-amber-100 text-amber-700 text-xs font-medium px-2 py-1 rounded-full">⚖️ Compará tus opciones</span>
          {distLabel && <span className="text-xs text-gray-400">{distLabel}</span>}
        </div>
        {t.has_direct_flight === false && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 mb-3 flex gap-2">
            <span className="text-amber-500 text-sm flex-shrink-0">⚠️</span>
            <p className="text-xs text-amber-700">No hay vuelos directos en esta ruta — el bus puede ser competitivo en tiempo y costo.</p>
          </div>
        )}
        <div className="space-y-2">
          {t.options?.map((opt, i) => <TransportCard key={i} opt={opt} />)}
        </div>
      </div>
    )
  }

  // MODO: aéreo (distancia larga)
  const f = t.flights || data.flights
  if (!f) return null
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4">
      <h2 className="font-medium text-gray-700 mb-3">✈️ Vuelos recomendados</h2>
      <div className="text-sm text-gray-600 space-y-1.5">
        <p>🏢 Aerolíneas: <span className="font-medium">{f.airlines?.join(', ')}</span></p>
        <p>⏱ Duración: <span className="font-medium">{f.duration_hours}hs</span> · {f.stops === 0 ? 'Directo' : `${f.stops} escala(s)`}</p>
        <p>💵 Precio: <span className="font-medium">${f.price_range_usd?.min} – ${f.price_range_usd?.max} USD</span></p>
        {f.tips && <p className="text-blue-600 text-xs mt-2">💡 {f.tips}</p>}
      </div>
    </div>
  )
}

// ─── Página principal ─────────────────────────────────────────
function ItineraryContent() {
  const params = useSearchParams()
  const router = useRouter()
  const [data, setData]       = useState(null)
  const [meta, setMeta]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [activeDay, setActiveDay] = useState(0)

  const checkIn  = params.get('checkIn')  || ''
  const checkOut = params.get('checkOut') || ''
  const adults   = Number(params.get('adults')   || 2)
  const children = Number(params.get('children') || 0)
  const childAges = params.get('childAges') ? params.get('childAges').split(',').map(Number) : []

  const travelersSummary = [
    `${adults} adulto${adults !== 1 ? 's' : ''}`,
    children > 0 ? `${children} niño${children !== 1 ? 's' : ''}` : ''
  ].filter(Boolean).join(', ')

  const tripParams = {
    destination: params.get('destination') || '',
    origin:      params.get('origin')      || 'Buenos Aires, Argentina',
    duration:    params.get('duration')    || '7 días',
    budget:      params.get('budget')      || 'moderado',
    travelers:   travelersSummary,
    checkIn,
    checkOut,
    adults,
    children,
    childAges,
  }

  useEffect(() => {
    if (!tripParams.destination) { router.push('/'); return }
    generateItinerary(tripParams)
      .then(res => {
        if (res.data) { setData(res.data); setMeta(res.meta) }
        else setData(res)
      })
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
      <div className="bg-blue-600 text-white px-6 py-8">
        <button onClick={() => router.push('/')} className="text-blue-200 text-sm mb-4 hover:text-white transition">← Volver</button>
        <h1 className="text-2xl font-semibold">{data.destination}</h1>
        <p className="text-blue-200 text-sm mt-1">
          {checkIn && checkOut ? `${checkIn} → ${checkOut} · ` : `${data.duration} · `}
          {tripParams.travelers} · presupuesto {tripParams.budget}
        </p>
        <p className="text-blue-100 text-sm mt-2">{data.summary}</p>
        <div className="flex gap-3 mt-4 flex-wrap">
          <span className="bg-blue-500 px-3 py-1 rounded-full text-xs">🗣 {data.language}</span>
          <span className="bg-blue-500 px-3 py-1 rounded-full text-xs">💱 {data.currency}</span>
          <span className="bg-blue-500 px-3 py-1 rounded-full text-xs">🌤 {data.best_season}</span>
          <span className={`px-3 py-1 rounded-full text-xs ${data.visa_required ? 'bg-amber-500' : 'bg-green-500'}`}>
            {data.visa_required ? '📋 Requiere visa' : '✅ Sin visa'}
          </span>
          {meta?.distance_km && (
            <span className="bg-blue-500 px-3 py-1 rounded-full text-xs">📍 {meta.distance_km} km</span>
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 mt-6 space-y-4">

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

        <TransportSection data={data} meta={meta} />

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
                {[['🌅 Mañana', data.days[activeDay].morning],['☀️ Tarde', data.days[activeDay].afternoon],['🌙 Noche', data.days[activeDay].evening]].map(([label, text]) => (
                  <div key={label} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
                    <p className="text-sm text-gray-700">{text}</p>
                  </div>
                ))}
                <p className="text-xs text-right text-gray-400">Costo estimado: <strong>${data.days[activeDay].estimated_cost_usd} USD</strong></p>
              </div>
            )}
          </div>
        )}

        {data.must_know?.length > 0 && (
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
            <h2 className="font-medium text-amber-800 mb-2">⚠️ Datos importantes</h2>
            <ul className="space-y-1">
              {data.must_know.map((tip, i) => <li key={i} className="text-sm text-amber-700">• {tip}</li>)}
            </ul>
          </div>
        )}

        <div className="text-center pt-2">
          <a
            href={`/compare?destination=${encodeURIComponent(data.destination)}&origin=${encodeURIComponent(tripParams.origin)}`}
            className="text-sm text-blue-600 hover:underline"
          >
            📊 Ver opciones de gastronomía y transporte local →
          </a>
        </div>
      </div>
    </div>
  )
}

export default function ItineraryPage() {
  return <Suspense><ItineraryContent /></Suspense>
}
