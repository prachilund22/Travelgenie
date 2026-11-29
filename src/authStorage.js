import { useEffect, useState } from 'react'

const ACCOUNTS_KEY = 'travelgenie-accounts'
const SESSION_KEY = 'travelgenie-session'
const AUTH_EVENT = 'travelgenie:auth-updated'
const PASSWORD_ITERATIONS = 210_000
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password. Please try again.'

function getStorage() {
  if (typeof window === 'undefined') {
    throw new Error('Accounts are only available in a browser.')
  }
  return window.localStorage
}

function readAccounts() {
  const rawAccounts = getStorage().getItem(ACCOUNTS_KEY)
  if (!rawAccounts) return []

  const accounts = JSON.parse(rawAccounts)
  if (!Array.isArray(accounts)) {
    throw new Error('Saved account data is invalid. Clear this browser’s Travelgenie account data and sign up again.')
  }
  return accounts
}

function encodeBase64(bytes) {
  return window.btoa(String.fromCharCode(...bytes))
}

function decodeBase64(value) {
  return Uint8Array.from(window.atob(value), (character) => character.charCodeAt(0))
}

async function hashPassword(password, salt) {
  if (!window.crypto?.subtle) {
    throw new Error('Secure password processing is unavailable. Open Travelgenie on localhost or a secure HTTPS connection.')
  }

  const key = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await window.crypto.subtle.deriveBits({
    name: 'PBKDF2',
    salt,
    iterations: PASSWORD_ITERATIONS,
    hash: 'SHA-256',
  }, key, 256)
  return new Uint8Array(bits)
}

function saveSession(account) {
  const user = {
    id: account.id,
    name: account.name,
    email: account.email,
    dateOfBirth: account.dateOfBirth || '',
    notifications: {
      birthday: account.notifications?.birthday ?? true,
      returnReminder: account.notifications?.returnReminder ?? true,
    },
    travelQuote: account.travelQuote || '',
    birthdayGreetingSeenYear: account.birthdayGreetingSeenYear || null,
    returnVisitDays: account.returnVisitDays || null,
    loginAt: account.lastLoginAt || null,
    returnReminderSeenLoginAt: account.returnReminderSeenLoginAt || null,
  }
  getStorage().setItem(SESSION_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event(AUTH_EVENT))
  return user
}

export function getCurrentAccount() {
  try {
    const rawSession = getStorage().getItem(SESSION_KEY)
    if (!rawSession) return null
    const user = JSON.parse(rawSession)
    return user && typeof user.id === 'string' && typeof user.email === 'string' ? user : null
  } catch {
    return null
  }
}

export async function createAccount({ name, email, password }) {
  const normalizedName = name.trim()
  const normalizedEmail = email.trim().toLowerCase()
  if (!normalizedName || !normalizedEmail || !password) {
    throw new Error('Enter your name, email, and password.')
  }
  if (password.length < 8) {
    throw new Error('Choose a password with at least 8 characters.')
  }

  const accounts = readAccounts()
  if (accounts.some((account) => account.email === normalizedEmail)) {
    throw new Error('An account with this email already exists. Please log in instead.')
  }

  const salt = window.crypto.getRandomValues(new Uint8Array(16))
  const verifier = await hashPassword(password, salt)
  const account = {
    id: window.crypto.randomUUID(),
    name: normalizedName,
    email: normalizedEmail,
    passwordSalt: encodeBase64(salt),
    passwordVerifier: encodeBase64(verifier),
    createdAt: new Date().toISOString(),
    dateOfBirth: '',
    notifications: { birthday: true, returnReminder: true },
    travelQuote: '',
    birthdayGreetingSeenYear: null,
    lastLoginAt: null,
    returnReminderSeenLoginAt: null,
  }

  try {
    getStorage().setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, account]))
    return { id: account.id, name: account.name, email: account.email }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new Error('There is not enough browser storage to create an account. Free up browser storage and try again.')
    }
    throw new Error(`Could not save your account. ${error.message}`)
  }
}

