import React from 'react';
import { Link } from 'react-router-dom';

const values = [
  {
    title: 'Thoughtful planning',
    description: 'Every itinerary is designed to balance comfort, adventure, and the little details that make travel memorable.',
  },
  {
    title: 'Trusted guidance',
    description: 'We help travelers choose the right destination, package, and pace with clear recommendations and expert support.',
  },
  {
    title: 'Seamless experience',
    description: 'From inspiration to booking, our tools make planning feel calm, elegant, and effortless.',
  },
];

const highlights = [
  'Curated travel packages for couples, families, and solo explorers',
  'Flexible planning tools that keep every trip organized in one place',
  'A premium experience designed to feel inspiring, simple, and stress-free',
];

export default function About() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 sm:px-8">
        <Link to="/" className="text-sm font-semibold text-sky-700 transition hover:text-sky-800">← Back to Home</Link>
      </div>

      <main className="mx-auto max-w-7xl px-6 py-6 sm:px-8 lg:py-12">
        <section className="overflow-hidden rounded-[36px] bg-gradient-to-br from-sky-600 via-cyan-500 to-violet-600 p-8 text-white shadow-[0_25px_80px_rgba(15,23,42,0.18)] sm:p-10 lg:p-14">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-100">About Travelgenie</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">We make travel planning feel inspiring, organized, and joyful.</h1>
              <p className="mt-6 text-lg leading-8 text-sky-50/90">
                Travelgenie is a modern travel planner created for people who want beautiful experiences without the stress of scattered plans. We bring together destinations, packages, and thoughtful tools in one calm, premium space.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/signup" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-sky-700 transition hover:bg-slate-100">Start Planning</Link>
                <Link to="/" className="rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20">Explore Trips</Link>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/25 bg-white/15 p-6 backdrop-blur">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-white/20 p-4">
                  <p className="text-3xl font-semibold">10k+</p>
                  <p className="mt-2 text-sm text-sky-50/80">Trips planned</p>
                </div>
                <div className="rounded-2xl bg-white/20 p-4">
                  <p className="text-3xl font-semibold">4.9/5</p>
                  <p className="mt-2 text-sm text-sky-50/80">Traveler rating</p>
                </div>
                <div className="rounded-2xl bg-white/20 p-4 sm:col-span-2">
                  <p className="text-3xl font-semibold">24/7</p>
                  <p className="mt-2 text-sm text-sky-50/80">Support for your travel questions</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-16 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-soft">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Our story</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">Built for travelers who want more than just a checklist.</h2>
            <p className="mt-5 text-base leading-8 text-slate-600">
              Travelgenie began with a simple idea: travel planning should feel exciting, not overwhelming. We combine beautiful inspiration, practical tools, and carefully curated packages so every journey can begin with clarity and confidence.
            </p>
            <p className="mt-4 text-base leading-8 text-slate-600">
              Whether you are planning a romantic getaway, a family vacation, or a spontaneous adventure, Travelgenie helps you turn ideas into a well-organized trip with a calm, premium experience.
            </p>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-slate-900 p-8 text-white shadow-soft">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-300">What we believe</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">Travel should feel effortless from start to finish.</h2>
            <ul className="mt-6 space-y-4 text-sm leading-7 text-slate-300">
              {highlights.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-1 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-sky-500/20 text-sky-300">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Why travelers love us</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Everything you need to plan a beautiful trip in one place.</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {values.map((value) => (
              <div key={value.title} className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-soft">
                <h3 className="text-xl font-semibold text-slate-950">{value.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{value.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

    </div>
  );
}
