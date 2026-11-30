import { randomBytes, randomUUID, pbkdf2 as pbkdf2Callback, timingSafeEqual, createHash } from 'node:crypto'
import { promisify } from 'node:util'
import express from 'express'
import multer from 'multer'
import { ObjectId } from 'mongodb'

const pbkdf2 = promisify(pbkdf2Callback)
const COOKIE_NAME = 'travelgenie_session'
const SESSION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000
const PASSWORD_ITERATIONS = 210_000
const MAX_JOURNAL_PHOTO_SIZE = 5 * 1024 * 1024
const ALLOWED_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_JOURNAL_PHOTO_SIZE, files: 5 },
})

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map((part) => {
    const separator = part.indexOf('=')
    if (separator < 0) return ['', '']
    const key = part.slice(0, separator).trim()
    try {
      return [key, decodeURIComponent(part.slice(separator + 1).trim())]
    } catch {
      return [key, '']
    }
  }).filter(([key]) => key))
}

function setSessionCookie(res, token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_LIFETIME_MS / 1000}${secure}`
  )
}

function clearSessionCookie(res) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`)
}

function safeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    dateOfBirth: user.dateOfBirth || '',
    notifications: user.notifications || { birthday: true, returnReminder: true },
    travelQuote: user.travelQuote || '',
    birthdayGreetingSeenYear: user.birthdayGreetingSeenYear || null,
    returnVisitDays: user.returnVisitDays || null,
    loginAt: user.lastLoginAt || null,
    returnReminderSeenLoginAt: user.returnReminderSeenLoginAt || null,
  }
}

function sessionTokenHash(token) {
  return createHash('sha256').update(token).digest('hex')
}

function validateProfile(updates) {
  if (!isRecord(updates)) throw new Error('Profile details are invalid.')
  const result = {}

  if (Object.hasOwn(updates, 'name')) {
    if (typeof updates.name !== 'string') throw new Error('Enter a name between 1 and 100 characters.')
    const name = updates.name.trim()
    if (!name || name.length > 100) throw new Error('Enter a name between 1 and 100 characters.')
    result.name = name
  }

  if (Object.hasOwn(updates, 'dateOfBirth')) {
    const value = updates.dateOfBirth
    if (typeof value !== 'string') throw new Error('Choose a valid date of birth.')
    if (value) {
      const [year, month, day] = value.split('-').map(Number)
      const date = new Date(year, month - 1, day)
      const valid = /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      if (!valid || date > new Date(new Date().toDateString())) {
        throw new Error('Choose a valid date of birth that is not in the future.')
      }
    }
    result.dateOfBirth = value
  }

  if (Object.hasOwn(updates, 'notifications')) {
    const { birthday, returnReminder } = updates.notifications || {}
    if (typeof birthday !== 'boolean' || typeof returnReminder !== 'boolean') {
      throw new Error('Notification preferences are invalid.')
    }
    result.notifications = { birthday, returnReminder }
  }

  if (Object.hasOwn(updates, 'travelQuote')) {
    if (typeof updates.travelQuote !== 'string') throw new Error('Keep your travel quote under 280 characters.')
    const travelQuote = updates.travelQuote.trim()
    if (travelQuote.length > 280) throw new Error('Keep your travel quote under 280 characters.')
    result.travelQuote = travelQuote
  }

  if (Object.hasOwn(updates, 'birthdayGreetingSeenYear')) {
    const year = updates.birthdayGreetingSeenYear
    if (!Number.isInteger(year) || year < 2000 || year > 9999) throw new Error('Birthday reminder state is invalid.')
    result.birthdayGreetingSeenYear = year
  }

  if (Object.hasOwn(updates, 'returnReminderSeenLoginAt')) {
    const value = updates.returnReminderSeenLoginAt
    if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
      throw new Error('Welcome-back reminder state is invalid.')
    }
    result.returnReminderSeenLoginAt = value
  }

  return result
}

