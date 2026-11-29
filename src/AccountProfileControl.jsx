import { Link } from 'react-router-dom'
import { useCurrentAccount } from './authStorage'

export default function AccountProfileControl() {
  const account = useCurrentAccount()
  if (!account) return null

  const initial = account.name.trim().charAt(0).toUpperCase() || account.email.charAt(0).toUpperCase()

  return (
    <div className="flex items-center rounded-full border border-slate-200 bg-white/90 py-1.5 pl-2 pr-3 shadow-sm">
      <Link
        to="/profile"
        aria-label={`Profile for ${account.name}`}
        className="flex min-w-0 items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-800">
          {initial}
        </span>
        <span className="hidden min-w-0 text-left sm:block">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">Profile</span>
          <span className="block max-w-36 truncate text-sm font-semibold leading-4 text-slate-900">{account.name}</span>
        </span>
      </Link>
    </div>
  )
}
