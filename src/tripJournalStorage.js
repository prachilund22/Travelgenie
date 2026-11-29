const DATABASE_NAME = 'travelgenie-trip-journals'
const DATABASE_VERSION = 2
const STORE_NAME = 'entries'

let databasePromise
let currentDatabase

function clearDatabaseConnection(database) {
  if (currentDatabase !== database) return
  currentDatabase = null
  databasePromise = null
}

function openDatabase() {
  if (!('indexedDB' in window)) {
    return Promise.reject(new Error('This browser does not support local trip journals.'))
  }

  if (!databasePromise) {
    let openingPromise
    openingPromise = new Promise((resolve, reject) => {
      const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)

      request.onupgradeneeded = () => {
        const database = request.result
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' })
          store.createIndex('tripId', 'tripId', { unique: false })
          store.createIndex('date', 'date', { unique: false })
        }
      }

      request.onsuccess = () => {
        const database = request.result
        currentDatabase = database
        database.onversionchange = () => {
          clearDatabaseConnection(database)
          database.close()
        }
        database.onclose = () => clearDatabaseConnection(database)
        resolve(database)
      }

      request.onerror = () => reject(request.error || new Error('Could not open the trip journal.'))
      request.onblocked = () => reject(new Error('The trip journal is busy in another tab. Close other Travelgenie tabs and try again.'))
    }).catch((error) => {
      if (databasePromise === openingPromise) databasePromise = null
      throw error
    })
    databasePromise = openingPromise
  }

  return databasePromise
}

function runTransaction(mode, operation, retryClosedConnection = true) {
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    let transaction
    try {
      transaction = database.transaction(STORE_NAME, mode)
    } catch (error) {
      if (retryClosedConnection && error?.name === 'InvalidStateError') {
        clearDatabaseConnection(database)
        database.close()
        resolve(runTransaction(mode, operation, false))
      } else {
        reject(error)
      }
      return
    }

    let result

    transaction.oncomplete = () => resolve(result)
    transaction.onerror = () => reject(transaction.error || new Error('Could not update the trip journal.'))
    transaction.onabort = () => reject(transaction.error || new Error('The trip journal update was cancelled.'))

    try {
      result = operation(transaction.objectStore(STORE_NAME))
    } catch (error) {
      transaction.abort()
      reject(error)
    }
  }))
}

async function requestPersistentStorage() {
  if (!navigator.storage?.persist) return false

  try {
    return await navigator.storage.persist()
  } catch (error) {
    console.warn('Could not request persistent storage for trip journals:', error)
    return false
  }
}

export function getTripJournalEntries(tripId) {
  return runTransaction('readonly', (store) => {
    const request = store.getAll()
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result
        .filter((entry) => entry.tripId != null && String(entry.tripId) === String(tripId))
        .sort((first, second) =>
          (second.date || '').localeCompare(first.date || '') ||
          (second.updatedAt || '').localeCompare(first.updatedAt || '')
        ))
      request.onerror = () => reject(request.error || new Error('Could not load journal entries.'))
    })
  })
}

export async function saveTripJournalEntry(entry) {
  await requestPersistentStorage()
  await runTransaction('readwrite', (store) => store.put(entry))
}

export function deleteTripJournalEntry(entryId) {
  return runTransaction('readwrite', (store) => store.delete(entryId))
}
