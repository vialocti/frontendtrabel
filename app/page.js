'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const ORIGINS = [
  'Buenos Aires, Argentina', 'Mendoza, Argentina', 'Córdoba, Argentina',
  'Madrid, España', 'Ciudad de México', 'Bogotá, Colombia', 'Lima, Perú'
]
const SUGGESTIONS = ['Río de Janeiro', 'Cancún', 'Barcelona', 'Tokio', 'Nueva York', 'Patagonia']

export default function Home() {
  const router = useRouter()
  const [form, setForm] = useState({
    destination: '',
    origin: 'Buenos Aires, Argentina',
    duration: '7 días',
    budget: 'moderado',
    travelers: '2 personas'
  })

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  function go() {
    if (!form.destination.trim()) return
    const params = new URLSearchParams(form)
    router.push(`/itinerary?${params}`)
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-xl">

        <div className="text-center mb-8">
          <div className="text-4xl mb-3">✈️</div>
          <h1 className="text-2xl font-semibold text-gray-800">Tu agencia de viajes IA</h1>
          <p className="text-gray-500 text-sm mt-1">Ingresá tu destino y armamos el itinerario completo</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Desde</label>
            <select value={form.origin} onChange={e => set('origin', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
              {ORIGINS.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Duración</label>
            <select value={form.duration} onChange={e => set('duration', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
              {['3 días','5 días','7 días','10 días','2 semanas'].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Presupuesto</label>
            <select value={form.budget} onChange={e => set('budget', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
              {['económico','moderado','premium','lujo'].map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Viajeros</label>
            <select value={form.travelers} onChange={e => set('travelers', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
              {['1 persona','2 personas','familia con niños','grupo de amigos'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          <input
            value={form.destination}
            onChange={e => set('destination', e.target.value)}
            onKeyDown={e => e.key === 'Enter' && go()}
            placeholder="¿A dónde querés viajar?"
            className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button onClick={go}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
            Buscar
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-gray-400 self-center">Populares:</span>
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => set('destination', s)}
              className="text-xs px-3 py-1 border border-gray-200 rounded-full text-gray-500 hover:border-blue-400 hover:text-blue-600 transition">
              {s}
            </button>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100 flex justify-center gap-4">
          <a href="/compare" className="text-sm text-gray-500 hover:text-blue-600 transition">
            📊 Comparar precios
          </a>
          <a href="/search" className="text-sm text-gray-500 hover:text-blue-600 transition">
            🔍 Buscar por preferencias
          </a>
        </div>

      </div>
    </main>
  )
}
