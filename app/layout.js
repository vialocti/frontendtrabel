import './globals.css'

export const metadata = {
  title: 'Nomado',
  description: 'Planificá tu viaje con inteligencia artificial: itinerarios, rutina diaria y comparación de precios en segundos.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
