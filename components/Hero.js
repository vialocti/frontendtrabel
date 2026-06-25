import { Plane, Sparkles, ShieldCheck, Clock3 } from 'lucide-react'

const STATS = [
  { icon: Sparkles, label: 'Itinerarios generados', value: '+10.000' },
  { icon: Clock3, label: 'Tiempo de armado', value: '< 30 seg' },
  { icon: ShieldCheck, label: 'Precios comparados', value: 'En tiempo real' },
]

export default function Hero() {
  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-blue-600 to-sky-500 pb-28 pt-10">
      {/* decorative glow blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-sky-300/30 blur-3xl" />
      <div className="pointer-events-none absolute top-10 right-0 h-80 w-80 rounded-full bg-indigo-400/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

      <div className="relative mx-auto flex max-w-5xl items-center justify-between px-6">
        <div className="flex items-center gap-2 text-white">
          <Plane className="h-6 w-6 -rotate-45" />
          <span className="text-lg font-semibold tracking-tight">Trotamundos IA</span>
        </div>
        <nav className="hidden gap-6 text-sm font-medium text-white/80 sm:flex">
          <a href="/compare" className="transition hover:text-white">Comparar precios</a>
          <a href="/search" className="transition hover:text-white">Buscar por preferencias</a>
        </nav>
      </div>

      <div className="relative mx-auto mt-12 max-w-3xl px-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Tu próximo viaje, planificado en segundos
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-white/80 sm:text-lg">
          Decinos a dónde querés ir y armamos el itinerario día por día, con rutina diaria
          y comparación de precios incluida.
        </p>

        <dl className="mx-auto mt-10 grid grid-cols-3 gap-4 text-white">
          {STATS.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <Icon className="h-5 w-5 text-white/90" />
              <dd className="text-lg font-semibold">{value}</dd>
              <dt className="text-xs text-white/90">{label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </header>
  )
}
