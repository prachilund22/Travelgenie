import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { allPackages } from './packageData';
import { allDestinations } from './Destinations';
import { destinationDetails, getAboutExtra } from './DestinationDetail';
import { packageFaqs } from './PackageDetail';

const initialMessage = {
  role: 'assistant',
  text: 'Hi! I’m your Travelgenie assistant. Ask me about our packages, trip planning, or anything else I can help with.',
};

const getAssistantEndpoints = () => {
  const localApiUrl = `http://localhost:${Number(import.meta.env.VITE_API_PORT || 4001)}/api/chat`;
  return ['/api/chat', localApiUrl];
};

function renderAssistantMessage(text) {
  return text.split('\n').map((line, lineIndex) => {
    if (!line.trim()) return <div key={lineIndex} className="h-2" />;

    const heading = line.match(/^#{1,3}\s+(.+)$/);
    const bullet = line.match(/^[-*]\s+(.+)$/);
    const numberedItem = line.match(/^\d+[.)]\s+(.+)$/);
    const listContent = bullet?.[1] || numberedItem?.[1];
    const content = (heading?.[1] || listContent || line)
      .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(https:\/\/[^)]+\))/g)
      .map((part, partIndex) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={partIndex}>{part.slice(2, -2)}</strong>;
        }
        const link = part.match(/^\[([^\]]+)\]\((https:\/\/[^)]+)\)$/);
        if (link) {
          return <a key={partIndex} href={link[2]} target="_blank" rel="noreferrer" className="text-blue-700 underline">{link[1]}</a>;
        }
        return part;
      });

    if (heading) {
      const HeadingTag = line.startsWith('### ') ? 'h4' : line.startsWith('## ') ? 'h3' : 'h3';
      return <HeadingTag key={lineIndex} className="font-semibold text-slate-900">{content}</HeadingTag>;
    }

    return listContent ? (
      <div key={lineIndex} className="flex gap-2">
        <span aria-hidden="true">{numberedItem ? `${numberedItem[0].match(/^\d+/)[0]}.` : '•'}</span>
        <span>{content}</span>
      </div>
    ) : (
      <p key={lineIndex}>{content}</p>
    );
  });
}

