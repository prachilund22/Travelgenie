import { useEffect, useState } from 'react';

const STORAGE_KEY = 'travelgenie-trips';

function getStoredTrips() {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredTrips(trips) {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  window.dispatchEvent(new Event('trips:updated'));
}

export function useTrips() {
  const [trips, setTrips] = useState(() => getStoredTrips());

  useEffect(() => {
    const syncTrips = () => setTrips(getStoredTrips());

    window.addEventListener('trips:updated', syncTrips);
    window.addEventListener('storage', syncTrips);

    return () => {
      window.removeEventListener('trips:updated', syncTrips);
      window.removeEventListener('storage', syncTrips);
    };
  }, []);

  const addTrip = (tripData) => {
    setTrips((current) => {
      const newTrip = {
        id: Date.now(),
        ...tripData,
        createdAt: new Date().toISOString(),
      };
      const nextTrips = [...current, newTrip];
      saveStoredTrips(nextTrips);
      return nextTrips;
    });
  };

  const deleteTrip = (tripId) => {
    setTrips((current) => {
      const nextTrips = current.filter((trip) => trip.id !== tripId);
      saveStoredTrips(nextTrips);
      return nextTrips;
    });
  };

  return { trips, addTrip, deleteTrip };
}
