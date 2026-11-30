import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { apiRequest } from './api';
import { useCurrentAccount } from './authStorage';

const WISHLIST_EVENT = 'wishlist:updated';

function publishWishlist(items) {
  window.dispatchEvent(new CustomEvent(WISHLIST_EVENT, { detail: items }));
}

function getItemIdentity(item) {
  if (item?.id) return item.id;
  return `${item?.type || 'item'}:${item?.slug || item?.name || 'unknown'}`;
}

export function useWishlist() {
  const account = useCurrentAccount();
  const [wishlist, setWishlist] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!account) {
      setWishlist([]);
      setError('');
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    setError('');
    apiRequest('/api/wishlist')
      .then(({ items }) => {
        if (active) setWishlist(items);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const syncWishlist = (event) => {
      if (Array.isArray(event.detail)) setWishlist(event.detail);
    };
    window.addEventListener(WISHLIST_EVENT, syncWishlist);

    return () => {
      active = false;
      window.removeEventListener(WISHLIST_EVENT, syncWishlist);
    };
  }, [account?.id]);

  const toggleWishlistItem = async (item) => {
    if (!account) {
      setError('Log in to save items to your wishlist.');
      return;
    }
    const itemKey = getItemIdentity(item);
    const exists = wishlist.some((currentItem) => getItemIdentity(currentItem) === itemKey);
    const nextItems = exists
      ? wishlist.filter((currentItem) => getItemIdentity(currentItem) !== itemKey)
      : [...wishlist, item];
    setError('');
    try {
      const saved = await apiRequest('/api/wishlist', { method: 'PUT', body: { items: nextItems } });
      setWishlist(saved.items);
      publishWishlist(saved.items);
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  const isWishlisted = (slug, type = 'item') => {
    const itemKey = `${type}:${slug}`;
    return wishlist.some((item) => getItemIdentity(item) === itemKey);
  };

  return { wishlist, toggleWishlistItem, isWishlisted, error, loading };
}

export function WishlistHeartButton({ item, className = '' }) {
  const { isWishlisted, toggleWishlistItem, error } = useWishlist();
  const account = useCurrentAccount();
  const liked = Boolean(account && isWishlisted(item.slug, item.type));
  const [showAccountPrompt, setShowAccountPrompt] = useState(false);

  return (
    <div className="absolute right-4 top-4 z-20">
      <button
        type="button"
        onClick={async (event) => {
          event.preventDefault();
          event.stopPropagation();
          if (!account) {
            setShowAccountPrompt((current) => !current);
            return;
          }
          setShowAccountPrompt(false);
          await toggleWishlistItem(item);
        }}
        className={`inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-950 shadow-md transition hover:bg-white ${className}`}
        aria-label={liked ? `Remove ${item.name} from wishlist` : `Add ${item.name} to wishlist`}
        aria-expanded={!account && showAccountPrompt}
        title={liked ? `Remove ${item.name} from wishlist` : `Add ${item.name} to wishlist`}
      >
        <span className={`text-lg ${liked ? 'text-rose-500' : 'text-slate-950'}`}>{liked ? '♥' : '♡'}</span>
      </button>
      {error && <span role="alert" className="mt-2 block max-w-48 rounded-lg bg-white px-2 py-1 text-xs text-red-700 shadow">{error}</span>}
      {!account && showAccountPrompt && createPortal(
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm sm:p-6"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowAccountPrompt(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`wishlist-signin-title-${item.slug}`}
            className="relative w-full max-w-md rounded-[28px] border border-slate-200 bg-white p-6 text-left shadow-2xl sm:p-8"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAccountPrompt(false)}
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              aria-label="Close sign-in message"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-2xl text-rose-500" aria-hidden="true">♡</div>
            <h2 id={`wishlist-signin-title-${item.slug}`} className="mt-5 pr-8 text-xl font-bold text-slate-950 sm:text-2xl">
              Save {item.name} to your wishlist
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Log in or create an account to keep your favorite destinations and packages together in your wishlist.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link
                to="/login"
                onClick={() => setShowAccountPrompt(false)}
                className="inline-flex items-center justify-center rounded-full bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-800 focus:outline-none focus:ring-4 focus:ring-sky-200"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                onClick={() => setShowAccountPrompt(false)}
                className="inline-flex items-center justify-center rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
              >
                Create an account
              </Link>
            </div>
          </section>
        </div>,
        document.body
      )}
    </div>
  );
}
