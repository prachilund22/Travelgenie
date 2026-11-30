import { apiRequest } from './api'

export async function getTripJournalEntries(tripId) {
  return apiRequest(`/api/trips/${encodeURIComponent(tripId)}/journal`)
}

export async function saveTripJournalEntry(entry) {
  const newPhotos = entry.photos.filter((photo) => photo.blob instanceof Blob)
  const existingPhotos = entry.photos
    .filter((photo) => typeof photo.fileId === 'string')
    .map(({ fileId, name, type }) => ({ fileId, name, type }))
  let uploadedPhotos = []

  if (newPhotos.length) {
    const formData = new FormData()
    formData.set('tripId', String(entry.tripId))
    formData.set('entryId', String(entry.id))
    for (const photo of newPhotos) formData.append('photos', photo.blob, photo.name)
    const uploaded = await apiRequest('/api/journal-photos', { method: 'POST', body: formData })
    uploadedPhotos = uploaded.photos
  }

  const payload = {
    ...entry,
    photos: [...existingPhotos, ...uploadedPhotos],
  }
  delete payload.blob

  try {
    return await apiRequest(
      `/api/trips/${encodeURIComponent(entry.tripId)}/journal/${encodeURIComponent(entry.id)}`,
      { method: 'PUT', body: payload }
    )
  } catch (error) {
    await Promise.all(uploadedPhotos.map((photo) =>
      apiRequest(`/api/journal-photos/${encodeURIComponent(photo.fileId)}`, { method: 'DELETE' })
    )).catch((cleanupError) => {
      console.error('Could not clean up uploaded journal photos after a failed save:', cleanupError.message)
    })
    throw error
  }
}

export function deleteTripJournalEntry(entryId, tripId) {
  return apiRequest(
    `/api/trips/${encodeURIComponent(tripId)}/journal/${encodeURIComponent(entryId)}`,
    { method: 'DELETE' }
  )
}