export async function loginAccount({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const account = readAccounts().find((item) => item.email === normalizedEmail)
  if (!account) throw new Error(INVALID_CREDENTIALS_MESSAGE)

  let storedVerifier
  try {
    storedVerifier = decodeBase64(account.passwordVerifier)
    const salt = decodeBase64(account.passwordSalt)
    const verifier = await hashPassword(password, salt)
    if (
      verifier.length !== storedVerifier.length ||
      !verifier.every((value, index) => value === storedVerifier[index])
    ) {
      throw new Error(INVALID_CREDENTIALS_MESSAGE)
    }
  } catch (error) {
    if (error.message === INVALID_CREDENTIALS_MESSAGE) throw error
    throw new Error(`Could not verify this account. ${error.message}`)
  }

  try {
    const now = new Date()
    const previousLogin = account.lastLoginAt ? new Date(account.lastLoginAt) : null
    const elapsedDays = previousLogin && !Number.isNaN(previousLogin.getTime())
      ? Math.floor((now.getTime() - previousLogin.getTime()) / 86_400_000)
      : 0
    const signedInAccount = {
      ...account,
      lastLoginAt: now.toISOString(),
      returnVisitDays: elapsedDays >= 30 ? elapsedDays : null,
    }
    const accounts = readAccounts().map((item) => item.id === account.id ? signedInAccount : item)
    getStorage().setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
    return saveSession(signedInAccount)
  } catch (error) {
    throw new Error(`Could not keep you signed in. ${error.message}`)
  }
}

export function updateCurrentAccountProfile(updates) {
  const session = getCurrentAccount()
  if (!session) throw new Error('Please log in to update your profile.')

  const profileUpdates = {}
  if (Object.hasOwn(updates, 'name')) {
    const name = updates.name.trim()
    if (!name || name.length > 100) throw new Error('Enter a name between 1 and 100 characters.')
    profileUpdates.name = name
  }
  if (Object.hasOwn(updates, 'dateOfBirth')) {
    const dateOfBirth = updates.dateOfBirth
    if (dateOfBirth) {
      const [year, month, day] = dateOfBirth.split('-').map(Number)
      const parsedDate = new Date(year, month - 1, day)
      const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) &&
        parsedDate.getFullYear() === year &&
        parsedDate.getMonth() === month - 1 &&
        parsedDate.getDate() === day
      if (!isValidDate) throw new Error('Choose a valid date of birth.')
    }
    profileUpdates.dateOfBirth = dateOfBirth
  }
  if (Object.hasOwn(updates, 'notifications')) {
    const { birthday, returnReminder } = updates.notifications
    if (typeof birthday !== 'boolean' || typeof returnReminder !== 'boolean') {
      throw new Error('Notification preferences are invalid.')
    }
    profileUpdates.notifications = { birthday, returnReminder }
  }
  if (Object.hasOwn(updates, 'travelQuote')) {
    const travelQuote = updates.travelQuote.trim()
    if (travelQuote.length > 280) throw new Error('Keep your travel quote under 280 characters.')
    profileUpdates.travelQuote = travelQuote
  }
  if (Object.hasOwn(updates, 'birthdayGreetingSeenYear')) {
    profileUpdates.birthdayGreetingSeenYear = updates.birthdayGreetingSeenYear
  }
  if (Object.hasOwn(updates, 'returnReminderSeenLoginAt')) {
    profileUpdates.returnReminderSeenLoginAt = updates.returnReminderSeenLoginAt
  }

  try {
    const accounts = readAccounts()
    const existingAccount = accounts.find((item) => item.id === session.id)
    if (!existingAccount) throw new Error('Your saved account could not be found.')
    const updatedAccount = { ...existingAccount, ...profileUpdates }
    getStorage().setItem(ACCOUNTS_KEY, JSON.stringify(
      accounts.map((item) => item.id === session.id ? updatedAccount : item)
    ))
    return saveSession(updatedAccount)
  } catch (error) {
    throw new Error(`Could not save your profile. ${error.message}`)
  }
}

export function logoutAccount() {
  getStorage().removeItem(SESSION_KEY)
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function useCurrentAccount() {
  const [account, setAccount] = useState(() => getCurrentAccount())

  useEffect(() => {
    const syncAccount = () => setAccount(getCurrentAccount())
    window.addEventListener(AUTH_EVENT, syncAccount)
    window.addEventListener('storage', syncAccount)
    return () => {
      window.removeEventListener(AUTH_EVENT, syncAccount)
      window.removeEventListener('storage', syncAccount)
    }
  }, [])

  return account
}
