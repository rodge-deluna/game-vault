import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ApiError } from '../api'
import { useAuth } from '../auth/useAuth'
import { errorClass, inputClass, labelClass, linkClass, primaryButtonClass } from '../ui'

function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await register(username, email, password)
      navigate('/', { replace: true })
    } catch (err) {
      // The API reports duplicate username/email as a generic 409
      setError(
        err instanceof ApiError && err.status === 409
          ? 'That username or email is already taken. Try another, or log in.'
          : (err as Error).message,
      )
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-sm py-8">
      <h2 className="text-6xl font-extrabold tracking-tight">Create account</h2>
      <p className="mb-8 mt-3 text-muted">
        Track what you&apos;re playing, what you finished and what you gave up on.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="register-username" className={labelClass}>
            Username
          </label>
          <input
            id="register-username"
            autoComplete="username"
            aria-describedby="register-username-hint"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            minLength={3}
            className={inputClass}
          />
          <p id="register-username-hint" className="mt-1.5 text-sm text-muted">
            At least 3 characters.
          </p>
        </div>
        <div>
          <label htmlFor="register-email" className={labelClass}>
            Email
          </label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="register-password" className={labelClass}>
            Password
          </label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            aria-describedby="register-password-hint"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            className={inputClass}
          />
          <p id="register-password-hint" className="mt-1.5 text-sm text-muted">
            At least 8 characters.
          </p>
        </div>

        {error && <p className={errorClass}>{error}</p>}

        <button type="submit" disabled={submitting} className={`${primaryButtonClass} w-full`}>
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className={linkClass}>
          Log in
        </Link>
      </p>
    </section>
  )
}

export default RegisterPage
