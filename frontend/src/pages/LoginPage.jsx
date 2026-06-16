import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff, Loader } from 'lucide-react'

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    // Demo: any non-empty creds work
    await new Promise(r => setTimeout(r, 800))
    if (email && password) {
      onLogin()
      navigate('/dashboard')
    } else {
      setError('Please enter your email and password.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center grid-bg px-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center">
            <Shield className="w-6 h-6 text-brand-400" />
          </div>
          <span className="font-bold text-xl">ThreatSight<span className="text-brand-400">AI</span></span>
        </div>

        <div className="rounded-2xl border border-dark-500/60 bg-dark-800/80 backdrop-blur-sm p-8">
          <h1 className="text-2xl font-bold mb-1">Welcome back</h1>
          <p className="text-dark-300 text-sm mb-6">Sign in to your CTEM dashboard</p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/40 border border-red-800/50 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-dark-200 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-4 py-2.5 bg-dark-700 border border-dark-500 rounded-xl text-sm text-white placeholder-dark-300 focus:outline-none focus:border-brand-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-dark-200 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 bg-dark-700 border border-dark-500 rounded-xl text-sm text-white placeholder-dark-300 focus:outline-none focus:border-brand-500 transition-colors pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-300 hover:text-white">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-brand-500 hover:bg-brand-400 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
              {loading ? <><Loader className="w-4 h-4 animate-spin" /> Signing in...</> : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-dark-300 mt-6">
            Demo: enter any email + password to log in
          </p>
        </div>

        <p className="text-center text-sm text-dark-300 mt-4">
          <Link to="/" className="text-brand-400 hover:text-brand-300">← Back to home</Link>
        </p>
      </div>
    </div>
  )
}