export const websiteInfo = JSON.stringify({
  brand: 'Travelgenie',
  websitePages: {
    home: 'Explore featured destinations and packages, travel-planning tools, and company information. The site highlights easy planning, budget tracking, a wishlist, packing checklists, and privacy.',
    destinations: 'Browse all destinations, with destination-specific overviews, ideal visit lengths, best seasons, highlights, attractions, food, recommended stays, and tips.',
    packages: 'Browse package prices, durations, descriptions, itineraries, inclusions, exclusions, hotels, and FAQs.',
    booking: 'Choose a package, enter traveler details and dates, select add-ons and a payment method, review the booking, agree to terms, and confirm to see a booking ID.',
    wishlist: 'Save and revisit favorite destination and package cards.',
    myTrips: 'View a booking ID, destination, traveler count, package duration, travel dates, and total amount for each saved booking. Removing a booking from this list does not cancel it.',
    checklist: 'Create and manage a personal packing checklist.',
    about: 'Travelgenie describes itself as a travel planner bringing together curated packages, destinations, and planning tools for couples, families, and solo travelers.',
    contact: 'Contact Travelgenie support or the partnerships team using the details below.',
  },
  companyClaims: {
    aboutPage: ['10k+ trips planned', '4.9/5 traveler rating', '24/7 support for travel questions'],
    contactPageResponseTime: 'The Contact page says the team will respond within 24 hours.',
    contactPageSupportHours: '9am–6pm Monday–Friday.',
  },
  bookingDataNotice: 'No live booking, payment transaction, provider inventory, or signed-in user trip data is available to the assistant. Never claim to see or change a specific customer booking, verify availability, charge a payment, or confirm a provider reservation.',
  contactDetails: {
    supportEmail: 'support@travelgenie.com',
    supportPhone: '+91 1254639873',
    supportHours: '9am–6pm Monday–Friday',
    responseTime: 'The Contact page says the team responds within 24 hours.',
    partnershipsEmail: 'partners@travelgenie.com',
    address: 'Travel Genie Pvt. Ltd., 123 Travel Street, Andheri East, Mumbai, Maharashtra-400069, India',
  },
  bookingProcess: [
    'Open a package and select Book Now.',
    'Enter each traveler’s full name, email, phone number, date of birth, and nationality. The form supports up to six travelers.',
    'Choose check-in and check-out dates, then select any optional add-ons.',
    'Select a payment method (UPI, credit/debit card, net banking, or wallet), review the itinerary, price, and cancellation terms, and accept the terms.',
    'Select Confirm Booking. The page displays a booking confirmation and booking ID; keep the ID and check My Trips for the saved booking.',
  ],
  bookingPrice: 'The booking summary adds 10% taxes and fees to the package price and any selected add-ons. The displayed package prices and add-on prices are listed below.',
  cancellationPolicy: 'Cancellation deadlines, fees, and refund eligibility vary by package, date, and travel provider. Package pages advertise free cancellation up to 24 hours before departure, but the booking page says to review the terms for the selected package before confirming. Do not promise a refund; direct users to check those terms or contact support.',
  bookingPolicies: {
    taxesAndFees: 'The booking summary adds 10% taxes and fees to the subtotal.',
    cancellation: 'Cancellation deadlines, applicable fees, and refund eligibility vary by package, date, and provider. Package pages state free cancellation up to 24 hours before departure; confirm the selected package terms before booking.',
    insurance: 'Travel insurance assistance is available, but standard insurance is not automatically included.',
    changes: 'Date changes are subject to availability and may incur additional charges; contact support.',
  },
  bookingAddOns: [
    { name: 'Travel Insurance', price: '₹2,999' },
    { name: 'Airport Lounge Access', price: '₹1,500' },
    { name: 'Premium Meal Upgrade', price: '₹3,500' },
    { name: 'Guided Tours Package', price: '₹5,000' },
  ],
  packageFaqs,
  destinations: allDestinations.map(({ slug, name, tagline }) => {
    const details = destinationDetails[slug];
    return {
      slug,
      name,
      tagline,
      overview: details?.overview || '',
      idealDays: details?.idealDays || '',
      bestTime: details?.bestTime || '',
      highlights: details?.highlights || [],
      attractions: details?.attractions || [],
      food: details?.food || [],
      stay: details?.stay || [],
      tips: details?.tips || [],
      additionalDescription: getAboutExtra(slug),
    };
  }),
  availablePackages: allPackages.map(({
    slug,
    name,
    tagline,
    duration,
    price,
    overview,
    rating,
    itinerary,
    inclusions,
    exclusions,
    hotels,
    packageDetails,
  }) => ({
    slug,
    name,
    tagline,
    duration,
    price,
    overview,
    rating,
    itinerary,
    inclusions,
    exclusions,
    hotels: hotels.map(({ name, overview, amenities }) => ({ name, overview, amenities })),
    packageType: packageDetails.packageType,
    travelers: packageDetails.travelers,
    meals: packageDetails.meals,
    transfers: packageDetails.transfers,
  })),
});

