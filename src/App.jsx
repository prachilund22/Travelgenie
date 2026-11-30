import { useEffect, useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import { AnimatePresence, motion } from 'framer-motion';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import Login from './Login';
import Signup from './Signup';
import About from './About';
import MyTrips from './MyTrips';
import Budget from './Budget';
import Destinations from './Destinations';
import DestinationDetail from './DestinationDetail';
import Packages from './Packages';
import PackageDetail from './PackageDetail';
import BookNow from './BookNow';
import Contact from './Contact';
import Checklist from './Checklist';
import Wishlist from './Wishlist';
import { useWishlist, WishlistHeartButton } from './wishlistStorage.jsx';
import AccountProfileControl from './AccountProfileControl';
import { updateCurrentAccountProfile, useAuthState, useCurrentAccount } from './authStorage';
import Profile from './Profile';
import TravelAssistant from './TravelAssistant';
import slide1 from './assets/sliding1.jpeg';
import slide2 from './assets/sliding2.jpeg';
import slide3 from './assets/sliding3.jpeg';
import slide4 from './assets/sliding4.jpeg';
import top1 from './assets/top1.jpeg';
import top2 from './assets/top2.jpeg';
import top3 from './assets/top3.jpeg';
import top4 from './assets/top4.jpeg';
import top5 from './assets/top5.jpeg';
import top6 from './assets/top6.jpeg';
import top7 from './assets/top7.jpeg';
import package1 from './assets/package1.jpeg';
import package2 from './assets/package2.jpeg';
import package3 from './assets/package3.jpeg';
import package4 from './assets/package4.jpeg';


const destinations = [
  { image: slide1 },
  { image: slide2 },
  { image: slide3 },
  { image: slide4 },
];

const ACCOUNT_PROMPT_SESSION_KEY = 'travelgenie-account-prompt-shown'

function AccountOnlyRoute({ children }) {
  const { account, loading, error } = useAuthState()
  if (loading) {
    return <div role="status" className="min-h-screen bg-slate-50 p-8 text-center text-slate-600">Checking your account…</div>
  }
  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-8 text-center">
        <p role="alert" className="text-sm text-red-700">Could not check your account. {error}</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-4 rounded-full bg-sky-700 px-5 py-3 text-sm font-semibold text-white">
          Try again
        </button>
      </div>
    )
  }
  return account ? children : <Navigate to="/" replace />
}

