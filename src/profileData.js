import { apiRequest } from './api'

const RECENT_DESTINATIONS_EVENT = 'travelgenie:recent-destinations-updated'

export async function getRecentlyViewedDestinations(accountId) {
  if (!accountId) return []
  const { items } = await apiRequest('/api/recent-destinations')
  return items
}

export async function recordRecentlyViewedDestination(accountId, destination) {
  if (!accountId || !destination?.slug || !destination?.name) return []
  const { items } = await apiRequest('/api/recent-destinations', {
    method: 'POST',
    body: { slug: destination.slug, name: destination.name },
  })
  window.dispatchEvent(new CustomEvent(RECENT_DESTINATIONS_EVENT, { detail: items }))
  return items
}

export function subscribeToRecentDestinations(callback) {
  const syncRecentDestinations = (event) => callback(event.detail)
  window.addEventListener(RECENT_DESTINATIONS_EVENT, syncRecentDestinations)
  return () => window.removeEventListener(RECENT_DESTINATIONS_EVENT, syncRecentDestinations)
}
