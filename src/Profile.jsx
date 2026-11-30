import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AccountProfileControl from './AccountProfileControl'
import { logoutAccount, updateCurrentAccountProfile, useCurrentAccount } from './authStorage'
import { useTrips } from './tripsStorage'
import { useWishlist } from './wishlistStorage.jsx'
import { getTripJournalEntries } from './tripJournalStorage'
import { allDestinations } from './Destinations'
import { getRecentlyViewedDestinations, subscribeToRecentDestinations } from './profileData'

const inputClassName = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-50'

function PreferenceToggle({ checked, onChange, title, description, disabled = false }) {
  return (
    <label className={`flex items-start justify-between gap-4 rounded-2xl border border-slate-200 p-4 ${disabled ? 'cursor-not-allowed bg-slate-50' : 'cursor-pointer bg-white'}`}>
      <span>
        <span className="block text-sm font-semibold text-slate-900">{title}</span>
        <span className="mt-1 block text-sm leading-5 text-slate-600">{description}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="mt-1 h-5 w-5 shrink-0 rounded border-slate-300 text-sky-600 focus:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-60"
      />
    </label>
  )
}

export default function Profile() {
  const account = useCurrentAccount()
  const navigate = useNavigate()
  const { trips, error: tripsError } = useTrips()
  const { wishlist } = useWishlist()
  const [name, setName] = useState(account?.name || '')
  const [dateOfBirth, setDateOfBirth] = useState(account?.dateOfBirth || '')
  const [notifications, setNotifications] = useState(account?.notifications || { birthday: true, returnReminder: true })
  const [travelQuote, setTravelQuote] = useState(account?.travelQuote || '')
  const [recentDestinations, setRecentDestinations] = useState([])
  const [journalEntryCount, setJournalEntryCount] = useState(0)
  const [journalError, setJournalError] = useState('')
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const destinationsBySlug = useMemo(
    () => new Map(allDestinations.map((destination) => [destination.slug, destination])),
    []
  )

  useEffect(() => {
    if (!account) return
    setName(account.name)
    setDateOfBirth(account.dateOfBirth || '')
    setNotifications(account.notifications || { birthday: true, returnReminder: true })
    setTravelQuote(account.travelQuote || '')
  }, [account])

  useEffect(() => {
    if (!saveMessage) return undefined
    const timeoutId = window.setTimeout(() => setSaveMessage(''), 5000)
    return () => window.clearTimeout(timeoutId)
  }, [saveMessage])

  useEffect(() => {
    if (!account) return undefined
    let active = true
    const syncRecentDestinations = () => {
      getRecentlyViewedDestinations(account.id)
        .then((items) => {
          if (!active) return
          setRecentDestinations(items)
          setSaveError('')
        })
        .catch((error) => {
          if (active) setSaveError(error.message)
        })
    }
    syncRecentDestinations()
    const unsubscribe = subscribeToRecentDestinations((items) => {
      if (Array.isArray(items)) setRecentDestinations(items)
      else syncRecentDestinations()
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [account?.id])

  useEffect(() => {
    let isCurrent = true
    Promise.all(trips.map((trip) => getTripJournalEntries(trip.id)))
      .then((entriesByTrip) => {
        if (!isCurrent) return
        setJournalEntryCount(entriesByTrip.reduce((total, entries) => total + entries.length, 0))
        setJournalError('')
      })
      .catch((error) => {
        if (!isCurrent) return
        setJournalError(`Could not load your travel journal summary. ${error.message}`)
      })
    return () => {
      isCurrent = false
    }
  }, [trips])

  const handleSaveProfile = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    setSaveMessage('')
    setSaveError('')
    try {
      await updateCurrentAccountProfile({ name, dateOfBirth, notifications, travelQuote })
      setSaveMessage('Your profile has been updated.')
      setIsEditing(false)
    } catch (error) {
      setSaveError(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  const cancelProfileEdit = () => {
    setName(account.name)
    setDateOfBirth(account.dateOfBirth || '')
    setNotifications(account.notifications || { birthday: true, returnReminder: true })
    setTravelQuote(account.travelQuote || '')
    setSaveError('')
    setSaveMessage('')
    setIsEditing(false)
  }

  const handleLogout = async () => {
    setSaveError('')
    try {
      await logoutAccount()
      navigate('/', { replace: true })
    } catch (error) {
      setSaveError(error.message)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-6 sm:px-8">
        <Link to="/" className="text-sm font-semibold text-sky-700 transition hover:text-sky-800">← Back to Home</Link>
        <AccountProfileControl />
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10 sm:px-8">
        <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft">
          <div className="bg-gradient-to-r from-sky-700 to-indigo-700 px-8 py-10 text-white sm:px-10">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-100">Your account</p>
            <h1 className="mt-3 text-3xl font-bold">Profile</h1>
            <p className="mt-2 text-sm text-sky-100">Your Travelgenie account details</p>
          </div>

          {account ? (
            <div className="p-8 sm:p-10">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sky-100 text-2xl font-bold text-sky-800" aria-hidden="true">
                  {account.name.trim().charAt(0).toUpperCase() || account.email.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-semibold text-slate-950">{account.name}</h2>
                </div>
              </div>

              <form className="mt-8 space-y-8" onSubmit={handleSaveProfile}>
                <section>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">Personal details</h2>
                    <p className="mt-1 text-sm text-slate-600">Keep your profile information up to date.</p>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-medium text-slate-700">
                      Full name
                      <input
                        type="text"
                        required
                        maxLength={100}
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        disabled={!isEditing}
                        className={`${inputClassName} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-600`}
                      />
                    </label>
                    <label className="text-sm font-medium text-slate-700">
                      Email address
                      <input
                        type="email"
                        disabled
                        readOnly
                        value={account.email}
                        className={`${inputClassName} cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-600`}
                      />
                    </label>
                    <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                      Date of birth <span className="font-normal text-slate-500">(optional, kept private)</span>
                      <input
                        type="date"
                        value={dateOfBirth}
                        onChange={(event) => setDateOfBirth(event.target.value)}
                        disabled={!isEditing}
                        className={`${inputClassName} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-600`}
                      />
                    </label>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-950">Gentle reminders</h2>
                  <p className="mt-1 text-sm text-slate-600">These appear on the website when you visit—never by email or phone.</p>
                  <div className="mt-4 grid gap-3">
                    <PreferenceToggle
                      checked={notifications.birthday}
                      onChange={(event) => setNotifications((current) => ({ ...current, birthday: event.target.checked }))}
                      disabled={!isEditing}
                      title="Birthday greeting"
                      description="Show a small birthday wish on your birthday. Add your date of birth above to enable it."
                    />
                    <PreferenceToggle
                      checked={notifications.returnReminder}
                      onChange={(event) => setNotifications((current) => ({ ...current, returnReminder: event.target.checked }))}
                      disabled={!isEditing}
                      title="Welcome-back reminder"
                      description="After 30 days away, show a friendly invitation to plan another trip."
                    />
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-950">Your travel activity</h2>
                  {tripsError && <p role="alert" className="mt-3 text-sm text-red-700">{tripsError}</p>}
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {[
                      { label: 'Bookings', value: trips.length },
                      { label: 'Wishlist', value: wishlist.length },
                      { label: 'Travel journal entries', value: journalEntryCount },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-2xl bg-sky-50 p-4 text-center">
                        <p className="text-2xl font-bold text-sky-800">{stat.value}</p>
                        <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                  {journalError && <p role="alert" className="mt-3 text-sm text-red-700">{journalError}</p>}
                </section>

                <section>
                  <h2 className="text-lg font-semibold text-slate-950">Recently viewed destinations</h2>
                  {recentDestinations.length ? (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {recentDestinations.map((recent) => {
                        const destination = destinationsBySlug.get(recent.slug)
                        if (!destination) return null
                        return (
                          <Link
                            key={recent.slug}
                            to={`/destinations/${recent.slug}`}
                            className="group flex items-center gap-3 rounded-2xl border border-slate-200 p-3 transition hover:border-sky-300 hover:bg-sky-50"
                          >
                            <img src={destination.image} alt="" className="h-14 w-16 rounded-xl object-cover" />
                            <span className="font-semibold text-slate-800 group-hover:text-sky-800">{destination.name}</span>
                          </Link>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">Explore a destination and it will appear here for you.</p>
                  )}
                </section>

                <section>
                  {isEditing ? (
                    <label htmlFor="travel-quote" className="text-lg font-semibold text-slate-950">Your personal travel quote</label>
                  ) : (
                    <h2 className="text-lg font-semibold text-slate-950">Your personal travel quote</h2>
                  )}
                  <p className="mt-1 text-sm text-slate-600">Save a favorite travel thought or a phrase that inspires you.</p>
                  {isEditing ? (
                    <>
                      <textarea
                        id="travel-quote"
                        rows={3}
                        maxLength={280}
                        value={travelQuote}
                        onChange={(event) => setTravelQuote(event.target.value)}
                        placeholder="For example: Collect moments, not things."
                        className={inputClassName}
                      />
                      <p className="mt-1 text-right text-xs text-slate-500">{travelQuote.length}/280</p>
                    </>
                  ) : (
                    <blockquote className="mt-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-sky-50 px-5 py-4 text-center text-base italic text-slate-700">
                      {travelQuote.trim() ? `“${travelQuote.trim()}”` : 'No personal travel quote saved yet.'}
                    </blockquote>
                  )}
                  {isEditing && travelQuote.trim() && (
                    <blockquote className="mt-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-sky-50 px-5 py-4 text-center text-base italic text-slate-700">
                      “{travelQuote.trim()}”
                    </blockquote>
                  )}
                </section>

                {saveError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{saveError}</p>}
                {saveMessage && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{saveMessage}</p>}

                <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-6">
                  {isEditing ? (
                    <>
                      <button type="submit" disabled={isSaving} className="rounded-full bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-800 disabled:cursor-wait disabled:opacity-60">
                        {isSaving ? 'Saving…' : 'Save profile'}
                      </button>
                      <button type="button" onClick={cancelProfileEdit} disabled={isSaving} className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60">
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSaveError('')
                        setSaveMessage('')
                        setIsEditing(true)
                      }}
                      className="rounded-full bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-800"
                    >
                      Edit Profile
                    </button>
                  )}
                  <button type="button" onClick={handleLogout} disabled={isSaving} className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-100 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-60">
                    Log out
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="p-8 text-center sm:p-10">
              <p className="text-slate-600">You are not logged in.</p>
              <Link to="/login" className="mt-5 inline-flex rounded-full bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-800">
                Log in
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
