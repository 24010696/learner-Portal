import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = async (userId) => {
    if (!userId) return null
    try {
      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, grade, subjects, role')
        .eq('id', userId)
        .maybeSingle()
      return data
    } catch (err) {
      console.error('Profile fetch error:', err)
      return null
    }
  }

  useEffect(() => {
    let mounted = true
    let timeoutId

    // 🛡️ SAFETY NET: Force loading to false after 3 seconds to prevent infinite spinner
    timeoutId = setTimeout(() => {
      if (mounted) setLoading(false)
    }, 3000)

    const initAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (!mounted) return
        
        if (error) {
          console.warn("Session error:", error.message)
          setUser(null)
          setProfile(null)
        } else if (session?.user) {
          setUser(session.user)
          const p = await loadProfile(session.user.id)
          if (mounted) setProfile(p)
        } else {
          setUser(null)
          setProfile(null)
        }
      } catch (err) {
        console.error("Auth init failed:", err)
        setUser(null)
        setProfile(null)
      } finally {
        if (mounted) {
          setLoading(false)
          clearTimeout(timeoutId)
        }
      }
    }

    initAuth()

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

    return () => { 
      mounted = false
      clearTimeout(timeoutId)
      subscription.unsubscribe() 
    }
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-500 text-sm animate-pulse">Loading...</p>
        </div>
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