function ProfileReminderBanner() {
  const account = useCurrentAccount()
  const [dismissError, setDismissError] = useState('')
  if (!account) return null

  const today = new Date()
  const birthdayParts = account.dateOfBirth?.split('-')
  const isBirthday = birthdayParts?.length === 3 &&
    Number(birthdayParts[1]) === today.getMonth() + 1 &&
    Number(birthdayParts[2]) === today.getDate()
  const year = today.getFullYear()
  const showBirthday = account.notifications?.birthday &&
    isBirthday &&
    account.birthdayGreetingSeenYear !== year
  const showReturnReminder = account.notifications?.returnReminder &&
    account.returnVisitDays >= 30 &&
    account.loginAt &&
    account.returnReminderSeenLoginAt !== account.loginAt

  if (!showBirthday && !showReturnReminder) return null

  const dismiss = async (profileUpdate) => {
    setDismissError('')
    try {
      await updateCurrentAccountProfile(profileUpdate)
    } catch (error) {
      setDismissError(error.message)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-3 px-6 pt-5 sm:px-8">
      {showBirthday && (
        <div className="flex items-start justify-between gap-4 rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50 to-indigo-50 px-5 py-4">
          <div>
            <p className="font-semibold text-slate-900">Happy birthday, {account.name.split(' ')[0]}!</p>
            <p className="mt-1 text-sm text-slate-600">Wishing you a wonderful year filled with memorable journeys.</p>
          </div>
          <button
            type="button"
            onClick={() => { void dismiss({ birthdayGreetingSeenYear: year }) }}
            className="shrink-0 rounded-full px-3 py-1 text-sm font-semibold text-sky-800 transition hover:bg-white/80"
          >
            Dismiss
          </button>
        </div>
      )}
      {showReturnReminder && (
        <div className="flex items-start justify-between gap-4 rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50 to-indigo-50 px-5 py-4">
          <div>
            <p className="font-semibold text-slate-900">It’s lovely to have you back!</p>
            <p className="mt-1 text-sm text-slate-600">It’s been a little while. Whenever you’re ready, let’s dream up your next trip.</p>
          </div>
          <button
            type="button"
            onClick={() => { void dismiss({ returnReminderSeenLoginAt: account.loginAt }) }}
            className="shrink-0 rounded-full px-3 py-1 text-sm font-semibold text-sky-800 transition hover:bg-white/80"
          >
            Dismiss
          </button>
        </div>
      )}
      {dismissError && <p role="alert" className="text-sm text-red-700">{dismissError}</p>}
    </div>
  )
}

function ExplorationSignupPrompt() {
  const account = useCurrentAccount()
  const { pathname } = useLocation()
  const elapsedSeconds = useRef(0)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (account || pathname === '/login' || pathname === '/signup' || pathname === '/profile') return undefined

    try {
      if (window.sessionStorage.getItem(ACCOUNT_PROMPT_SESSION_KEY)) return undefined
    } catch (error) {
      console.error('Could not check the account reminder state:', error)
    }

    const interval = window.setInterval(() => {
      elapsedSeconds.current += 1
      if (elapsedSeconds.current < 30) return

      window.clearInterval(interval)
      try {
        window.sessionStorage.setItem(ACCOUNT_PROMPT_SESSION_KEY, 'shown')
      } catch (error) {
        console.error('Could not save the account reminder state:', error)
      }
      setIsOpen(true)
    }, 1000)

    return () => window.clearInterval(interval)
  }, [account, pathname])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/50 p-5 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setIsOpen(false)
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-invitation-title"
        className="w-full max-w-md rounded-[28px] border border-slate-200 bg-white p-7 shadow-2xl sm:p-8"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-2xl" aria-hidden="true">✈️</div>
        <h2 id="account-invitation-title" className="mt-5 text-2xl font-bold text-slate-950">Make your travel plans yours</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Create an account or log in to save your wishlist, keep your trips together, and use your travel planning tools.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/signup" onClick={() => setIsOpen(false)} className="rounded-full bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-800">
            Create free account
          </Link>
          <Link to="/login" onClick={() => setIsOpen(false)} className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
            Log in
          </Link>
          <button type="button" onClick={() => setIsOpen(false)} className="rounded-full px-4 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-100">
            Maybe later
          </button>
        </div>
      </section>
    </div>
  )
}

const topDestinations = [
  {
    slug: 'paris',
    name: 'Paris',
    tagline: 'City of love',
    image: top1,
  },
  {
    slug: 'maldives',
    name: 'Maldives',
    tagline: 'Island luxury',
    image: top2,
  },
  {
    slug: 'goa',
    name: 'Goa',
    tagline: 'Beach escape',
    image: top3,
  },
  {
    slug: 'dubai',
    name: 'Dubai',
    tagline: 'Desert glamour',
    image: top4,
  },
  {
    slug: 'bali',
    name: 'Bali',
    tagline: 'Tropical calm',
    image: top5,
  },
  {
    slug: 'singapore',
    name: 'Singapore',
    tagline: 'Where Dreams Shine',
    image: top6,
  },
];

// Packages with separate images and taglines
const topPackages = [
  {
    slug: 'manali',
    name: 'Manali',
    tagline: 'Mountain retreats',
    duration: '5 Days / 4 Nights',
    rating: 4.7,
    price: '₹18,999',
    image: package1,
  },
  {
    slug: 'maldives',
    name: 'Maldives',
    tagline: 'Your Dream Island Vacation Awaits',
    duration: '4 Days / 3 Nights',
    rating: 4.8,
    price: '₹49,999',
    image: package2,
  },
  {
    slug: 'himachal-pradesh',
    name: 'Himachal Pradesh',
    tagline: 'Experience the Magic of the Himalayas',
    duration: '6 Days / 5 Nights',
    rating: 4.9,
    price: '₹25,999',
    image: package3,
  },
  {
    slug: 'darjeeling',
    name: 'Darjeeling',
    tagline: 'A Perfect Blend of Nature and Serenity',
    duration: '5 Days / 4 Nights',
    rating: 4.8,
    price: '₹20,999',
    image: package4,
  },
];

const features = [
  {
    title: 'Easy Planning',
    description: 'Plan your trips in simple steps and organize everything.',
    icon: '⚡',
  },
  {
    title: 'Budget Tracking',
    description: 'Track your expenses and manage your budget smartly.',
    icon: '💰',
    to: '/budget',
  },
  {
    title: 'Wishlist',
    description: 'Save your favourite places and visit them later.',
    icon: '♡',
  },
  {
    title: 'Packing Checklist',
    description: 'Create your packing list and never forget essentials.',
    icon: '🧳',
  },
  {
    title: 'Secure and Private',
    description: 'Your data is safe with us. We value your privacy.',
    icon: '🔒',
  },
];

