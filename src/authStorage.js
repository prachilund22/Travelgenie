import { useEffect, useState } from 'react'
import { apiRequest } from './api.js'

const AUTH_EVENT = 'travelgenie:auth-updated'
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password. Please try again.'

let currentAccount = null
let sessionLoaded = false
let sessionLoading = false
let sessionError = ''
let sessionPromise
let authRevision = 0

function notifyAuthChange() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(AUTH_EVENT))
}

function setAuthState(account, error = '') {
  authRevision += 1
  currentAccount = account
  sessionLoaded = true
  sessionLoading = false
  sessionError = error
  sessionPromise = undefined
  notifyAuthChange()
}

export function getCurrentAccount() {
  return currentAccount
}

export async function refreshCurrentAccount() {
  if (sessionLoaded) return currentAccount
  if (sessionPromise) return sessionPromise

  sessionLoading = true
  sessionError = ''
  notifyAuthChange()
  const requestRevision = authRevision
  sessionPromise = apiRequest('/api/auth/me')
    .then((account) => {
      if (requestRevision !== authRevision) return currentAccount
      setAuthState(account)
      return account
    })
    .catch((error) => {
      if (requestRevision !== authRevision) return currentAccount
      if (error.status === 401) {
        setAuthState(null)
        return null
      }
      sessionLoading = false
      sessionError = error.message
      sessionPromise = undefined
      notifyAuthChange()
      return null
    })

  return sessionPromise
}

export async function createAccount({ name, email, password }) {
  const normalizedName = typeof name === 'string' ? name.trim() : ''
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  if (!normalizedName || !normalizedEmail || !password) {
    throw new Error('Enter your name, email, and password.')
  }
  if (normalizedName.length > 100) throw new Error('Enter a name between 1 and 100 characters.')
  if (password.length < 8) throw new Error('Choose a password with at least 8 characters.')
  return apiRequest('/api/auth/signup', {
    method: 'POST',
    body: { name: normalizedName, email: normalizedEmail, password },
  })
}

export async function loginAccount({ email, password }) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  try {
    const account = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email: normalizedEmail, password },
    })
    setAuthState(account)
    return account
  } catch (error) {
    if (error.status === 401) throw new Error(INVALID_CREDENTIALS_MESSAGE)
    throw error
  }
}

export async function updateCurrentAccountProfile(updates) {
  if (!currentAccount) throw new Error('Please log in to update your profile.')
  const account = await apiRequest('/api/auth/profile', {
    method: 'PATCH',
    body: updates,
  })
  setAuthState(account)
  return account
}

export async function logoutAccount() {
  await apiRequest('/api/auth/logout', { method: 'POST' })
  setAuthState(null)
}

export function useAuthState() {
  const [state, setState] = useState(() => ({
    account: currentAccount,
    loading: !sessionLoaded,
    error: sessionError,
  }))

  useEffect(() => {
    const syncAuth = () => setState({
      account: currentAccount,
      loading: sessionLoading,
      error: sessionError,
    })
    window.addEventListener(AUTH_EVENT, syncAuth)
    void refreshCurrentAccount()
    return () => window.removeEventListener(AUTH_EVENT, syncAuth)
  }, [])

  return state
}

export function useCurrentAccount() {
  return useAuthState().account
}