function dateIsValid(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

function requireRecordBody(req, res, next) {
  if (!isRecord(req.body)) return res.status(400).json({ error: 'Request data is invalid.' })
  return next()
}

export async function createDataApi({ db, photoBucket }) {
  const router = express.Router()
  const users = db.collection('users')
  const sessions = db.collection('sessions')
  const trips = db.collection('trips')
  const journals = db.collection('journalEntries')
  const photos = db.collection('journalPhotos.files')

  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    trips.createIndex({ userId: 1, id: 1 }, { unique: true }),
    journals.createIndex({ userId: 1, tripId: 1, id: 1 }, { unique: true }),
    db.collection('wishlists').createIndex({ userId: 1 }, { unique: true }),
    db.collection('budgets').createIndex({ userId: 1 }, { unique: true }),
    db.collection('checklists').createIndex({ userId: 1 }, { unique: true }),
    db.collection('recentDestinations').createIndex({ userId: 1 }, { unique: true }),
    photos.createIndex({ 'metadata.userId': 1, 'metadata.tripId': 1 }),
  ])

  router.get('/health', asyncRoute(async (req, res) => {
    await db.command({ ping: 1 })
    return res.json({ ok: true, database: 'connected' })
  }))

  const requireAuth = asyncRoute(async (req, res, next) => {
    const token = parseCookies(req.headers.cookie)[COOKIE_NAME]
    if (!token) return res.status(401).json({ error: 'Please log in to continue.' })

    const session = await sessions.findOne({
      tokenHash: sessionTokenHash(token),
      expiresAt: { $gt: new Date() },
    })
    if (!session) {
      clearSessionCookie(res)
      return res.status(401).json({ error: 'Your session has expired. Please log in again.' })
    }

    const user = await users.findOne({ _id: session.userId })
    if (!user) {
      await sessions.deleteOne({ _id: session._id })
      clearSessionCookie(res)
      return res.status(401).json({ error: 'Please log in to continue.' })
    }
    req.user = user
    return next()
  })

  const requireOwnedTrip = asyncRoute(async (req, res, next) => {
    const trip = await trips.findOne({ id: req.params.tripId, userId: req.user._id })
    if (!trip) return res.status(404).json({ error: 'That trip could not be found.' })
    req.trip = trip
    return next()
  })

  router.post('/auth/signup', requireRecordBody, asyncRoute(async (req, res) => {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : ''
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = req.body.password
    if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return res.status(400).json({ error: 'Enter a valid name and email address.' })
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 256) {
      return res.status(400).json({ error: 'Choose a password with at least 8 characters.' })
    }

    const salt = randomBytes(16)
    const passwordHash = await pbkdf2(password, salt, PASSWORD_ITERATIONS, 32, 'sha256')
    const now = new Date().toISOString()
    const user = {
      _id: randomUUID(),
      name,
      email,
      passwordSalt: salt.toString('hex'),
      passwordHash: passwordHash.toString('hex'),
      createdAt: now,
      dateOfBirth: '',
      notifications: { birthday: true, returnReminder: true },
      travelQuote: '',
      birthdayGreetingSeenYear: null,
      lastLoginAt: null,
      returnVisitDays: null,
      returnReminderSeenLoginAt: null,
    }
    try {
      await users.insertOne(user)
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ error: 'An account with this email already exists. Please log in instead.' })
      throw error
    }
    return res.status(201).json({ id: user._id, name: user.name, email: user.email })
  }))

  router.post('/auth/login', requireRecordBody, asyncRoute(async (req, res) => {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = req.body.password
    const user = await users.findOne({ email })
    if (!user || typeof password !== 'string' || password.length > 256) {
      return res.status(401).json({ error: 'Invalid email or password. Please try again.' })
    }

    if (!await passwordMatches(password, user.passwordSalt, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password. Please try again.' })
    }

    const now = new Date()
    const previousLogin = user.lastLoginAt ? new Date(user.lastLoginAt) : null
    const elapsedDays = previousLogin && !Number.isNaN(previousLogin.getTime())
      ? Math.floor((now.getTime() - previousLogin.getTime()) / 86_400_000)
      : 0
    const loginAt = now.toISOString()
    const returnVisitDays = elapsedDays >= 30 ? elapsedDays : null
    await users.updateOne({ _id: user._id }, { $set: { lastLoginAt: loginAt, returnVisitDays } })

    const token = randomBytes(32).toString('base64url')
    await sessions.insertOne({
      tokenHash: sessionTokenHash(token),
      userId: user._id,
      createdAt: now,
      expiresAt: new Date(now.getTime() + SESSION_LIFETIME_MS),
    })
    setSessionCookie(res, token)
    return res.json(safeUser({ ...user, lastLoginAt: loginAt, returnVisitDays }))
  }))

  router.get('/auth/me', requireAuth, (req, res) => res.json(safeUser(req.user)))

  router.post('/auth/logout', asyncRoute(async (req, res) => {
    const token = parseCookies(req.headers.cookie)[COOKIE_NAME]
    if (token) await sessions.deleteOne({ tokenHash: sessionTokenHash(token) })
    clearSessionCookie(res)
    return res.json({ ok: true })
  }))

  router.patch('/auth/profile', requireAuth, requireRecordBody, asyncRoute(async (req, res) => {
    let updates
    try {
      updates = validateProfile(req.body)
    } catch (error) {
      return res.status(400).json({ error: error.message })
    }
    if (!Object.keys(updates).length) return res.status(400).json({ error: 'No profile changes were provided.' })
    await users.updateOne({ _id: req.user._id }, { $set: updates })
    return res.json(safeUser({ ...req.user, ...updates }))
  }))

  router.get('/trips', requireAuth, asyncRoute(async (req, res) => {
    const result = await trips.find({ userId: req.user._id }).sort({ createdAt: -1 }).toArray()
    return res.json(result.map(({ userId, _id, ...trip }) => trip))
  }))

  router.post('/trips', requireAuth, requireRecordBody, asyncRoute(async (req, res) => {
    const { bookingId, tripName, destination, startDate, endDate, travelers, duration, totalAmount } = req.body
    if (
      req.body.type !== 'booking' ||
      typeof bookingId !== 'string' || !bookingId ||
      typeof tripName !== 'string' || !tripName ||
      typeof destination !== 'string' || !destination ||
      !dateIsValid(startDate) || !dateIsValid(endDate) ||
      startDate > endDate ||
      !Number.isInteger(travelers) || travelers < 1 || travelers > 6 ||
      typeof duration !== 'string' ||
      !Number.isFinite(totalAmount) || totalAmount < 0
    ) {
      return res.status(400).json({ error: 'Booking details are invalid.' })
    }
    const trip = {
      id: randomUUID(),
      userId: req.user._id,
      type: 'booking',
      bookingId,
      tripName,
      destination,
      startDate,
      endDate,
      travelers,
      duration,
      totalAmount,
      createdAt: new Date().toISOString(),
    }
    await trips.insertOne(trip)
    const { userId, _id, ...publicTrip } = trip
    return res.status(201).json(publicTrip)
  }))

  router.delete('/trips/:tripId', requireAuth, asyncRoute(async (req, res) => {
    const trip = await trips.findOneAndDelete({ id: req.params.tripId, userId: req.user._id })
    if (!trip) return res.status(404).json({ error: 'That trip could not be found.' })
    const entries = await journals.find({ userId: req.user._id, tripId: req.params.tripId }).project({ id: 1 }).toArray()
    await journals.deleteMany({ userId: req.user._id, tripId: req.params.tripId })
    await deletePhotos({ userId: req.user._id, tripId: req.params.tripId })
    await db.collection('budgets').updateOne({ userId: req.user._id }, { $unset: { [`budgets.${req.params.tripId}`]: '' } })
    return res.json({ ok: true, removedJournalEntries: entries.length })
  }))

  router.get('/wishlist', requireAuth, asyncRoute(async (req, res) => {
    const saved = await db.collection('wishlists').findOne({ userId: req.user._id })
    return res.json({ items: saved?.items || [] })
  }))

  router.put('/wishlist', requireAuth, requireRecordBody, asyncRoute(async (req, res) => {
    if (!Array.isArray(req.body.items) || req.body.items.length > 500 || req.body.items.some((item) => !isRecord(item))) {
      return res.status(400).json({ error: 'Wishlist data is invalid.' })
    }
    await db.collection('wishlists').updateOne(
      { userId: req.user._id },
      { $set: { items: req.body.items, updatedAt: new Date().toISOString() } },
      { upsert: true }
    )
    return res.json({ items: req.body.items })
  }))

  router.get('/budgets', requireAuth, asyncRoute(async (req, res) => {
    const saved = await db.collection('budgets').findOne({ userId: req.user._id })
    return res.json({ budgets: saved?.budgets || {} })
  }))

  router.put('/budgets', requireAuth, requireRecordBody, asyncRoute(async (req, res) => {
    if (!isRecord(req.body.budgets)) return res.status(400).json({ error: 'Budget data is invalid.' })
    await db.collection('budgets').updateOne(
      { userId: req.user._id },
      { $set: { budgets: req.body.budgets, updatedAt: new Date().toISOString() } },
      { upsert: true }
    )
    return res.json({ budgets: req.body.budgets })
  }))

  router.get('/checklist', requireAuth, asyncRoute(async (req, res) => {
    const saved = await db.collection('checklists').findOne({ userId: req.user._id })
    return res.json({ items: saved?.items || [] })
  }))

  router.put('/checklist', requireAuth, requireRecordBody, asyncRoute(async (req, res) => {
    const { items } = req.body
    if (
      !Array.isArray(items) || items.length > 250 ||
      items.some((item) => !isRecord(item) || !['string', 'number'].includes(typeof item.id) ||
        typeof item.text !== 'string' || item.text.trim().length > 200 ||
        typeof item.done !== 'boolean')
    ) {
      return res.status(400).json({ error: 'Checklist data is invalid.' })
    }
    await db.collection('checklists').updateOne(
      { userId: req.user._id },
      { $set: { items, updatedAt: new Date().toISOString() } },
      { upsert: true }
    )
    return res.json({ items })
  }))

  router.get('/recent-destinations', requireAuth, asyncRoute(async (req, res) => {
    const saved = await db.collection('recentDestinations').findOne({ userId: req.user._id })
    return res.json({ items: saved?.items || [] })
  }))

  router.post('/recent-destinations', requireAuth, requireRecordBody, asyncRoute(async (req, res) => {
    const { slug, name } = req.body
    if (typeof slug !== 'string' || !slug || slug.length > 120 || typeof name !== 'string' || !name || name.length > 160) {
      return res.status(400).json({ error: 'Destination details are invalid.' })
    }
    const collection = db.collection('recentDestinations')
    const saved = await collection.findOne({ userId: req.user._id })
    const items = [
      { slug, name, viewedAt: new Date().toISOString() },
      ...(saved?.items || []).filter((item) => item.slug !== slug),
    ].slice(0, 3)
    await collection.updateOne(
      { userId: req.user._id },
      { $set: { items, updatedAt: new Date().toISOString() } },
      { upsert: true }
    )
    return res.json({ items })
  }))

  router.get('/trips/:tripId/journal', requireAuth, requireOwnedTrip, asyncRoute(async (req, res) => {
    const entries = await journals.find({ userId: req.user._id, tripId: req.params.tripId })
      .sort({ date: -1, updatedAt: -1 })
      .toArray()
    return res.json(entries.map((entry) => publicJournalEntry(entry)))
  }))

  router.put('/trips/:tripId/journal/:entryId', requireAuth, requireOwnedTrip, requireRecordBody, asyncRoute(async (req, res) => {
    const { date, note, places, photos: entryPhotos } = req.body
    if (
      req.body.id !== req.params.entryId ||
      !dateIsValid(date) ||
      typeof note !== 'string' || note.length > 4000 ||
      typeof places !== 'string' || places.length > 1000 ||
      !Array.isArray(entryPhotos) || entryPhotos.length > 5 ||
      entryPhotos.some((photo) => !isRecord(photo) || typeof photo.fileId !== 'string' ||
        typeof photo.name !== 'string' || typeof photo.type !== 'string')
    ) {
      return res.status(400).json({ error: 'Journal entry details are invalid.' })
    }

    const fileIds = entryPhotos.map((photo) => {
      if (!ObjectId.isValid(photo.fileId)) return null
      return new ObjectId(photo.fileId)
    })
    if (fileIds.some((id) => !id)) return res.status(400).json({ error: 'A journal photo reference is invalid.' })
    if (fileIds.length) {
      const ownedPhotoCount = await photos.countDocuments({
        _id: { $in: fileIds },
        'metadata.userId': req.user._id,
        'metadata.tripId': req.params.tripId,
        'metadata.entryId': req.params.entryId,
      })
      if (ownedPhotoCount !== fileIds.length) return res.status(400).json({ error: 'A journal photo is not available for this entry.' })
    }

    const key = { userId: req.user._id, tripId: req.params.tripId, id: req.params.entryId }
    const existing = await journals.findOne(key)
    const now = new Date().toISOString()
    const entry = {
      ...key,
      date,
      note,
      places,
      photos: entryPhotos,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    }
    await journals.updateOne(key, { $set: entry }, { upsert: true })
    const retainedIds = new Set(entryPhotos.map((photo) => photo.fileId))
    for (const oldPhoto of existing?.photos || []) {
      if (!retainedIds.has(oldPhoto.fileId) && ObjectId.isValid(oldPhoto.fileId)) {
        await deleteOwnedPhoto(new ObjectId(oldPhoto.fileId), req.user._id)
      }
    }
    return res.json(publicJournalEntry(entry))
  }))

  router.delete('/trips/:tripId/journal/:entryId', requireAuth, requireOwnedTrip, asyncRoute(async (req, res) => {
    const key = { userId: req.user._id, tripId: req.params.tripId, id: req.params.entryId }
    const entry = await journals.findOneAndDelete(key)
    if (!entry) return res.status(404).json({ error: 'That journal entry could not be found.' })
    await deletePhotos({ userId: req.user._id, tripId: req.params.tripId, entryId: req.params.entryId })
    return res.json({ ok: true })
  }))

  router.post('/journal-photos', requireAuth, upload.array('photos', 5), asyncRoute(async (req, res) => {
    const tripId = req.body.tripId
    const entryId = req.body.entryId
    const trip = typeof tripId === 'string'
      ? await trips.findOne({ id: tripId, userId: req.user._id })
      : null
    if (!trip || typeof entryId !== 'string' || !entryId || entryId.length > 100) {
      return res.status(400).json({ error: 'Trip or journal entry details are invalid.' })
    }
    const files = req.files || []
    if (files.some((file) => !ALLOWED_PHOTO_TYPES.has(file.mimetype))) {
      return res.status(400).json({ error: 'Use JPEG, PNG, GIF, or WebP photos.' })
    }

    const uploaded = []
    try {
      for (const file of files) {
        const id = await new Promise((resolve, reject) => {
          const stream = photoBucket.openUploadStream(file.originalname.slice(0, 180), {
            contentType: file.mimetype,
            metadata: {
              userId: req.user._id,
              tripId,
              entryId,
              contentType: file.mimetype,
            },
          })
          stream.once('error', reject)
          stream.once('finish', () => resolve(stream.id))
          stream.end(file.buffer)
        })
        uploaded.push({ fileId: id.toString(), name: file.originalname.slice(0, 180), type: file.mimetype })
      }
    } catch (error) {
      for (const photo of uploaded) await deleteOwnedPhoto(new ObjectId(photo.fileId), req.user._id)
      throw error
    }
    return res.status(201).json({ photos: uploaded })
  }))

  router.delete('/journal-photos/:photoId', requireAuth, asyncRoute(async (req, res) => {
    if (!ObjectId.isValid(req.params.photoId)) return res.status(404).json({ error: 'Photo not found.' })
    const deleted = await deleteOwnedPhoto(new ObjectId(req.params.photoId), req.user._id)
    if (!deleted) return res.status(404).json({ error: 'Photo not found.' })
    return res.json({ ok: true })
  }))

  router.get('/journal-photos/:photoId', requireAuth, asyncRoute(async (req, res, next) => {
    if (!ObjectId.isValid(req.params.photoId)) return res.status(404).json({ error: 'Photo not found.' })
    const id = new ObjectId(req.params.photoId)
    const file = await photos.findOne({ _id: id, 'metadata.userId': req.user._id })
    if (!file) return res.status(404).json({ error: 'Photo not found.' })
    res.set({
      'Content-Type': file.metadata?.contentType || file.contentType || 'application/octet-stream',
      'Content-Disposition': 'inline',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, max-age=3600',
    })
    const stream = photoBucket.openDownloadStream(id)
    stream.once('error', next)
    return stream.pipe(res)
  }))

  async function deleteOwnedPhoto(id, userId) {
    const file = await photos.findOne({ _id: id, 'metadata.userId': userId })
    if (file) {
      await photoBucket.delete(id)
      return true
    }
    return false
  }

  async function deletePhotos(metadata) {
    const ownedFiles = await photos.find({ 'metadata.userId': metadata.userId, ...Object.fromEntries(
      Object.entries(metadata).filter(([key]) => key !== 'userId').map(([key, value]) => [`metadata.${key}`, value])
    ) }).project({ _id: 1 }).toArray()
    for (const file of ownedFiles) await photoBucket.delete(file._id)
  }

  function publicJournalEntry(entry) {
    return {
      id: entry.id,
      tripId: entry.tripId,
      date: entry.date,
      note: entry.note,
      places: entry.places,
      photos: entry.photos || [],
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    }
  }

  return router
}

export function passwordMatches(password, saltHex, hashHex) {
  return pbkdf2(password, Buffer.from(saltHex, 'hex'), PASSWORD_ITERATIONS, 32, 'sha256')
    .then((actual) => {
      const expected = Buffer.from(hashHex, 'hex')
      return expected.length === actual.length && timingSafeEqual(expected, actual)
    })
}
