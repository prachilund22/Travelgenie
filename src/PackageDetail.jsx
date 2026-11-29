import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPackageBySlug } from './packageData';
import { useCurrentAccount } from './authStorage';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'inclusions', label: 'Inclusions' },
  { id: 'exclusions', label: 'Exclusions' },
  { id: 'hotels', label: 'Hotel' },
  { id: 'faq', label: 'FAQ' },
];

export const packageFaqs = [
  {
    q: 'What is included in the package price?',
    a: 'Accommodation, airport transfers, selected sightseeing with entry tickets, daily breakfast, and a welcome dinner are included as listed under Inclusions.',
  },
  {
    q: 'Can I change the travel dates?',
    a: 'Date changes are subject to availability and may incur additional charges; contact our support team to request changes.',
  },
  {
    q: 'Is travel insurance included?',
    a: 'Travel insurance assistance is available, but standard insurance is not automatically included. We can help arrange coverage on request.',
  },
  {
    q: 'How do I book extra excursions?',
    a: 'Optional excursions can be booked through our local team during the trip or in advance by contacting customer support.',
  },
  {
    q: 'What is the cancellation policy?',
    a: 'Cancellation deadlines, fees, and refund eligibility vary by package, date, and travel provider. Some packages offer free cancellation up to 24 hours before departure; review the terms for your selected package before confirming.',
  },
  {
    q: 'Are airport transfers shared or private?',
    a: 'Transfers listed are private where specified; check the Inclusions or contact support for clarification on transfer type.',
  },
];

