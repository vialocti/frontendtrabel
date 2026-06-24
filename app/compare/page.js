'use client'
import { useState } from 'react'
import { comparePrices } from '../../lib/api'

export default function ComparePage() {
  const [destination, setDestination] = useState('')
  const [category, setCategory] = useState('transport')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function search() {
    if (!destination.trim()) return
    setLoading(true); setError(null); setData(null)
    try {
      const result = await comparePrices(destination, category)
      setData(result)
    } catch(e) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-xl mx-auto">
        <a href="/" className="text-sm text-gray-400 hover:text-blue-600 transition">← Volver</a>
        <h1 className="text-xl font-semibold text-gray-800 mt-3 mb-6">📊 Comparador de precios</h1>

        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4">
          <div className="flex gap-2 mb-3">
            <input value={destination} onChange={e => setDestination(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && search()}
              placeholder="Destino (ej: Tokio, París...)"
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"/>
            <select value={category} onChange={e => setCategory(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
              <option value="transport">Transporte</option>
              <option value="hotels">Hoteles</option>
            </select>
          </div>
          <button onClick={search} disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition">
            {loading ? 'Consultando...' : 'Comparar'}
          </button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">{error}</div>}

        {data && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-xl border border-gray-100 p-4 text-center">
                <p className="text-xs text-gray-400">Desde</p>
                <p className="text-xl font-semibold text-green-600">${data.summary?.min_usd} <span className="text-xs font-normal text-gray-400">USD</span></p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 text-center">
                <p className="text-xs text-gray-400">Hasta</p>
                <p className="text-xl font-semibold text-blue-600">${data.summary?.max_usd} <span className="text-xs font-normal text-gray-400">USD</span></p>
              </div>
            </div>

            {data.options?.map((opt, i) => (
              <div key={i} className={`bg-white rounded-xl border p-4 ${opt.recommended ? 'border-blue-300 ring-1 ring-blue-200' : 'border-gray-100'}`}>
                {opt.recommended && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full mb-2 inline-block">✓ Mejor opción</span>}
                <div className="flex justify-between items-start">
                  <p className="font-medium text-gray-800 text-sm">{opt.name}</p>
                  <p className="text-blue-600 font-semibold">${opt.price_usd}<span className="text-xs font-normal text-gray-400"> USD</span></p>
                </div>
                <p className="text-xs text-gray-500 mt-1 mb-2">{opt.description}</p>
                <div className="flex gap-2 flex-wrap">
                  {opt.pros?.map(p => <span key={p} className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">✓ {p}</span>)}
                  {opt.cons?.map(c => <span key={c} className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full">✗ {c}</span>)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
