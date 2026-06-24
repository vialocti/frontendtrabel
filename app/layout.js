import './globals.css'

export const metadata = {
  title: 'Travel Agency AI',
  description: 'Planificá tu viaje con inteligencia artificial',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
