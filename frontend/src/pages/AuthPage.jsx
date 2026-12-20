import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />

  const submit = async (event) => {
    event.preventEvent?.()
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isRegister) await register(form)
      else await login({ email: form.email, password: form.password })
      navigate(isRegister ? '/dashboard' : '/')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to complete the request')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-4">
      <div className="w-full max-w-md rounded-lg border border-line bg-white p-6 shadow-sm md:p-8">
        <div className="mb-7 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-primary text-sm font-semibold text-white">CL</span>
          <div>
            <p className="font-semibold text-ink">Campus Lab Issue Tracker</p>
            <p className="text-xs text-muted">{isRegister ? 'Create a student account' : 'Sign in to your account'}</p>
          </div>
        </div>
        {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <form onSubmit={submit} className="space-y-4">
          {isRegister && (
            <label className="block text-[13px] font-medium text-ink">
              Full name
              <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1.5 w-full rounded-md border border-line px-3 py-2.5 outline-none focus:border-primary" placeholder="Your name" />
            </label>
          )}
          <label className="block text-[13px] font-medium text-ink">
            Email address
            <input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1.5 w-full rounded-md border border-line px-3 py-2.5 outline-none focus:border-primary" placeholder="student@campus.edu" />
          </label>
          <label className="block text-[13px] font-medium text-ink">
            Password
            <input required type="password" minLength={isRegister ? 8 : 1} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-1.5 w-full rounded-md border border-line px-3 py-2.5 outline-none focus:border-primary" placeholder="Enter your password" />
          </label>
          <button disabled={submitting} className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">
            {submitting ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="mt-5 text-center text-[13px] text-muted">
          {isRegister ? 'Already have an account?' : 'New student?'}{' '}
          <Link to={isRegister ? '/login' : '/register'} className="font-medium text-primary">
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </div>
    </div>
  )
}