export default function PackageDetail() {
  const { slug } = useParams();
  const pkg = getPackageBySlug(slug);
  const account = useCurrentAccount();
  const [activeTab, setActiveTab] = useState('overview');
  const [openFaq, setOpenFaq] = useState(null);
  const [showBookingLoginPrompt, setShowBookingLoginPrompt] = useState(false);

  if (!pkg) {
    return (
      <div className="min-h-screen bg-slate-50 py-20 text-center text-slate-900">
        <div className="mx-auto max-w-xl rounded-[32px] border border-slate-200 bg-white p-12 shadow-lg">
          <h1 className="text-3xl font-bold">Package not found</h1>
          <p className="mt-4 text-sm text-slate-500">We could not find the package you selected. Please choose another package.</p>
          <Link to="/packages" className="mt-8 inline-flex rounded-full bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-500">Back to packages</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Travel package</p>
          </div>
          <Link to="/packages" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50">← Back to packages</Link>
        </div>

        <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-soft">
          <div className="relative h-[420px] sm:h-[520px]">
            <img src={pkg.image} alt={pkg.name} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-10 left-10 right-10 flex flex-col gap-5 text-white">
              <div className="max-w-3xl">
                <p className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-2 text-sm font-semibold uppercase tracking-[0.3em] text-sky-100 shadow-lg">
                  3 Days / 2 Nights • 4.6 ⭐
                </p>
                <h2 className="mt-4 text-5xl font-semibold tracking-tight sm:text-6xl">{pkg.name} Snow Escape</h2>
                <p className="mt-4 max-w-2xl text-base leading-7 text-slate-200">{pkg.tagline}. Discover stunning scenery, curated experiences, and comfortable stays with a package built for memorable mountain travel.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-10 xl:grid-cols-[1.75fr_0.95fr]">
          <div className="space-y-8">
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-soft">
              <nav className="grid grid-cols-2 gap-6 sm:grid-cols-6">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-3xl border px-4 py-3 text-sm font-semibold transition ${activeTab === tab.id ? 'border-sky-600 bg-sky-50 text-slate-950' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100'}`}>
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="space-y-8">
              {activeTab === 'overview' && (
                <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-soft">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold text-slate-950">Overview</h2>
                    </div>

                  </div>
                  <p className="mt-6 text-base leading-8 text-slate-700">{pkg.overview}</p>
                  <p className="mt-6 text-sm uppercase tracking-[0.3em] text-slate-500">What to expect</p>
                  <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
                      <p className="text-sm font-semibold text-slate-950">Best Price Guarantee</p>
                      <p className="mt-2 text-sm text-slate-600">We match the lowest package rate available online.</p>
                    </div>
                    <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
                      <p className="text-sm font-semibold text-slate-950">Free Cancellation</p>
                      <p className="mt-2 text-sm text-slate-600">Cancel up to 24 hours before departure without extra fees.</p>
                    </div>
                    <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
                      <p className="text-sm font-semibold text-slate-950">24x7 Support</p>
                      <p className="mt-2 text-sm text-slate-600">Our travel team is available whenever you need help.</p>
                    </div>
                    <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
                      <p className="text-sm font-semibold text-slate-950">Instant Confirmation</p>
                      <p className="mt-2 text-sm text-slate-600">Get instant booking confirmation.</p>
                    </div>
                  </div>
                  <div className="mt-8 rounded-[28px] border border-slate-200 bg-slate-50 p-8">
                    <h3 className="text-xl font-semibold text-slate-950">Why travelers choose this trip</h3>
                    <p className="mt-4 text-slate-600 leading-7">This package combines scenic stays, smooth transfers, and curated day plans so you can enjoy the destination without logistics getting in the way. Relax in premium hotels, explore iconic views, and get the most from every day with guided experiences included.</p>
                  </div>
                </section>
              )}

                {activeTab === 'exclusions' && (
                  <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-soft">
                    <div>
                      <h2 className="text-2xl font-semibold text-slate-950">Exclusions</h2>
                      <p className="mt-2 text-sm text-slate-500">Not included in the package price.</p>
                    </div>
                    <div className="mt-6 grid gap-4 sm:grid-cols-1">
                      {pkg.exclusions && pkg.exclusions.map((ex) => (
                        <div key={ex} className="rounded-[28px] border border-slate-200 bg-white p-4">
                          <p className="text-sm text-slate-700">{ex}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

              {activeTab === 'itinerary' && (
                <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-soft">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-semibold text-slate-950">Itinerary</h2>
                      <p className="mt-2 text-sm text-slate-500">A day-by-day plan for your adventure.</p>
                    </div>
                    <span className="rounded-full bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-700">{pkg.duration}</span>
                  </div>
                  <div className="mt-6 space-y-4">
                    {pkg.itinerary.map((item) => (
                      <div key={item.day} className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">{item.day}</p>
                            <h3 className="mt-2 text-xl font-semibold text-slate-950">{item.title}</h3>
                          </div>
                        </div>
                        <p className="mt-4 text-slate-600">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activeTab === 'inclusions' && (
                <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-soft">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-950">Inclusions</h2>
                    <p className="mt-2 text-sm text-slate-500">Everything that is included in the package price.</p>
                  </div>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {pkg.inclusions.map((item) => (
                      <div key={item} className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">✓</span>
                        <p className="mt-4 text-slate-700">{item}</p>
                      </div>
                    ))}
                  </div>
              
                </section>
              )}

              {activeTab === 'hotels' && (
                <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-soft">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-950">Hotel</h2>
                    <p className="mt-2 text-sm text-slate-500">Handpicked stay for your comfort.</p>
                  </div>
                  <div className="mt-6 space-y-5">
                    {pkg.hotels.map((hotel, index) => (
                      <div key={`${hotel.name}-${index}`} className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
                        <h3 className="text-xl font-semibold text-slate-950">{hotel.name}</h3>
                        <p className="mt-3 text-slate-600">{hotel.overview}</p>
                        <div className="mt-4">
                          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Amenities</p>
                          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                            {hotel.amenities.map((amenity) => (
                              <li key={amenity} className="rounded-2xl bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">{amenity}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activeTab === 'faq' && (
                <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-soft">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-950">FAQ</h2>
                    <p className="mt-2 text-sm text-slate-500">Common questions about this package.</p>
                  </div>
                  <div className="mt-6 space-y-3">
                    {packageFaqs.map((item, idx) => (
                      <div key={idx} className="rounded-[12px] border border-slate-200 bg-slate-50 p-4">
                        <button
                          type="button"
                          onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                          className="w-full text-left flex items-center justify-between gap-4"
                        >
                          <span className="font-semibold text-slate-900">{idx + 1}. {item.q}</span>
                          <span className="text-slate-500">{openFaq === idx ? '−' : '+'}</span>
                        </button>
                        {openFaq === idx && (
                          <p className="mt-3 text-slate-700">{item.a}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

            </div>
          </div>

          <aside className="space-y-6">
            <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-soft">
              <div className="flex flex-col gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-sky-500 font-semibold">Package Offer</p>
                </div>
                <div className="rounded-[32px] bg-slate-950 px-6 py-6 text-white shadow-xl">
                  <p className="text-sm uppercase tracking-[0.35em] text-sky-300">Starting from</p>
                  <p className="mt-4 text-4xl font-semibold tracking-tight">{pkg.price}</p>
                  <p className="mt-2 text-sm text-slate-300">Per person</p>
                </div>
              </div>

              <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5 mt-6">
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Guarantees</p>
                <ul className="mt-4 space-y-3 text-slate-700">
                  <li className="flex items-start gap-3">
                    <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">✓</span>
                    <span>Best price guarantee</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">✓</span>
                    <span>24x7 customer support</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">✓</span>
                    <span>Easy booking & cancellation</span>
                  </li>
                </ul>
              </div>

              {account ? (
                <Link to={`/packages/${pkg.slug}/book`} className="mt-8 w-full inline-flex items-center justify-center rounded-full bg-sky-600 px-6 py-4 text-sm font-semibold text-white transition hover:bg-sky-700">Book Now</Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setShowBookingLoginPrompt((current) => !current)}
                    aria-expanded={showBookingLoginPrompt}
                    className="mt-8 w-full inline-flex items-center justify-center rounded-full bg-sky-600 px-6 py-4 text-sm font-semibold text-white transition hover:bg-sky-700"
                  >
                    Book Now
                  </button>
                  {showBookingLoginPrompt && (
                    <div role="status" className="mt-3 rounded-2xl border border-sky-200 bg-sky-50 p-4">
                      <p className="text-sm leading-5 text-slate-700">Please log in or create an account to continue with your booking.</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link to="/login" className="rounded-full bg-sky-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-800">Log in</Link>
                        <Link to="/signup" className="rounded-full border border-sky-200 bg-white px-4 py-2 text-xs font-semibold text-sky-800 transition hover:bg-sky-100">Create an account</Link>
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