export default function TravelAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const messagesRef = useRef(null);
  const latestAssistantMessageRef = useRef(null);

  useEffect(() => {
    const messagesContainer = messagesRef.current;
    if (!messagesContainer) return;

    const latestMessage = messages[messages.length - 1];
    if (latestMessage?.role === 'assistant' && !isSending) {
      const answer = latestAssistantMessageRef.current;
      if (!answer) return;

      const containerTop = messagesContainer.getBoundingClientRect().top;
      const answerTop = answer.getBoundingClientRect().top;
      messagesContainer.scrollTo({
        top: messagesContainer.scrollTop + answerTop - containerTop - 16,
        behavior: 'smooth',
      });
      return;
    }

    if (isSending || error) {
      messagesContainer.scrollTo({
        top: messagesContainer.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isSending, error]);

  const sendMessage = async (event, retry = false) => {
    event.preventDefault();
    const text = retry
      ? [...messages].reverse().find((message) => message.role === 'user')?.text || ''
      : input.trim();
    if (!text || isSending) return;

    const conversation = retry ? messages : [...messages, { role: 'user', text }];
    if (!retry) setMessages(conversation);
    setInput('');
    setError('');
    setIsSending(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 115_000);

    try {
      const endpoints = getAssistantEndpoints();
      let response;
      let lastError;

      for (const endpoint of endpoints) {
        try {
          response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              messages: conversation.filter((message) => message.role === 'user').slice(-6),
              websiteInfo,
            }),
            signal: controller.signal,
          });

          if (response.status !== 404) {
            break;
          }

          lastError = new Error('The travel assistant route was not found on the current frontend. Retrying the local assistant API...');
        } catch (error) {
          lastError = error;
            if (endpoint !== endpoints[endpoints.length - 1]) {
              continue;
            }
            throw error;
        }
      }

      if (!response) {
        throw lastError || new Error('Unable to reach the travel assistant. Please try again.');
      }

      const responseText = await response.text();
      let result;
      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        if (response.status === 413) {
          throw new Error('This chat request is too large. Please refresh the page or start a new conversation.');
        }
        throw new Error(`The travel assistant server returned an unexpected response (HTTP ${response.status}). Please check that the assistant server is running, then try again.`);
      }

      if (!response.ok) {
        throw new Error(result.error || 'The assistant could not respond. Please try again.');
      }

      if (typeof result.reply !== 'string' || !result.reply.trim()) {
        throw new Error('The travel assistant could not provide a reply. Please try again.');
      }

      setMessages((current) => [...current, { role: 'assistant', text: result.reply }]);
    } catch (requestError) {
      setError(
        requestError.name === 'AbortError'
          ? 'The assistant is taking longer than expected. Please try again.'
          : requestError instanceof TypeError
            ? 'Unable to reach the travel assistant. Please check your connection and try again.'
            : requestError.message || 'Unable to reach the travel assistant. Please try again.'
      );
    } finally {
      window.clearTimeout(timeout);
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        Need help?
      </button>

      {createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setIsOpen(false);
              }}
            >
              <motion.section
                role="dialog"
                aria-modal="true"
                aria-labelledby="travel-assistant-title"
                className="flex h-[min(680px,92dvh)] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-3xl"
                initial={{ opacity: 0, y: 32, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24, scale: 0.98 }}
                transition={{ duration: 0.2 }}
              >
                <header className="flex shrink-0 items-center justify-between bg-gradient-to-r from-sky-700 to-blue-700 px-5 py-4 text-white">
                  <div>
                    <h2 id="travel-assistant-title" className="text-lg font-semibold">Travelgenie Assistant</h2>
                    <p className="mt-0.5 text-xs text-sky-100">Travel ideas and answers, whenever you need them</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="rounded-full p-2 text-white/90 transition hover:bg-white/15 hover:text-white focus:outline-none focus:ring-2 focus:ring-white"
                    aria-label="Close travel assistant"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="m6 6 12 12M18 6 6 18" />
                    </svg>
                  </button>
                </header>

                <div ref={messagesRef} className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto bg-slate-50 p-4 sm:p-5" aria-live="polite">
                  {messages.map((message, index) => (
                    <div
                      key={`${index}-${message.role}`}
                      ref={index === messages.length - 1 && message.role === 'assistant' ? latestAssistantMessageRef : null}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                          message.role === 'user'
                            ? 'rounded-br-md bg-sky-600 text-white'
                            : 'rounded-bl-md border border-slate-200 bg-white text-slate-700 shadow-sm'
                        }`}
                      >
                        {message.role === 'assistant' ? renderAssistantMessage(message.text) : message.text}
                      </div>
                    </div>
                  ))}
                  {isSending && (
                    <p className="w-fit rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                      Thinking…
                    </p>
                  )}
                  {error && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                      <p>{error}</p>
                      <button
                        type="button"
                        onClick={(event) => sendMessage(event, true)}
                        className="shrink-0 font-semibold underline underline-offset-2"
                      >
                        Retry
                      </button>
                    </div>
                  )}
                </div>

                <form onSubmit={sendMessage} className="shrink-0 border-t border-slate-200 bg-white p-4">
                  <label htmlFor="travel-assistant-message" className="sr-only">Ask a question</label>
                  <div className="flex items-end gap-2">
                    <textarea
                      ref={inputRef}
                      id="travel-assistant-message"
                      rows={1}
                      maxLength={2000}
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && !event.shiftKey) {
                          event.preventDefault();
                          event.currentTarget.form?.requestSubmit();
                        }
                      }}
                      placeholder="Ask about a destination or anything else..."
                      className="max-h-28 min-h-12 min-w-0 w-full flex-1 resize-none rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                      disabled={isSending}
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || isSending}
                      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                      aria-label="Send message"
                    >
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />
                      </svg>
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">Enter to send · Shift+Enter for a new line</p>
                </form>
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
