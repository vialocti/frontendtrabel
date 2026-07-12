'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { MapPin, Compass, CalendarDays, Wallet, Users, Search, ChevronDown, Plus, Minus } from 'lucide-react'

const PLACEHOLDER_EXAMPLES = ['Tokio', 'Bariloche', 'París', 'Lisboa', 'Cusco', 'Nueva York']
const ORIGINS = [
  'Buenos Aires, Argentina', 'Mendoza, Argentina', 'Córdoba, Argentina',
  'Madrid, España', 'Ciudad de México', 'Bogotá, Colombia', 'Lima, Perú'
]
const BUDGETS = ['económico', 'moderado', 'premium', 'lujo']
const SUGGESTIONS = ['Río de Janeiro', 'Cancún', 'Barcelona', 'Tokio', 'Nueva York', 'Patagonia']
const CHILD_AGES = Array.from({ length: 18 }, (_, i) => i)

function today() {
  return new Date().toISOString().split('T')[0]
}
function addDays(dateStr, n) {
  const d = new Date(dateStr || today())
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}
function computeDuration(a, b) {
  const days = Math.round((new Date(b) - new Date(a)) / 86400000)
  return days > 0 ? `${days} día${days !== 1 ? 's' : ''}` : '7 días'
}

function FilterField({ icon: Icon, label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span className="relative block">
        <select value={value} onChange={onChange}
          className="w-full appearance-none truncate rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-3 pr-8 text-sm text-gray-700 transition focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100">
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
      <input value={value} onChange={onChange} list={listId} placeholder="Ciudad de origen"
        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-700 transition focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100" />
      <datalist id={listId}>
        {options.map(o => <option key={o} value={o} />)}
      </datalist>
    </label>
  )
}

function DateField({ icon: Icon, label, value, onChange, min, max }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <input type="date" value={value} onChange={onChange} min={min} max={max}
        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-700 transition focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100" />
    </label>
  )
}

