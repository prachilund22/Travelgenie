export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {})
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  let body = options.body

  if (body !== undefined && body !== null && !isFormData && typeof body !== 'string') {
    headers.set('Content-Type', 'application/json')
    body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(path, {
      ...options,
      headers,
      body,
      credentials: 'same-origin',
    })
  } catch (error) {
    throw new Error(`Could not connect to Travelgenie server. ${error.message}`)
  }

  const contentType = response.headers.get('content-type') || ''
  const result = contentType.includes('application/json')
    ? await response.json()
    : null

  if (!response.ok) {
    const error = new Error(result?.error || `The request failed (${response.status}).`)
    error.status = response.status
    throw error
  }

  return result
}
