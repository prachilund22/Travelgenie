import React from 'react';
import { Link } from 'react-router-dom';
import { WishlistHeartButton } from './wishlistStorage.jsx';
import { allPackages } from './packageData';

export default function Packages() {
  const [search, setSearch] = React.useState('');
  const searchPrefix = search.trim().toLowerCase();
  const filteredPackages = allPackages.filter((item) =>
    item.name.toLowerCase().startsWith(searchPrefix)
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-6">
          <Link to="/" className="text-sm font-semibold text-sky-700">← Back to Home</Link>
        </div>

        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Travel Packages</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Explore packages</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Browse curated packages for every destination in one place.</p>
          </div>
          <div className="w-full max-w-sm">
            <label htmlFor="package-search" className="sr-only">Search packages</label>
            <div className="relative">
              <input
                id="package-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search packages"
                className="w-full rounded-full border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-400">🔍</span>
            </div>
          </div>
        </header>

        {filteredPackages.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredPackages.map((pkg) => (
              <article key={pkg.slug} className="group overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-lg">
                <div className="relative h-72 overflow-hidden bg-slate-100">
                  <img src={pkg.image} alt={pkg.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <WishlistHeartButton item={{ slug: pkg.slug, name: pkg.name, tagline: pkg.tagline, image: pkg.image, type: 'package' }} />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent p-5">
                    <p className="text-sm font-semibold text-white drop-shadow-lg">{pkg.name}</p>
                    <p className="mt-1 text-xs text-slate-200">{pkg.tagline}</p>
                  </div>
                </div>
                <div className="space-y-4 p-6">
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span className="uppercase tracking-[0.3em] text-sky-600">Package</span>
                    <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">All-Inclusive</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-xl font-semibold text-slate-950">{pkg.name} Package</h3>
                      <p className="mt-1 text-sm font-medium text-slate-500">{pkg.duration}</p>
                      <p className="mt-1 text-base font-semibold text-slate-950">{pkg.price}</p>
                      <div className="mt-2 flex items-center gap-1 text-sm text-amber-400">
                        {Array.from({ length: 5 }, (_, starIndex) => (
                          <span key={starIndex} className={starIndex < Math.round(pkg.rating) ? 'text-amber-400' : 'text-slate-300'}>★</span>
                        ))}
                        <span className="ml-2 text-xs text-slate-500">{pkg.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    <Link to={`/packages/${pkg.slug}`} className="inline-flex shrink-0 items-center justify-center rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700">View</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p role="status" className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-600">
            No packages start with “{search.trim()}”.
          </p>
        )}
      </div>
    </div>
  );
}
