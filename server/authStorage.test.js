import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import {
  createAccount,
  getCurrentAccount,
  loginAccount,
  logoutAccount,
  updateCurrentAccountProfile,
} from '../src/authStorage.js'

const storageValues = new Map()
const localStorage = {
  getItem(key) {
    return storageValues.get(key) ?? null
  },
  setItem(key, value) {
    storageValues.set(key, String(value))
  },
  removeItem(key) {
    storageValues.delete(key)
  },
}

beforeEach(() => {
  storageValues.clear()
  globalThis.window = {
    localStorage,
    crypto: globalThis.crypto,
    btoa: globalThis.btoa,
    atob: globalThis.atob,
    dispatchEvent() {},
  }
})

test('sign up saves a password verifier and requires a separate login', async () => {
  const account = await createAccount({
    name: 'Travel User',
    email: 'TRAVELER@example.com',
    password: 'safe-password-123',
  })
  const savedAccounts = JSON.parse(localStorage.getItem('travelgenie-accounts'))

  assert.equal(account.name, 'Travel User')
  assert.equal(account.email, 'traveler@example.com')
  assert.equal(getCurrentAccount(), null)
  assert.equal(savedAccounts.length, 1)
  assert.equal(savedAccounts[0].password, undefined)
  assert.notEqual(savedAccounts[0].passwordVerifier, 'safe-password-123')
  assert.ok(savedAccounts[0].passwordSalt)
})

test('sign up rejects duplicate emails and mismatched account inputs', async () => {
  await createAccount({ name: 'Travel User', email: 'traveler@example.com', password: 'safe-password-123' })

  await assert.rejects(
    createAccount({ name: 'Other User', email: 'TRAVELER@example.com', password: 'another-password' }),
    /already exists/
  )
  await assert.rejects(
    createAccount({ name: 'Other User', email: 'other@example.com', password: 'short' }),
    /at least 8 characters/
  )
})

test('login checks the password, restores the session, and logout clears it', async () => {
  const createdAccount = await createAccount({
    name: 'Travel User',
    email: 'traveler@example.com',
    password: 'safe-password-123',
  })
  assert.equal(getCurrentAccount(), null)

  await assert.rejects(
    loginAccount({ email: 'traveler@example.com', password: 'incorrect-password' }),
    /Invalid email or password/
  )
  await assert.rejects(
    loginAccount({ email: 'missing@example.com', password: 'safe-password-123' }),
    /Invalid email or password/
  )

  const loggedInAccount = await loginAccount({
    email: 'TRAVELER@example.com',
    password: 'safe-password-123',
  })
  assert.equal(loggedInAccount.id, createdAccount.id)
  assert.equal(getCurrentAccount().email, 'traveler@example.com')
  logoutAccount()
  assert.equal(getCurrentAccount(), null)
})

test('profile changes are saved to the account and restored on the active session', async () => {
  await createAccount({ name: 'Travel User', email: 'traveler@example.com', password: 'safe-password-123' })
  await loginAccount({ email: 'traveler@example.com', password: 'safe-password-123' })

  const updated = updateCurrentAccountProfile({
    name: 'Updated Traveler',
    dateOfBirth: '1990-06-15',
    notifications: { birthday: true, returnReminder: false },
    travelQuote: 'The world is waiting.',
  })
  const savedAccount = JSON.parse(localStorage.getItem('travelgenie-accounts'))[0]

  assert.equal(updated.name, 'Updated Traveler')
  assert.equal(updated.dateOfBirth, '1990-06-15')
  assert.deepEqual(updated.notifications, { birthday: true, returnReminder: false })
  assert.equal(updated.travelQuote, 'The world is waiting.')
  assert.equal(savedAccount.name, 'Updated Traveler')
  assert.equal(savedAccount.travelQuote, 'The world is waiting.')
})

test('profile changes reject future dates of birth and overly long quotes', async () => {
  await createAccount({ name: 'Travel User', email: 'traveler@example.com', password: 'safe-password-123' })
  await loginAccount({ email: 'traveler@example.com', password: 'safe-password-123' })

  assert.throws(
    () => updateCurrentAccountProfile({ dateOfBirth: '2999-01-01' }),
    /not in the future/
  )
  assert.throws(
    () => updateCurrentAccountProfile({ dateOfBirth: '1990-02-31' }),
    /not in the future/
  )
  assert.throws(
    () => updateCurrentAccountProfile({ travelQuote: 'x'.repeat(281) }),
    /under 280 characters/
  )
})

test('login records a welcome-back reminder after at least 30 days away', async () => {
  await createAccount({ name: 'Travel User', email: 'traveler@example.com', password: 'safe-password-123' })
  const savedAccounts = JSON.parse(localStorage.getItem('travelgenie-accounts'))
  savedAccounts[0].lastLoginAt = new Date(Date.now() - 31 * 86_400_000).toISOString()
  localStorage.setItem('travelgenie-accounts', JSON.stringify(savedAccounts))

  const account = await loginAccount({ email: 'traveler@example.com', password: 'safe-password-123' })

  assert.ok(account.returnVisitDays >= 30)
  assert.ok(account.loginAt)
  assert.equal(account.notifications.returnReminder, true)
})
