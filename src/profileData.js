const RECENT_DESTINATIONS_KEY = 'travelgenie-recent-destinations'
const RECENT_DESTINATIONS_EVENT = 'travelgenie:recent-destinations-updated'
const MAX_RECENT_DESTINATIONS = 3

function readRecentDestinations() {
  const raw = window.localStorage.getItem(RECENT_DESTINATIONS_KEY)
  if (!raw) return {}
  const parsed = JSON.parse(raw)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Saved recently viewed destinations are invalid.')
  }
  return parsed
}

export function getRecentlyViewedDestinations(accountId) {
  if (!accountId) return []
  try {
    const allRecent = readRecentDestinations()
    return Array.isArray(allRecent[accountId]) ? allRecent[accountId].slice(0, MAX_RECENT_DESTINATIONS) : []
  } catch (error) {
    throw new Error(`Could not load recently viewed destinations. ${error.message}`)
  }
}

export function recordRecentlyViewedDestination(accountId, destination) {
  if (!accountId || !destination?.slug || !destination?.name) return
  try {
    const allRecent = readRecentDestinations()
    const previous = Array.isArray(allRecent[accountId]) ? allRecent[accountId] : []
    const updated = [
      { slug: destination.slug, name: destination.name, viewedAt: new Date().toISOString() },
      ...previous.filter((item) => item.slug !== destination.slug),
    ].slice(0, MAX_RECENT_DESTINATIONS)
    window.localStorage.setItem(RECENT_DESTINATIONS_KEY, JSON.stringify({
      ...allRecent,
      [accountId]: updated,
    }))
    window.dispatchEvent(new Event(RECENT_DESTINATIONS_EVENT))
  } catch (error) {
    throw new Error(`Could not save this destination to your profile. ${error.message}`)
  }
}

export function subscribeToRecentDestinations(callback) {
  window.addEventListener(RECENT_DESTINATIONS_EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(RECENT_DESTINATIONS_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}
