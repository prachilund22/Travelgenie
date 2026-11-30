import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from './wishlistStorage.jsx';

export default function Wishlist() {
  const { wishlist, toggleWishlistItem, error, loading } = useWishlist();

  return (
    <div className="min-h-screen bg-slate-50 py-12 text-slate-950">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-6">
          <Link to="/" className="text-sm font-semibold text-sky-700">← Back to Home</Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">Wishlist</h1>
          <p className="mt-2 text-sm text-slate-600">Saved destinations and packages appear here.</p>
        </div>
        {error && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {loading && <p role="status" className="mb-6 text-sm text-slate-600">Loading your wishlist…</p>}

        {wishlist.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-soft">
            <h2 className="text-xl font-semibold">Nothing saved yet</h2>
            <p className="mt-2 text-sm text-slate-600">Tap the heart on any image to add it here.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {wishlist.map((item) => (
              <div key={item.slug} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft">
                <div className="relative h-56 overflow-hidden bg-slate-100">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => toggleWishlistItem(item)}
                    className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-950 shadow-md transition hover:bg-white"
                    aria-label={`Remove ${item.name} from wishlist`}
                  >
                    <span className="text-lg text-rose-500">♥</span>
                  </button>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent p-5 text-white">
                    <p className="text-lg font-semibold">{item.name}</p>
                    {item.tagline ? <p className="mt-1 text-sm text-slate-200">{item.tagline}</p> : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
