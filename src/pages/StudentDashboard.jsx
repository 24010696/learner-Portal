import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
<<<<<<< HEAD
import DashboardLayout from '../components/DashboardLayout'
import { 
  BookOpen, 
  ClipboardList, 
  GraduationCap, 
  Send, 
  FileText, 
  Download, 
  Calendar,
  Search
} from 'lucide-react'
=======
import LogoutButton from '../components/LogoutBtn'
>>>>>>> a15bc1c88d0089c5bb8e4d539ec0601167e8b267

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
  const notesCount = content.filter(c => c.type === 'note').length
  const assignmentsCount = content.filter(c => c.type === 'assignment').length

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <DashboardLayout>
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {profile?.full_name?.split(' ')[0] || 'Learner'}!</h1>
        <p className="text-gray-500 mt-1">Here's what's happening with your studies today.</p>
      </div>

      {/* 📊 Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-50 rounded-lg"><BookOpen className="w-5 h-5 text-blue-600" /></div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{notesCount}</p>
          <p className="text-xs text-gray-500 mt-1">Study Notes</p>
        </div>
        
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-amber-50 rounded-lg"><ClipboardList className="w-5 h-5 text-amber-600" /></div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{assignmentsCount}</p>
          <p className="text-xs text-gray-500 mt-1">Assignments</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-50 rounded-lg"><GraduationCap className="w-5 h-5 text-purple-600" /></div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{profile?.subjects?.length || 0}</p>
          <p className="text-xs text-gray-500 mt-1">Subjects</p>
        </div>

        <button 
          onClick={() => navigate('/submissions')}
          className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all text-left w-full"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-50 rounded-lg"><Send className="w-5 h-5 text-green-600" /></div>
          </div>
          <p className="text-2xl font-bold text-gray-900">View</p>
          <p className="text-xs text-gray-500 mt-1">Submissions</p>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {['all', 'note', 'assignment'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium capitalize transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === tab
                ? 'bg-blue-600 text-white shadow-md shadow-blue-100'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            {tab === 'all' ? <Search className="w-4 h-4" /> : tab === 'note' ? <BookOpen className="w-4 h-4" /> : <ClipboardList className="w-4 h-4" />}
            {tab === 'all' ? 'All Content' : `${tab}s`}
          </button>
        ))}
      </div>

      {/* 📦 Content Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-white p-5 rounded-xl border border-gray-100 animate-pulse h-40"></div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200">
          <div className="w-16 h-16 mx-auto bg-gray-50 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-900 font-medium">No {activeTab === 'all' ? 'content' : activeTab + 's'} available yet</p>
          <p className="text-sm text-gray-500 mt-1">Check back soon or contact your teacher.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(item => (
            <div key={item.id} className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col">
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${
                    item.type === 'note' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {item.type === 'note' ? <BookOpen className="w-3.5 h-3.5" /> : <ClipboardList className="w-3.5 h-3.5" />}
                    {item.type === 'note' ? 'Note' : 'Assignment'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(item.created_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
                
                <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 leading-snug">{item.title}</h3>
                <p className="text-xs text-gray-500 mb-4">{item.subject} • Grade {item.grade}</p>
                
                <a
                  href={item.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto flex items-center justify-center gap-2 w-full py-2.5 bg-gray-50 hover:bg-blue-600 text-gray-700 hover:text-white rounded-lg text-sm font-semibold transition-all border border-gray-100 hover:border-blue-600"
                >
                  <Download className="w-4 h-4" />
                  View / Download
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}
