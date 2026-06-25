'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { MapPin, Compass, CalendarRange, Wallet, Users, Search, ChevronDown } from 'lucide-react'

const PLACEHOLDER_EXAMPLES = ['Tokio', 'Bariloche', 'París', 'Lisboa', 'Cusco', 'Nueva York']

const ORIGINS = [
  'Buenos Aires, Argentina', 'Mendoza, Argentina', 'Córdoba, Argentina',
  'Madrid, España', 'Ciudad de México', 'Bogotá, Colombia', 'Lima, Perú'
]
const DURATIONS = ['3 días', '5 días', '7 días', '10 días', '2 semanas']
const BUDGETS = ['económico', 'moderado', 'premium', 'lujo']
const TRAVELERS = ['1 persona', '2 personas', 'familia con niños', 'grupo de amigos']
const SUGGESTIONS = ['Río de Janeiro', 'Cancún', 'Barcelona', 'Tokio', 'Nueva York', 'Patagonia']

function FilterField({ icon: Icon, label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span className="relative block">
        <select
          value={value}
          onChange={onChange}
          className="w-full appearance-none truncate rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-3 pr-8 text-sm text-gray-700 transition focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          {options.map(o => <option key={o}>{o}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      </span>
    </label>
  )
}

function AutocompleteField({ icon: Icon, label, value, onChange, options, listId }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <input
        value={value}
        onChange={onChange}
        list={listId}
        placeholder="Ciudad de origen"
        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-700 transition focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
      />
      <datalist id={listId}>
        {options.map(o => <option key={o} value={o} />)}
      </datalist>
    </label>
  )
}

export default function SearchForm() {
  const router = useRouter()
  const [form, setForm] = useState({
    destination: '',
    origin: ORIGINS[0],
    duration: '7 días',
    budget: 'moderado',
    travelers: '2 personas'
  })

  const [exampleIdx, setExampleIdx] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setExampleIdx(i => (i + 1) % PLACEHOLDER_EXAMPLES.length), 3000)
    return () => clearInterval(id)
  }, [])

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  function go() {
    if (!form.destination.trim()) return
    const params = new URLSearchParams(form)
    router.push(`/itinerary?${params}`)
  }

  return (
    <div className="relative mx-auto -mt-20 max-w-5xl px-6">
      <div className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-black/5 sm:p-8">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-stretch xl:gap-2">
          <div className="xl:flex-[1.2]">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <MapPin className="h-3.5 w-3.5" />
              Destino
            </label>
            <input
              value={form.destination}
              onChange={e => set('destination', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && go()}
              placeholder={`¿A dónde querés viajar? Ej: ${PLACEHOLDER_EXAMPLES[exampleIdx]}`}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-800 transition focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:flex xl:flex-[3] xl:gap-2">
            <div className="xl:flex-1 xl:min-w-0"><AutocompleteField icon={Compass} label="Desde" value={form.origin} onChange={e => set('origin', e.target.value)} options={ORIGINS} listId="origins-list" /></div>
            <div className="xl:flex-1 xl:min-w-0"><FilterField icon={CalendarRange} label="Duración" value={form.duration} onChange={e => set('duration', e.target.value)} options={DURATIONS} /></div>
            <div className="xl:flex-1 xl:min-w-0"><FilterField icon={Wallet} label="Presupuesto" value={form.budget} onChange={e => set('budget', e.target.value)} options={BUDGETS} /></div>
            <div className="xl:flex-1 xl:min-w-0"><FilterField icon={Users} label="Viajeros" value={form.travelers} onChange={e => set('travelers', e.target.value)} options={TRAVELERS} /></div>
          </div>

          <div className="flex flex-col justify-end">
            <button
              onClick={go}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 xl:w-auto"
            >
              <Search className="h-4 w-4" />
              Buscar
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
          <span className="text-xs text-gray-400">Populares:</span>
          {SUGGESTIONS.map(s => (
            <button
              key={s}
              onClick={() => set('destination', s)}
              className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-500 transition hover:border-blue-400 hover:text-blue-600"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
