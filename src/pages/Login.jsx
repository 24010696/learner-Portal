import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { user, profile, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [btnLoading, setBtnLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (user && profile && !loading) {
      navigate(profile.role === 'admin' ? '/admin' : '/student', { replace: true })
    }
  }, [user, profile, loading, navigate])

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setBtnLoading(true)

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBtnLoading(false)

    if (error) setError(error.message)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-blue-600 p-6 text-center">
          <div className="w-24 h-24 mx-auto mb-4 bg-white/20 backdrop-blur-sm rounded-2xl p-3 shadow-lg">
            <img src="/logo.png" alt="Logo" className="w-full h-full object-contain drop-shadow-md" />
          </div>
          <h1 className="text-2xl font-bold text-white">Limpopo Extra Lessons</h1>
          <p className="text-blue-100 text-sm mt-1">Learn. Submit. Succeed.</p>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-4">
          {error && <p className="bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-200">{error}</p>}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              placeholder="you@example.com" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              placeholder="••••••••" />
          </div>

          <button type="submit" disabled={btnLoading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-md active:scale-[0.98]">
            {btnLoading ? 'Signing in...' : 'Log In'}
          </button>

          <div className="text-center text-sm text-gray-600 mt-4">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 font-medium hover:underline">Register here</Link>
          </div>
        </form>

        <div className="bg-gray-50 p-4 text-center text-xs text-gray-500 border-t">
          © {new Date().getFullYear()} Limpopo Extra Lessons. All rights reserved.
        </div>
      </div>
    </div>
  )
}