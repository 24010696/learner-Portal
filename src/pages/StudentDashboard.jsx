import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import LogoutButton from '../components/LogoutButton'

export default function StudentDashboard() {
  const { profile, loading: authLoading } = useAuth()
  const [activeTab, setActiveTab] = useState('all')
  const [content, setContent] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => { fetchContent() }, [])

  const fetchContent = async () => {
    setLoading(true)
    try {
      const grade = profile?.grade || 10
      const subjects = profile?.subjects?.length > 0 ? profile.subjects : ['Geography']

      const { data: notes } = await supabase
        .from('notes')
        .select('*')
        .eq('grade', grade)
        .in('subject', subjects)
        .order('created_at', { ascending: false })

      const { data: assignments } = await supabase
        .from('assignments')
        .select('*')
        .eq('grade', grade)
        .in('subject', subjects)
        .order('created_at', { ascending: false })

      const merged = [
        ...(notes || []).map(n => ({ ...n, type: 'note' })),
        ...(assignments || []).map(a => ({ ...a, type: 'assignment' }))
      ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

      setContent(merged)
    } catch (err) {
      console.error('Failed to fetch content:', err)
    } finally {
      setLoading(false)
    }
  }

  const filtered = activeTab === 'all' ? content : content.filter(c => c.type === activeTab)

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 🟦 Modern Header */}
      <header className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg">
              {profile?.full_name?.charAt(0) || 'S'}
            </div>
            <div>
              <h1 className="font-bold text-gray-800">Welcome back, {profile?.full_name?.split(' ')[0] || 'Learner'}!</h1>
              <p className="text-xs text-gray-500">Grade {profile?.grade} • {profile?.subjects?.join(', ') || 'No subjects'}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* 📊 Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Study Notes', value: content.filter(c => c.type === 'note').length, icon: '📚', bg: 'bg-blue-50', text: 'text-blue-700' },
            { label: 'Assignments', value: content.filter(c => c.type === 'assignment').length, icon: '', bg: 'bg-amber-50', text: 'text-amber-700' },
            { label: 'Subjects', value: profile?.subjects?.length || 0, icon: '', bg: 'bg-purple-50', text: 'text-purple-700' },
            { label: 'Submissions', value: '→', icon: '📤', bg: 'bg-green-50', text: 'text-green-700', action: () => navigate('/submissions') }
          ].map((stat, i) => (
            <button
              key={i}
              onClick={stat.action}
              className={`p-4 rounded-xl ${stat.bg} hover:shadow-md transition-all active:scale-95 text-left`}
            >
              <span className="text-2xl">{stat.icon}</span>
              <p className={`text-2xl font-bold mt-1 ${stat.text}`}>{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            </button>
          ))}
        </div>

        {/* ️ Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
          {['all', 'note', 'assignment'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-full text-sm font-medium capitalize transition-all whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {tab === 'all' ? 'All Content' : `${tab}s`}
            </button>
          ))}
        </div>

        {/* 📦 Content Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white p-5 rounded-xl shadow-sm animate-pulse h-36"></div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200">
            <span className="text-4xl">📭</span>
            <p className="text-gray-600 font-medium mt-3">No {activeTab === 'all' ? 'content' : activeTab + 's'} available yet</p>
            <p className="text-sm text-gray-400 mt-1">Check back soon or contact your teacher.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(item => (
              <div key={item.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all border border-gray-100 overflow-hidden group">
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      item.type === 'note' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {item.type === 'note' ? ' Note' : '📝 Assignment'}
                    </span>
                    <span className="text-xs text-gray-400 font-medium">
                      {new Date(item.created_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  
                  <h3 className="font-bold text-gray-800 mb-2 line-clamp-2 leading-snug">{item.title}</h3>
                  <p className="text-xs text-gray-500 mb-4">{item.subject} • Grade {item.grade}</p>
                  
                  <a
                    href={item.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-gray-50 hover:bg-blue-600 text-gray-700 hover:text-white rounded-lg text-sm font-semibold transition-all group-hover:shadow-md"
                  >
                    <span>📥 View / Download</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}