import Hero from '../components/Hero'
import SearchForm from '../components/SearchForm'

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      <Hero />
      <SearchForm />
      <div className="pb-16" />
    </main>
  )
}
