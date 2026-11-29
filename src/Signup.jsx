import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createAccount } from './authStorage'

const inputClassName = 'mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-50'

function PasswordVisibilityButton({ visible, onToggle, label }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${visible ? 'Hide' : 'Show'} ${label}`}
      aria-pressed={visible}
      className="absolute inset-y-0 right-2 flex w-10 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        {visible ? (
          <>
            <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
            <path d="M9.9 5.2A10.8 10.8 0 0112 5c5.2 0 8.8 4.4 10 7-.4.9-1.2 2.1-2.3 3.2M6.2 6.2C3.9 7.7 2.5 9.8 2 12c1.2 2.6 4.8 7 10 7 1 0 1.9-.2 2.8-.5" />
          </>
        ) : (
          <>
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
            <circle cx="12" cy="12" r="3" />
          </>
        )}
      </svg>
    </button>
  )
}

export default function Signup() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Your passwords do not match. Please check and try again.')
      return
    }

    setIsSubmitting(true)
    try {
      await createAccount({ name, email, password })
      navigate('/login', {
        replace: true,
        state: { signupMessage: 'Your account has been created. Please log in to continue.' },
      })
    } catch (submitError) {
      setError(submitError.message || 'Could not create your account. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_35%),linear-gradient(135deg,_#f8fbff_0%,_#eef6ff_45%,_#fdf2ff_100%)] px-6 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/70 bg-white/90 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.12)] backdrop-blur">
        <div className="text-center">
          <Link to="/" className="text-sm font-semibold text-sky-700 hover:text-sky-800">← Travelgenie</Link>
          <h1 className="mt-5 text-3xl font-bold text-slate-900">Create your account</h1>
          <p className="mt-2 text-sm text-slate-600">Start planning your dream trips</p>
        </div>

        <form className="mt-7 grid gap-4" onSubmit={handleSubmit}>
          <label className="grid gap-1">
            <span className="text-sm font-semibold text-slate-700">Full name</span>
            <input
              autoComplete="name"
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your full name"
              className={inputClassName}
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-semibold text-slate-700">Email</span>
            <input
              autoComplete="email"
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              className={inputClassName}
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-semibold text-slate-700">Password</span>
            <div className="relative">
              <input
                autoComplete="new-password"
                type={isPasswordVisible ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                className={`${inputClassName} pr-12 [&::-ms-reveal]:hidden`}
              />
              <PasswordVisibilityButton
                visible={isPasswordVisible}
                onToggle={() => setIsPasswordVisible((visible) => !visible)}
                label="password"
              />
            </div>
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-semibold text-slate-700">Confirm password</span>
            <div className="relative">
              <input
                autoComplete="new-password"
                type={isConfirmPasswordVisible ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Enter your password again"
                className={`${inputClassName} pr-12 [&::-ms-reveal]:hidden`}
              />
              <PasswordVisibilityButton
                visible={isConfirmPasswordVisible}
                onToggle={() => setIsConfirmPasswordVisible((visible) => !visible)}
                label="confirm password"
              />
            </div>
          </label>

          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 w-full rounded-full bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account? <Link to="/login" className="font-medium text-sky-700 hover:text-sky-900">Log in</Link>
        </p>
      </div>
    </div>
  )
}