const testimonials = [
  {
    quote: 'Travelgenie made our honeymoon effortless. Every detail felt perfectly timed and easy to manage.',
    name: 'Ariana P.',
    role: 'New York, USA',
  },
  {
    quote: 'I loved how clean the itinerary dashboard was. We were able to plan the whole trip in one sitting.',
    name: 'Leo M.',
    role: 'Berlin, Germany',
  },
  {
    quote: 'The package recommendations were excellent and the UI made it feel premium without being complicated.',
    name: 'Nina S.',
    role: 'Melbourne, Australia',
  },
];

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
}

function App() {
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (message !== '🎉 Thank you for subscribing! Check your inbox.') return undefined;
    const timeoutId = window.setTimeout(() => setMessage(''), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [message]);

  const { wishlist } = useWishlist();
  const { account: currentAccount, error: authError } = useAuthState();

  useEffect(() => {
    const interval = setInterval(() => {
      setTestimonialIndex((current) => (current + 1) % testimonials.length);
    }, 6500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCarouselIndex((current) => (current + 1) % destinations.length);
    }, 3000);
    return () => clearInterval(slideInterval);
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();

    if (!email) {
      setMessage('Please enter your email address.');
      return;
    }

    try {
      await emailjs.send(
        'service_vjdvuru',
        'template_1fa98qo',
        {
          user_email: email,
        },
        'j34AplAbPD0QW6Ju-'
      );

      setMessage('🎉 Thank you for subscribing! Check your inbox.');
      setEmail('');
    } catch (error) {
      console.error('EmailJS Error:', error);
      setMessage('Something went wrong. Please try again.');
    }
  };

  const homeElement = (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-y-3 px-6 py-4 sm:px-8">
          <a className="text-2xl font-semibold tracking-tight text-slate-950" href="#home">Travelgenie</a>
          <nav className={`order-3 flex w-full flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-slate-700 md:order-none md:w-auto md:gap-x-6 md:gap-y-2 md:text-sm ${currentAccount ? 'md:ml-[139px] lg:gap-x-7' : 'lg:absolute lg:left-1/2 lg:-translate-x-1/2'}`}>
            <Link to="/" className="border-b-2 border-transparent pb-1 font-semibold transition hover:border-sky-500 hover:text-slate-950">Home</Link>
            {currentAccount ? (
              <>
              <Link to="/destinations" className="font-semibold border-b-2 border-transparent pb-1 transition hover:border-sky-500 hover:text-slate-950">Destinations</Link>
              <Link to="/my-trips" className="font-semibold border-b-2 border-transparent pb-1 transition hover:border-sky-500 hover:text-slate-950">My Trips</Link>
              <Link to="/budget" className="font-semibold border-b-2 border-transparent pb-1 transition hover:border-sky-500 hover:text-slate-950">Budget</Link>
              <Link to="/packages" className="font-semibold border-b-2 border-transparent pb-1 transition hover:border-sky-500 hover:text-slate-950">Packages</Link>
              <Link to="/checklist" className="font-semibold border-b-2 border-transparent pb-1 transition hover:border-sky-500 hover:text-slate-950">Checklist</Link>
              <Link to="/wishlist" className="font-semibold border-b-2 border-transparent pb-1 transition hover:border-sky-500 hover:text-slate-950">Wishlist{wishlist.length > 0 ? <span className="ml-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-600">{wishlist.length}</span> : null}</Link>
              </>
            ) : null}
            <Link to="/about" className="font-semibold border-b-2 border-transparent pb-1 transition hover:border-sky-500 hover:text-slate-950">About Us</Link>
            <Link to="/contact" className="font-semibold border-b-2 border-transparent pb-1 transition hover:border-sky-500 hover:text-slate-950">Contact</Link>
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-5">
            <TravelAssistant />
            {currentAccount ? (
              <div className="md:translate-x-6">
                <AccountProfileControl />
              </div>
            ) : (
              <>
                <Link to="/login" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-sky-600 transition hover:bg-slate-100">Login</Link>
                <Link to="/signup" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-sky-600 transition hover:bg-slate-100">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {authError && (
          <div role="alert" className="mx-auto max-w-7xl px-6 pt-5 text-sm text-red-700 sm:px-8">
            Could not check your account: {authError}. Refresh the page to try again.
          </div>
        )}
        <ProfileReminderBanner />
        <section id="home" className="relative min-h-screen overflow-hidden bg-slate-950">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={carouselIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0"
            >
              <img
                src={destinations[carouselIndex].image}
                alt={`Slide ${carouselIndex + 1}`}
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-black/30" />
            </motion.div>
          </AnimatePresence>

          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/70" />
          <div className="relative mx-auto flex min-h-screen max-w-7xl items-center px-6 py-10 sm:px-8 lg:py-16">
            <div className="max-w-3xl space-y-8 text-white">
              <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
                Explore Exotic <span className="text-sky-300">Destinations</span> with Us
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-200 sm:text-xl">
                Discover the world's most beautiful places with tailored itineraries, premium travel experiences, and effortless planning.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/about" className="inline-flex items-center justify-center rounded-full border border-white/40 bg-white/10 px-8 py-3 text-sm font-semibold text-white transition hover:bg-white/20">
                  Learn More About Us
                </Link>
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-8 flex items-center justify-center gap-3 sm:bottom-10">
            {destinations.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setCarouselIndex(index)}
                className={`h-3 w-3 rounded-full transition ${carouselIndex === index ? 'bg-emerald-300' : 'bg-white/50 hover:bg-white'}`}
                aria-label={`Slide ${index + 1}`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCarouselIndex((current) => (current - 1 + destinations.length) % destinations.length)}
            className="absolute left-6 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/20 bg-white/10 px-4 py-3 text-white transition hover:bg-white/20 sm:inline-flex"
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => setCarouselIndex((current) => (current + 1) % destinations.length)}
            className="absolute right-6 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/20 bg-white/10 px-4 py-3 text-white transition hover:bg-white/20 sm:inline-flex"
            aria-label="Next slide"
          >
            ›
          </button>
        </section>

        <section id="destinations" className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Top destinations</p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Handpicked escapes for every traveler.</h2>
              <p className="text-sm leading-6 text-slate-600 sm:text-base">Explore a curated collection of high-value trips tailored for unforgettable experiences.</p>
            </div>
            <Link to="/destinations" className="inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition hover:border-slate-300 hover:bg-slate-50">
              View All
            </Link>
          </div>
          <div className="grid gap-6 grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
            {topDestinations.slice(0, 6).map((item, index) => (
              <motion.article
                key={item.name}
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: index * 0.1 }}
                className="group overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-soft"
              >
                <div className="relative h-56 overflow-hidden bg-slate-100">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <WishlistHeartButton item={{ slug: item.slug, name: item.name, tagline: item.tagline, image: item.image, type: 'destination' }} />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent p-5">
                    <p className="text-sm font-semibold text-white drop-shadow-lg whitespace-nowrap">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-200">{item.tagline}</p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        

        <section id="features" className="overflow-hidden bg-slate-50 py-8 text-slate-950">
          <div className="mx-auto max-w-7xl px-6 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Why choose Travelgenie</p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">A polished travel planner that feels premium and effortless.</h2>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {features.map((feature, index) => {
                const content = (
                  <>
                    <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-sky-50 text-2xl">{feature.icon}</div>
                    <h3 className="text-xl font-semibold text-slate-950">{feature.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{feature.description}</p>
                    {feature.highlights?.length ? (
                      <ul className="mt-5 space-y-3 text-sm text-slate-600">
                        {feature.highlights.map((item) => (
                          <li key={item} className="flex items-center gap-3">
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-100 text-sky-700 text-xs">✓</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </>
                );

                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 32 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.6, delay: index * 0.12 }}
                    className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-soft"
                  >
                    {feature.to ? (
                      <Link
                        to={currentAccount ? feature.to : '/login'}
                        className="group block h-full rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-sky-200"
                      >
                        {content}
                      </Link>
                    ) : content}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="packages" className="mx-auto max-w-7xl px-6 py-14 sm:px-8">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Top Travel Packages</p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Popular packages ready for your next getaway.</h2>
              <p className="text-sm leading-6 text-slate-600 sm:text-base">Browse featured packages with beautiful stays, curated experiences, and flexible plans.</p>
            </div>
            <Link to="/packages" className="inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition hover:border-slate-300 hover:bg-slate-50">
              View all packages
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {topPackages.slice(0, 4).map((item, index) => (
              <motion.article
                key={`package-${item.name}`}
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: index * 0.1 }}
                className="group overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-soft"
              >
                <div className="relative h-72 overflow-hidden bg-slate-100">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <WishlistHeartButton item={{ slug: item.slug, name: item.name, tagline: item.tagline, image: item.image, type: 'package' }} />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent p-5">
                    <p className="text-sm font-semibold text-white drop-shadow-lg">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-200">{item.tagline}</p>
                  </div>
                </div>
                <div className="space-y-4 p-6">
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span className="uppercase tracking-[0.3em] text-sky-600">Package</span>
                    <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">Featured</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold text-slate-950 whitespace-nowrap">{item.name}</h3>
                      <p className="mt-1 text-sm font-medium text-slate-500">{item.duration}</p>
                      <p className="mt-1 text-base font-semibold text-slate-950">{item.price}</p>
                      <div className="mt-2 flex items-center gap-1 text-sm text-amber-400">
                        {Array.from({ length: 5 }, (_, starIndex) => (
                          <span key={starIndex} className={starIndex < Math.round(item.rating) ? 'text-amber-400' : 'text-slate-300'}>★</span>
                        ))}
                        <span className="ml-2 text-xs text-slate-500">{item.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    <Link
                      to={`/packages/${item.slug}`}
                      aria-label={`View ${item.name} package`}
                      className="shrink-0 rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-400"
                    >
                      View
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        <section id="newsletter" className="mx-auto max-w-7xl px-6 py-8 sm:px-8">
          <div className="rounded-[36px] border border-sky-300 bg-sky-200 p-8 shadow-soft sm:p-10">
            <div className="grid gap-10 lg:grid-cols-[1.1fr_auto] lg:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Stay inspired</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Get travel tips and offers in your inbox.</h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">Join Travelgenie and receive destination ideas, exclusive deals, and itinerary planning guidance.</p>
              </div>
              <motion.form 
                onSubmit={handleSubscribe} initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.7 }} className="grid gap-4 sm:grid-cols-[1fr_auto]">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                 required
                 className="min-w-0 rounded-full border border-slate-300 bg-white px-5 py-4 text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
                <button
                  type="submit"
                  className="rounded-full bg-slate-950 px-6 py-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Subscribe
                </button>
              </motion.form>
              {message && ( 
                <p className="mt-4 text-sm font-semibold text-slate-700">
                   {message}
                </p>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 bg-slate-950 py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 sm:px-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <h3 className="text-2xl font-semibold text-white">Travelgenie</h3>
            <p className="max-w-sm text-sm leading-6 text-slate-300">Your easy-to-use planner for curated itineraries, packages, and seamless travel preparation.</p>
          </div>
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-300">Links</h4>
              <ul className="mt-5 space-y-3 text-sm text-slate-400">
                <li><a href="#home" className="hover:text-white">Home</a></li>
                <li><Link to="/destinations" className="hover:text-white">Destinations</Link></li>

              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-300">Support</h4>
              <ul className="mt-5 space-y-3 text-sm text-slate-400">
                <li><a href="#features" className="hover:text-white">Features</a></li>
                <li><a href="#newsletter" className="hover:text-white">Newsletter</a></li>
                <li><Link to="/contact" className="hover:text-white">Contact us</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-300">Connect</h4>
              <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-400">
                <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="transition hover:text-white">Instagram</a>
                <a href="https://twitter.com/" target="_blank" rel="noreferrer" className="transition hover:text-white">Twitter</a>
                <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" className="transition hover:text-white">LinkedIn</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={homeElement} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile" element={<AccountOnlyRoute><Profile /></AccountOnlyRoute>} />
        <Route path="/about" element={<About />} />
        <Route path="/my-trips" element={<AccountOnlyRoute><MyTrips /></AccountOnlyRoute>} />
        <Route path="/budget" element={<AccountOnlyRoute><Budget /></AccountOnlyRoute>} />
        <Route path="/checklist" element={<AccountOnlyRoute><Checklist /></AccountOnlyRoute>} />
        <Route path="/wishlist" element={<AccountOnlyRoute><Wishlist /></AccountOnlyRoute>} />
        <Route path="/destinations" element={<Destinations />} />
        <Route path="/destinations/:slug" element={<DestinationDetail />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/packages/:slug" element={<PackageDetail />} />
        <Route path="/packages/:slug/book" element={<AccountOnlyRoute><BookNow /></AccountOnlyRoute>} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
      <ExplorationSignupPrompt />
    </BrowserRouter>
  );
}

export default App;
