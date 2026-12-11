import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = async (userId) => {
    if (!userId) return null
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, grade, subjects, role')
      .eq('id', userId)
      .maybeSingle()
    return data
  }

  useEffect(() => {
    let mounted = true

    // 1. Check session on load
    supabase.auth.getSession().then(async ({ data: { session }, error }) => {
      if (!mounted) return
      
      // ✅ PERMANENT FIX: If token refresh fails (e.g. Supabase paused), 
      // just clear the user and show the login page instead of a blank screen.
      if (error) {
        console.warn("Session refresh failed (Supabase might be waking up). Clearing stale token.")
        setUser(null)
        setProfile(null)
      } else if (session?.user) {
        setUser(session.user)
        const p = await loadProfile(session.user.id)
        if (mounted) setProfile(p)
      }
      
      if (mounted) setLoading(false)
    })

    // 2. Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return
      
      if (session?.user) {
        setUser(session.user)
        const p = await loadProfile(session.user.id)
        if (mounted) setProfile(p)
      } else {
        setUser(null)
        setProfile(null)
      }
      
      if (mounted) setLoading(false)
    })

    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)