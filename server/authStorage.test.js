import assert from 'node:assert/strict'
import { pbkdf2Sync, randomBytes } from 'node:crypto'
import { afterEach, beforeEach, test } from 'node:test'
import { passwordMatches } from './dataApi.js'
import {
  createAccount,
  getCurrentAccount,
  loginAccount,
  logoutAccount,
  updateCurrentAccountProfile,
} from '../src/authStorage.js'

const originalFetch = globalThis.fetch
const originalWindow = globalThis.window
let requests
let responseBody
let responseStatus

beforeEach(() => {
  requests = []
  responseBody = { id: 'user-1', name: 'Travel User', email: 'traveler@example.com' }
  responseStatus = 200
  globalThis.window = { dispatchEvent() {} }
  globalThis.fetch = async (path, options) => {
    requests.push({ path, options })
    return {
      ok: responseStatus >= 200 && responseStatus < 300,
      status: responseStatus,
      headers: { get: () => 'application/json' },
      json: async () => responseBody,
    }
  }
})

afterEach(() => {
  globalThis.fetch = originalFetch
  globalThis.window = originalWindow
})

test('signup submits normalized account details to the backend', async () => {
  const account = await createAccount({
    name: ' Travel User ',
    email: 'TRAVELER@example.com ',
    password: 'safe-password-123',
  })

  assert.equal(account.id, 'user-1')
  assert.equal(requests[0].path, '/api/auth/signup')
  assert.equal(requests[0].options.method, 'POST')
  assert.deepEqual(JSON.parse(requests[0].options.body), {
    name: 'Travel User',
    email: 'traveler@example.com',
    password: 'safe-password-123',
  })
})

test('signup validates the password before sending it', async () => {
  await assert.rejects(
    createAccount({ name: 'Travel User', email: 'traveler@example.com', password: 'short' }),
    /at least 8 characters/
  )
  assert.equal(requests.length, 0)
})

test('login and logout update the in-memory session through the backend', async () => {
  const account = await loginAccount({ email: 'TRAVELER@example.com', password: 'safe-password-123' })
  assert.equal(account.id, 'user-1')
  assert.equal(getCurrentAccount().email, 'traveler@example.com')
  assert.equal(requests[0].path, '/api/auth/login')

  await logoutAccount()
  assert.equal(getCurrentAccount(), null)
  assert.equal(requests[1].path, '/api/auth/logout')
})

test('profile updates are sent to the backend and refresh the current account', async () => {
  await loginAccount({ email: 'traveler@example.com', password: 'safe-password-123' })
  responseBody = {
    ...responseBody,
    name: 'Updated Traveler',
    travelQuote: 'The world is waiting.',
  }

  const updated = await updateCurrentAccountProfile({
    name: 'Updated Traveler',
    travelQuote: 'The world is waiting.',
  })

  assert.equal(requests[1].path, '/api/auth/profile')
  assert.equal(requests[1].options.method, 'PATCH')
  assert.equal(updated.name, 'Updated Traveler')
  assert.equal(getCurrentAccount().travelQuote, 'The world is waiting.')
})

test('login reports invalid credentials with the user-facing message', async () => {
  responseStatus = 401
  responseBody = { error: 'Invalid email or password.' }
  await assert.rejects(
    loginAccount({ email: 'missing@example.com', password: 'safe-password-123' }),
    /Invalid email or password/
  )
})

test('backend password verification matches only the correct password', async () => {
  const salt = randomBytes(16)
  const hash = pbkdf2Sync('safe-password-123', salt, 210_000, 32, 'sha256')

  assert.equal(await passwordMatches('safe-password-123', salt.toString('hex'), hash.toString('hex')), true)
  assert.equal(await passwordMatches('incorrect-password', salt.toString('hex'), hash.toString('hex')), false)
})