function Counter({ label, sublabel, value, onChange, min = 0, max = 9 }) {
  return (
    <div className="flex items-center justify-between border-b border-gray-100 py-3 last:border-0">
      <div>
        <p className="text-sm font-medium text-gray-800">{label}</p>
        {sublabel && <p className="text-xs text-gray-400">{sublabel}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition hover:border-blue-400 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30">
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-5 text-center text-sm font-semibold text-gray-800">{value}</span>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition hover:border-blue-400 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30">
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

function TravelerPicker({ adults, children, childAges, onAdults, onChildren, onChildAge }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const summary = [
    `${adults} adulto${adults !== 1 ? 's' : ''}`,
    children > 0 ? `${children} niño${children !== 1 ? 's' : ''}` : ''
  ].filter(Boolean).join(', ')

  return (
    <div className="relative" ref={ref}>
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
        <Users className="h-3.5 w-3.5" />
        Viajeros
      </label>
      <button type="button" onClick={() => setOpen(o => !o)}
        className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-700 transition hover:border-blue-300 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100">
        <span className="truncate">{summary}</span>
        <ChevronDown className={`h-4 w-4 flex-shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 min-w-[280px] rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/5">
          <Counter label="Adultos" sublabel="13 años o más" value={adults} onChange={onAdults} min={1} />
          <Counter label="Niños" sublabel="0 a 12 años" value={children} onChange={onChildren} />

          {children > 0 && (
            <div className="mt-3 border-t border-gray-100 pt-3">
              <p className="mb-2 text-xs font-medium text-gray-500">Edad de los niños</p>
              <div className="space-y-2">
                {Array.from({ length: children }).map((_, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-14 flex-shrink-0 text-xs text-gray-500">Niño {i + 1}</span>
                    <span className="relative flex-1">
                      <select value={childAges[i] ?? 0} onChange={e => onChildAge(i, Number(e.target.value))}
                        className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 py-1.5 pl-2 pr-7 text-xs text-gray-700 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100">
                        {CHILD_AGES.map(a => (
                          <option key={a} value={a}>{a === 0 ? 'Menos de 1 año' : `${a} año${a !== 1 ? 's' : ''}`}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-400" />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button type="button" onClick={() => setOpen(false)}
            className="mt-4 w-full rounded-xl bg-blue-600 py-2 text-sm font-semibold text-white transition hover:bg-blue-700">
            Listo
          </button>
        </div>
      )}
    </div>
  )
}

export default function SearchForm() {
  const router = useRouter()
  const [form, setForm] = useState({
    destination: '',
    origin: ORIGINS[0],
    checkIn: addDays(today(), 30),
    checkOut: addDays(today(), 37),
    adults: 2,
    children: 0,
    childAges: [],
    budget: 'moderado',
  })

  const [exampleIdx, setExampleIdx] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setExampleIdx(i => (i + 1) % PLACEHOLDER_EXAMPLES.length), 3000)
    return () => clearInterval(id)
  }, [])

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  function setAdults(v) { set('adults', v) }
  function setChildren(v) {
    setForm(f => ({
      ...f,
      children: v,
      childAges: Array.from({ length: v }, (_, i) => f.childAges[i] ?? 0)
    }))
  }
  function setChildAge(i, age) {
    setForm(f => {
      const ages = [...f.childAges]
      ages[i] = age
      return { ...f, childAges: ages }
    })
  }

  function go() {
    if (!form.destination.trim()) return
    const travelersSummary = [
      `${form.adults} adulto${form.adults !== 1 ? 's' : ''}`,
      form.children > 0 ? `${form.children} niño${form.children !== 1 ? 's' : ''}` : ''
    ].filter(Boolean).join(', ')

    const params = new URLSearchParams({
      destination: form.destination,
      origin: form.origin,
      checkIn: form.checkIn,
      checkOut: form.checkOut,
      adults: form.adults,
      children: form.children,
      childAges: form.childAges.join(','),
      budget: form.budget,
      travelers: travelersSummary,
      duration: form.checkIn && form.checkOut ? computeDuration(form.checkIn, form.checkOut) : '7 días',
    })
    router.push(`/itinerary?${params}`)
  }

  return (
    <div className="relative mx-auto -mt-20 max-w-5xl px-6">
      <div className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-black/5 sm:p-8">

        {/* Row 1: destino + fechas + viajeros + buscar */}
        <div className="flex flex-col gap-3 xl:flex-row xl:items-stretch xl:gap-2">
          <div className="xl:flex-[1.4]">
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

          <div className="xl:flex-[0.8]">
            <DateField
              icon={CalendarDays}
              label="Entrada"
              value={form.checkIn}
              onChange={e => {
                const val = e.target.value
                set('checkIn', val)
                if (form.checkOut && val >= form.checkOut) set('checkOut', addDays(val, 7))
              }}
              min={today()}
            />
          </div>

          <div className="xl:flex-[0.8]">
            <DateField
              icon={CalendarDays}
              label="Salida"
              value={form.checkOut}
              onChange={e => set('checkOut', e.target.value)}
              min={form.checkIn ? addDays(form.checkIn, 1) : today()}
            />
          </div>

          <div className="xl:flex-[1]">
            <TravelerPicker
              adults={form.adults}
              children={form.children}
              childAges={form.childAges}
              onAdults={setAdults}
              onChildren={setChildren}
              onChildAge={setChildAge}
            />
          </div>

          <div className="flex flex-col justify-end">
            <button onClick={go}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 xl:w-auto">
              <Search className="h-4 w-4" />
              Buscar
            </button>
          </div>
        </div>

        {/* Row 2: origen + presupuesto */}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AutocompleteField icon={Compass} label="Desde" value={form.origin} onChange={e => set('origin', e.target.value)} options={ORIGINS} listId="origins-list" />
          <FilterField icon={Wallet} label="Presupuesto" value={form.budget} onChange={e => set('budget', e.target.value)} options={BUDGETS} />
        </div>

        {/* Populares */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
          <span className="text-xs text-gray-400">Populares:</span>
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => set('destination', s)}
              className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-500 transition hover:border-blue-400 hover:text-blue-600">
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
