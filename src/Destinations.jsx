import React from 'react';
import { Link } from 'react-router-dom';
import { WishlistHeartButton } from './wishlistStorage.jsx';
import top1 from './assets/top1.jpeg';
import top2 from './assets/top2.jpeg';
import top3 from './assets/top3.jpeg';
import top4 from './assets/top4.jpeg';
import top5 from './assets/top5.jpeg';
import top6 from './assets/top6.jpeg';
import top7 from './assets/top7.jpeg';
import top8 from './assets/top8.jpeg';
import top9 from './assets/top9.jpeg';
import top10 from './assets/top10.jpeg';
import top11 from './assets/top11.jpeg';
import top12 from './assets/top12.jpeg';
import top13 from './assets/top13.jpeg';
import top14 from './assets/top14.jpeg';
import top15 from './assets/top15.jpeg';
import top16 from './assets/top16.jpeg';
import top17 from './assets/top17.jpeg';
import top18 from './assets/top18.jpeg';
import top19 from './assets/top19.jpeg';
import top20 from './assets/top20.jpeg';
import top21 from './assets/top21.jpeg';
import top22 from './assets/top22.jpeg';
import top23 from './assets/top23.jpeg';
import top24 from './assets/top24.jpeg';
import top25 from './assets/top25.jpeg';
import top26 from './assets/top26.jpeg';
import top27 from './assets/top27.jpeg';
import top28 from './assets/top28.jpeg';

const items = [
  { slug: 'paris', name: 'Paris', tagline: 'City of Love', image: top1 },
  { slug: 'maldives', name: 'Maldives', tagline: 'Island Luxury', image: top2 },
  { slug: 'goa', name: 'Goa', tagline: 'Beach Escape', image: top3 },
  { slug: 'dubai', name: 'Dubai', tagline: 'Desert Glamour', image: top4 },
  { slug: 'bali', name: 'Bali', tagline: 'Tropical calm', image: top5 },
  { slug: 'singapore', name: 'Singapore', tagline: 'Where Dreams Shine', image: top6 },
  { slug: 'london', name: 'London', tagline: 'Timeless Beauty Awaits', image: top7 },
  { slug: 'amritsar', name: 'Amritsar', tagline: 'Golden Serenity', image: top8 },
  { slug: 'himachal-pradesh', name: 'Himachal Pradesh', tagline: 'Mountain Paradise', image: top9 },
  { slug: 'darjeeling', name: 'Darjeeling', tagline: 'Tea Paradise', image: top10 },
  { slug: 'manali', name: 'Manali', tagline: 'Snowy Escape', image: top11 },
  { slug: 'jaipur', name: 'Jaipur', tagline: 'Royal Grandeur', image: top12 },
  { slug: 'rajasthan', name: 'Rajasthan', tagline: 'Royal Desert Charm', image: top13 },
  { slug: 'kerala', name: 'Kerala', tagline: 'Nature\'s Paradise', image: top14 },
  { slug: 'lonavala', name: 'Lonavala', tagline: 'Monsoon Magic', image: top15 },
  { slug: 'canada', name: 'Canada', tagline: 'Wild Wonders', image: top16 },
  { slug: 'vietnam', name: 'Vietnam', tagline: 'Hidden paradise', image: top17 },
  { slug: 'thailand', name: 'Thailand', tagline: 'Land of Smiles', image: top18 },
  { slug: 'nainital', name: 'Nainital', tagline: 'Lakeside Bliss', image: top19 },
  { slug: 'japan', name: 'Japan', tagline: 'Timeless Wonders', image: top20 },
  { slug: 'italy', name: 'Italy', tagline: 'Eternal Beauty', image: top21 },
  { slug: 'switzerland', name: 'Switzerland', tagline: 'Alpine Dreams', image: top22 },
  { slug: 'ooty', name: 'Ooty', tagline: 'Queen of Hills', image: top23 },
  { slug: 'mussoorie', name: 'Mussoorie', tagline: 'Cloud Paradise', image: top24 },
  { slug: 'kedarnath', name: 'Kedarnath', tagline: 'Journey to Faith', image: top25 },
  { slug: 'haridwar', name: 'Haridwar', tagline: 'Divine Peace', image: top26 },
  { slug: 'ujjain', name: 'Ujjain', tagline: 'Feel the Divine', image: top27 },
  { slug: 'rishikesh', name: 'Rishikesh', tagline: 'Find your Inner Peace', image: top28 },
];

export const allDestinations = items;

export default function Destinations() {
  const [search, setSearch] = React.useState('');
  const searchQuery = search.trim().toLowerCase();
  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().startsWith(searchQuery)
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-6">
          <Link to="/" className="text-sm font-semibold text-sky-700">← Back to Home</Link>
        </div>

        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Destinations</h1>
            <p className="mt-2 text-sm text-slate-600">Explore our curated collection of popular destinations.</p>
          </div>
          <div className="w-full max-w-sm">
            <label htmlFor="destination-search" className="sr-only">Search destinations</label>
            <div className="relative">
              <input
                id="destination-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search destinations"
                className="w-full rounded-full border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-400">🔍</span>
            </div>
          </div>
        </header>

        {filteredItems.length > 0 ? (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((d) => (
              <div key={d.slug} className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-lg">
                <div className="relative h-72 overflow-hidden bg-slate-100">
                  <Link to={`/destinations/${d.slug}`} className="block h-full w-full">
                    <img src={d.image} alt={d.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105 brightness-95" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 via-slate-950/10 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-white drop-shadow-md">
                      <h3 className="text-2xl font-semibold leading-tight">{d.name}</h3>
                      <p className="mt-1 text-base font-medium text-white">{d.tagline}</p>
                    </div>
                  </Link>
                  <WishlistHeartButton item={{ slug: d.slug, name: d.name, tagline: d.tagline, image: d.image, type: 'destination' }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
            No destinations start with “{search.trim()}”.
          </p>
        )}
      </div>
    </div>
  );
}
