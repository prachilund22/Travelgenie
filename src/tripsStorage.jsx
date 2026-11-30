import { useEffect, useState } from 'react'
import { apiRequest } from './api'
import { useCurrentAccount } from './authStorage'

const TRIPS_EVENT = 'trips:updated'

function publishTrips(trips) {
  window.dispatchEvent(new CustomEvent(TRIPS_EVENT, { detail: trips }))
}

export function useTrips() {
  const account = useCurrentAccount()
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if (!account) {
      setTrips([])
      setLoading(false)
      setError('')
      return undefined
    }

    setLoading(true)
    setError('')
    apiRequest('/api/trips')
      .then((savedTrips) => {
        if (active) setTrips(savedTrips)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    const syncTrips = (event) => {
      if (Array.isArray(event.detail)) setTrips(event.detail)
    }
    window.addEventListener(TRIPS_EVENT, syncTrips)
    return () => {
      active = false
      window.removeEventListener(TRIPS_EVENT, syncTrips)
    }
  }, [account?.id])

  const addTrip = async (tripData) => {
    if (!account) throw new Error('Please log in before saving a booking.')
    setError('')
    const savedTrip = await apiRequest('/api/trips', { method: 'POST', body: tripData })
    const nextTrips = [...trips, savedTrip]
    setTrips(nextTrips)
    publishTrips(nextTrips)
    return savedTrip
  }

  const deleteTrip = async (tripId) => {
    if (!account) throw new Error('Please log in before changing your trips.')
    setError('')
    try {
      await apiRequest(`/api/trips/${encodeURIComponent(tripId)}`, { method: 'DELETE' })
      const nextTrips = trips.filter((trip) => trip.id !== tripId)
      setTrips(nextTrips)
      publishTrips(nextTrips)
    } catch (deleteError) {
      setError(deleteError.message)
      return false
    }
    return true
  }

  return { trips, addTrip, deleteTrip, loading, error }
}
