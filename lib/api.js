const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })
  const data = await res.json()
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Error del servidor')
  }
  return data.data
}

// ─── Itinerarios ──────────────────────────────────────────────
export async function generateItinerary(params) {
  return apiFetch('/api/itinerary/generate', {
    method: 'POST',
    body: JSON.stringify(params)
  })
}

export async function getDestinationTip(destination, question) {
  return apiFetch('/api/itinerary/tips', {
    method: 'POST',
    body: JSON.stringify({ destination, question })
  })
}

// ─── Comparaciones ────────────────────────────────────────────
export async function comparePrices(destination, category) {
  return apiFetch('/api/compare/prices', {
    method: 'POST',
    body: JSON.stringify({ destination, category })
  })
}

export async function compareDestinations(destA, destB, criteria) {
  return apiFetch('/api/compare/destinations', {
    method: 'POST',
    body: JSON.stringify({ destA, destB, criteria })
  })
}

// ─── Búsqueda ─────────────────────────────────────────────────
export async function searchByPreferences(params) {
  return apiFetch('/api/search/destinations', {
    method: 'POST',
    body: JSON.stringify(params)
  })
}

export async function getPopularDestinations(region = 'Latinoamérica') {
  return apiFetch(`/api/search/popular?region=${encodeURIComponent(region)}`)
}
