import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTrips } from './tripsStorage';
import AccountProfileControl from './AccountProfileControl';
import {
  deleteTripJournalEntry,
  getTripJournalEntries,
  saveTripJournalEntry,
} from './tripJournalStorage';

const MAX_PHOTOS_PER_ENTRY = 5;
const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

function getLocalDateValue() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function formatJournalDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function JournalPhoto({ photo, alt }) {
  const [src, setSrc] = React.useState('');

  React.useEffect(() => {
    if (photo.fileId) {
      setSrc(`/api/journal-photos/${encodeURIComponent(photo.fileId)}`);
      return undefined;
    }
    if (!photo.blob) return undefined;
    const objectUrl = URL.createObjectURL(photo.blob);
    setSrc(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photo.blob, photo.fileId]);

  if (!src) return <div className="aspect-square animate-pulse rounded-2xl bg-slate-100" />;
  return <img src={src} alt={alt} className="aspect-square w-full rounded-2xl object-cover" />;
}

function TripJournal({ trip }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [entries, setEntries] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState('');
  const [notice, setNotice] = React.useState('');
  const [editingId, setEditingId] = React.useState(null);
  const [date, setDate] = React.useState(getLocalDateValue);
  const [note, setNote] = React.useState('');
  const [places, setPlaces] = React.useState('');
  const [photos, setPhotos] = React.useState([]);
  const [keptPhotos, setKeptPhotos] = React.useState([]);

  React.useEffect(() => {
    if (!notice) return undefined;
    const timeoutId = window.setTimeout(() => setNotice(''), 2500);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  React.useEffect(() => {
    if (!isOpen) return undefined;
    let isCurrent = true;
    setIsLoading(true);
    setError('');

    getTripJournalEntries(trip.id)
      .then((storedEntries) => {
        if (isCurrent) setEntries(storedEntries);
      })
      .catch((loadError) => {
        if (isCurrent) setError(`Could not load this trip journal. ${loadError.message}`);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [isOpen, trip.id]);

  const resetForm = () => {
    setEditingId(null);
    setDate(getLocalDateValue());
    setNote('');
    setPlaces('');
    setPhotos([]);
    setKeptPhotos([]);
  };

  const handlePhotoSelection = (event) => {
    const selectedPhotos = Array.from(event.target.files || []);
    event.target.value = '';
    setError('');

    if (selectedPhotos.some((photo) => !photo.type.startsWith('image/'))) {
      setError('Choose image files only.');
      return;
    }
    if (selectedPhotos.some((photo) => photo.size > MAX_PHOTO_SIZE)) {
      setError('Each photo must be 5 MB or smaller.');
      return;
    }
    if (selectedPhotos.length + photos.length + keptPhotos.length > MAX_PHOTOS_PER_ENTRY) {
      setError(`You can add up to ${MAX_PHOTOS_PER_ENTRY} photos to one journal entry.`);
      return;
    }

    setPhotos((current) => [...current, ...selectedPhotos]);
  };

  const startEditing = (entry) => {
    setEditingId(entry.id);
    setDate(entry.date);
    setNote(entry.note || '');
    setPlaces(entry.places || '');
    setKeptPhotos(entry.photos || []);
    setPhotos([]);
    setError('');
    setNotice('');
    document.getElementById(`journal-note-${trip.id}`)?.focus();
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const cleanNote = note.trim();
    const cleanPlaces = places.trim();
    if (!cleanNote && !cleanPlaces && !photos.length && !keptPhotos.length) {
      setError('Add a note, a place, or a photo before saving your journal entry.');
      return;
    }

    setIsSaving(true);
    setError('');
    setNotice('');
    const existingEntry = entries.find((entry) => entry.id === editingId);
    const entry = {
      id: editingId || (window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`),
      tripId: trip.id,
      date,
      note: cleanNote,
      places: cleanPlaces,
      photos: [
        ...keptPhotos,
        ...photos.map((photo) => ({ name: photo.name, type: photo.type, blob: photo })),
      ],
      createdAt: existingEntry?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await saveTripJournalEntry(entry);
      const savedEntries = await getTripJournalEntries(trip.id);
      if (!savedEntries.some((savedEntry) => savedEntry.id === entry.id)) {
        throw new Error('The saved memory could not be found when checking the journal.');
      }
      setEntries(savedEntries);
      resetForm();
      setNotice('Journal entry saved.');
    } catch (saveError) {
      setError(`Could not save this journal entry. ${saveError.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (entry) => {
    if (!window.confirm(`Delete the journal entry for ${formatJournalDate(entry.date)}? This cannot be undone.`)) return;

    setError('');
    setNotice('');
    try {
      await deleteTripJournalEntry(entry.id, trip.id);
      setEntries((current) => current.filter((item) => item.id !== entry.id));
      if (editingId === entry.id) resetForm();
      setNotice('Journal entry deleted.');
    } catch (deleteError) {
      setError(`Could not delete this journal entry. ${deleteError.message}`);
    }
  };

  return (
    <section className="mt-6 overflow-hidden rounded-[24px] border border-sky-100 bg-gradient-to-br from-sky-50 via-white to-indigo-50">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm" aria-hidden="true">📔</div>
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Your trip journal</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Save the little moments, favorite places, and photos from {trip.destination || trip.tripName}.
            </p>
            {entries.length > 0 && (
              <p className="mt-2 text-xs font-medium text-slate-500">
                {entries.length} {entries.length === 1 ? 'day' : 'days'} saved
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          aria-expanded={isOpen}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-sky-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-800 focus:outline-none focus:ring-4 focus:ring-sky-200"
        >
          {isOpen ? 'Close journal' : entries.length ? 'Open journal' : 'Start your journal'}
          <span aria-hidden="true">{isOpen ? '↑' : '→'}</span>
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-sky-100 p-5 sm:p-6">
          {error && <p role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <form onSubmit={handleSave} className="space-y-4 rounded-[22px] border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">{editingId ? 'Edit a memory' : 'Add a memory'}</p>
                <h4 className="mt-2 text-xl font-semibold text-slate-950">{editingId ? 'Update your day' : 'How was your day?'}</h4>
              </div>

              <label className="block text-sm font-medium text-slate-700" htmlFor={`journal-date-${trip.id}`}>
                Trip day
                <input
                  id={`journal-date-${trip.id}`}
                  type="date"
                  required
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                />
              </label>

              <label className="block text-sm font-medium text-slate-700" htmlFor={`journal-note-${trip.id}`}>
                Your story
                <textarea
                  id={`journal-note-${trip.id}`}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={4000}
                  rows={5}
                  placeholder="The best moment, something delicious, a funny memory..."
                  className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                />
                <span className="mt-1 block text-right text-xs text-slate-400">{note.length}/4000</span>
              </label>

              <label className="block text-sm font-medium text-slate-700" htmlFor={`journal-places-${trip.id}`}>
                Favorite places
                <textarea
                  id={`journal-places-${trip.id}`}
                  value={places}
                  onChange={(event) => setPlaces(event.target.value)}
                  maxLength={1000}
                  rows={2}
                  placeholder="Add places you visited (one per line)"
                  className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                />
              </label>

              <div>
                <label htmlFor={`journal-photos-${trip.id}`} className="block text-sm font-medium text-slate-700">
                  Photos <span className="font-normal text-slate-500">(up to {MAX_PHOTOS_PER_ENTRY}, 5 MB each)</span>
                </label>
                <input
                  id={`journal-photos-${trip.id}`}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoSelection}
                  className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-sky-50 file:px-4 file:py-2 file:font-semibold file:text-sky-800 hover:file:bg-sky-100"
                />
                {(keptPhotos.length > 0 || photos.length > 0) && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {keptPhotos.map((photo, index) => (
                      <span key={`${photo.name}-${index}`} className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700">
                        {photo.name}
                        <button
                          type="button"
                          aria-label={`Remove ${photo.name}`}
                          onClick={() => setKeptPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index))}
                          className="font-bold text-slate-500 hover:text-red-600"
                        >×</button>
                      </span>
                    ))}
                    {photos.map((photo, index) => (
                      <span key={`${photo.name}-${index}`} className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-xs text-sky-800">
                        {photo.name}
                        <button
                          type="button"
                          aria-label={`Remove ${photo.name}`}
                          onClick={() => setPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index))}
                          className="font-bold text-sky-700 hover:text-red-600"
                        >×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-full bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-800 disabled:cursor-wait disabled:opacity-60"
                >
                  {isSaving ? 'Saving…' : editingId ? 'Save changes' : 'Save memory'}
                </button>
                {editingId && (
                  <button type="button" onClick={resetForm} className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div>
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Your memories</p>
                <h4 className="mt-1 text-xl font-semibold text-slate-950">Days worth remembering</h4>
              </div>

              {isLoading ? (
                <p role="status" className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">Loading your journal…</p>
              ) : entries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-8 text-center">
                  <div className="text-3xl" aria-hidden="true">✨</div>
                  <p className="mt-3 font-semibold text-slate-800">Your first memory goes here</p>
                  <p className="mt-1 text-sm leading-6 text-slate-500">Add a note, a favorite place, or a photo to start your trip story.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {entries.map((entry) => (
                    <article key={entry.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-sky-700">Trip memory</p>
                          <h5 className="mt-1 font-semibold text-slate-950">{formatJournalDate(entry.date)}</h5>
                        </div>
                        <div className="flex gap-3 text-sm">
                          <button type="button" onClick={() => startEditing(entry)} className="font-semibold text-sky-700 hover:text-sky-900">Edit</button>
                          <button type="button" onClick={() => handleDelete(entry)} className="font-semibold text-red-600 hover:text-red-800">Delete</button>
                        </div>
                      </div>

                      {entry.note && <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">{entry.note}</p>}
                      {entry.places && (
                        <div className="mt-4">
                          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">Favorite places</p>
                          <ul className="mt-2 space-y-1.5">
                            {entry.places.split('\n').filter(Boolean).map((place, index) => (
                              <li key={`${place}-${index}`} className="flex gap-2 text-sm text-slate-700">
                                <span className="text-rose-500" aria-hidden="true">♥</span>{place}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {entry.photos?.length > 0 && (
                        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                          {entry.photos.map((photo, index) => (
                            <JournalPhoto key={`${entry.id}-${photo.name}-${index}`} photo={photo} alt={`${trip.destination || trip.tripName} memory ${index + 1}`} />
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default function MyTrips() {
  const { trips, deleteTrip, loading: tripsLoading, error: tripsError } = useTrips();
  const bookings = trips.filter((trip) => trip.type === 'booking');

  const formatDate = (dateString) => {
    if (!dateString) return 'Not selected';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return 'Not selected';
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-6 sm:px-8">
        <Link to="/" className="text-sm font-semibold text-sky-700 transition hover:text-sky-800">← Back to Home</Link>
        <AccountProfileControl />
      </div>

      <main className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
        {tripsError && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{tripsError}</p>}
        {tripsLoading && <p role="status" className="mb-6 text-sm text-slate-600">Loading your trips…</p>}
        <section className="mb-12">
          <div className="mb-8 flex items-start justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">My Trips</p>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">Your Bookings</h1>
              <p className="mt-3 text-sm leading-7 text-slate-600">View your confirmed package bookings</p>
            </div>
          </div>

          {bookings.length === 0 ? (
            <div className="rounded-[28px] border border-slate-200 bg-white p-12 text-center shadow-soft">
              <div className="mb-4 text-5xl">✈️</div>
              <h2 className="text-2xl font-semibold text-slate-950">No bookings yet</h2>
              <p className="mt-2 text-slate-600">Your confirmed package bookings will appear here.</p>
              <Link to="/packages" className="mt-6 inline-flex rounded-full bg-sky-600 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-500 transition">
                Explore Packages
              </Link>
            </div>
          ) : (
            <div className="grid gap-6">
              {bookings.map((trip, index) => (
                <motion.div
                  key={trip.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="rounded-[20px] border border-slate-200 bg-white p-6 shadow-soft hover:shadow-md transition"
                >
                  <div className="grid gap-6 md:grid-cols-[1fr_auto]">
                    <div className="space-y-4">
                      <div>
                        <h2 className="text-2xl font-semibold text-slate-950">{trip.tripName}</h2>
                        <p className="mt-1 text-sm text-slate-600">📍 {trip.destination}</p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Booking ID</p>
                          <p className="mt-1 font-semibold text-slate-950">{trip.bookingId}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Travelers</p>
                          <p className="mt-1 font-semibold text-slate-950">{trip.travelers} {trip.travelers === 1 ? 'person' : 'people'}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Package Duration</p>
                          <p className="mt-1 font-semibold text-slate-950">{trip.duration}</p>
                        </div>
                      </div>

                      <div className="grid gap-3 pt-3 border-t border-slate-200">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Travel Dates</p>
                          <p className="mt-1 text-sm font-medium text-slate-950">
                            {formatDate(trip.startDate)} → {formatDate(trip.endDate)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Total Amount</p>
                          <p className="mt-1 text-sm font-medium text-slate-950">₹{Number(trip.totalAmount).toLocaleString('en-IN')}</p>
                        </div>
                      </div>

                      <TripJournal trip={trip} />
                    </div>

                    <div className="flex flex-col gap-3 md:items-end">
                      <button
                        onClick={() => {
                          if (window.confirm('Remove this booking from your My Trips list? This will not cancel the booking.')) {
                            void deleteTrip(trip.id);
                          }
                        }}
                        className="rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 transition"
                      >
                        Remove from list
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
