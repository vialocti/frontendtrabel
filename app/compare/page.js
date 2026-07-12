'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { comparePrices } from '../../lib/api'
import { UtensilsCrossed, Bus, ArrowLeft, RefreshCw } from 'lucide-react'

const CATEGORIES = [
  { value: 'gastronomy',      label: 'Gastronomía',      icon: UtensilsCrossed, desc: 'Restaurantes, mercados y opciones de comida local' },
  { value: 'local_transport', label: 'Transporte local',  icon: Bus,             desc: 'Metro, buses, taxis y movilidad dentro de la ciudad' },
]

function ComparePage() {
  const params     = useSearchParams()
  const router     = useRouter()
  const destination = params.get('destination') || ''
  const origin      = params.get('origin')      || ''

  const [category, setCategory] = useState('gastronomy')
  const [data,     setData]     = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState(null)

  async function search(cat = category) {
    if (!destination) return
    setLoading(true); setError(null); setData(null)
    try {
      setData(await comparePrices(destination, cat))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { search() }, [])

  function switchCategory(cat) {
    setCategory(cat)
    search(cat)
  }

  if (!destination) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Visitá esta sección desde el resultado de un itinerario.</p>
          <button onClick={() => router.push('/')} className="text-sm text-blue-600 hover:underline">← Ir al inicio</button>
        </div>
      </div>
    )
  }

  const backUrl = origin
    ? `/itinerary?destination=${encodeURIComponent(destination)}&origin=${encodeURIComponent(origin)}`
    : '/'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-3">
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition">
          <ArrowLeft className="h-4 w-4" />
          Volver
        </button>
        <span className="text-gray-200">|</span>
        <div>
          <h1 className="text-base font-semibold text-gray-800">Opciones en {destination}</h1>
          {origin && <p className="text-xs text-gray-400">Desde {origin}</p>}
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-6 py-6 space-y-5">

        {/* Category tabs */}
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.map(({ value, label, icon: Icon, desc }) => (
            <button key={value} onClick={() => switchCategory(value)}
              className={`flex flex-col items-start gap-1 rounded-2xl border p-4 text-left transition ${
                category === value
                  ? 'border-blue-400 bg-blue-50 ring-1 ring-blue-200'
                  : 'border-gray-200 bg-white hover:border-blue-200'
              }`}>
              <span className={`flex items-center gap-2 font-medium text-sm ${category === value ? 'text-blue-700' : 'text-gray-700'}`}>
                <Icon className="h-4 w-4" />
                {label}
              </span>
              <span className="text-xs text-gray-400 leading-snug">{desc}</span>
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center gap-3 py-12 text-gray-400">
            <RefreshCw className="h-6 w-6 animate-spin text-blue-500" />
            <p className="text-sm">Buscando opciones en {destination}...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Results */}
        {data && !loading && (
          <div className="space-y-3">
            {(data.summary?.min_usd || data.summary?.max_usd) && (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-gray-100 bg-white p-4 text-center">
                  <p className="text-xs text-gray-400">Desde</p>
                  <p className="text-xl font-semibold text-green-600">
                    ${data.summary.min_usd} <span className="text-xs font-normal text-gray-400">USD</span>
                  </p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-white p-4 text-center">
                  <p className="text-xs text-gray-400">Hasta</p>
                  <p className="text-xl font-semibold text-blue-600">
                    ${data.summary.max_usd} <span className="text-xs font-normal text-gray-400">USD</span>
                  </p>
                </div>
              </div>
            )}

            {data.options?.map((opt, i) => (
              <div key={i} className={`rounded-xl border bg-white p-4 ${opt.recommended ? 'border-blue-300 ring-1 ring-blue-200' : 'border-gray-100'}`}>
                {opt.recommended && (
                  <span className="mb-2 inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">✓ Mejor opción</span>
                )}
                <div className="flex items-start justify-between">
                  <p className="text-sm font-medium text-gray-800">{opt.name}</p>
                  <p className="font-semibold text-blue-600">
                    ${opt.price_usd}<span className="text-xs font-normal text-gray-400"> USD</span>
                  </p>
                </div>
                <p className="mt-1 mb-2 text-xs text-gray-500">{opt.description}</p>
                <div className="flex flex-wrap gap-2">
                  {opt.pros?.map(p => <span key={p} className="rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700">✓ {p}</span>)}
                  {opt.cons?.map(c => <span key={c} className="rounded-full bg-red-50 px-2 py-0.5 text-xs text-red-600">✗ {c}</span>)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function ComparePageWrapper() {
  return <Suspense><ComparePage /></Suspense>
}
