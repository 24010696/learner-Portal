import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import { 
  BookOpen, ClipboardList, GraduationCap, Send, FileText, Download, 
  Calendar, Search, PieChart as PieIcon, Clock, AlertCircle
} from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

const PIE_COLORS = ['#3b82f6', '#f59e0b']

export default function StudentDashboard() {
  const { profile, loading: authLoading } = useAuth()
  const [activeTab, setActiveTab] = useState('all')
  const [content, setContent] = useState([])
  const [loading, setLoading] = useState(true)
  const [deadlines, setDeadlines] = useState([])
  const navigate = useNavigate()

  useEffect(() => { fetchContent() }, [])

  const fetchContent = async () => {
    setLoading(true)
    try {
      const grade = profile?.grade || 10
      const subjects = profile?.subjects?.length > 0 ? profile.subjects : ['Geography']
      
      const { data: notes } = await supabase
        .from('notes').select('*').eq('grade', grade).in('subject', subjects)
        .order('created_at', { ascending: false })
      
      const { data: assignments } = await supabase
        .from('assignments').select('*').eq('grade', grade).in('subject', subjects)
        .order('created_at', { ascending: false })

      const merged = [
        ...(notes || []).map(n => ({ ...n, type: 'note' })),
        ...(assignments || []).map(a => ({ ...a, type: 'assignment' }))
      ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

      setContent(merged)

      // 📅 Fetch upcoming deadlines (assignments with due_date in the future)
      const now = new Date().toISOString()
      const { data: upcoming } = await supabase
        .from('assignments')
        .select('*')
        .eq('grade', grade)
        .in('subject', subjects)
        .gte('due_date', now)
        .order('due_date', { ascending: true })
        .limit(5)
      
      setDeadlines(upcoming || [])
    } catch (err) {
      console.error('Failed to fetch content:', err)
    } finally {
      setLoading(false)
    }
  }

  const filtered = activeTab === 'all' ? content : content.filter(c => c.type === activeTab)
  const notesCount = content.filter(c => c.type === 'note').length
  const assignmentsCount = content.filter(c => c.type === 'assignment').length

  const pieData = [
    { name: 'Study Notes', value: notesCount },
    { name: 'Assignments', value: assignmentsCount }
  ]

  // Helper to calculate days until deadline
  const getDaysUntil = (dueDate) => {
    const now = new Date()
    const due = new Date(dueDate)
    const diff = Math.ceil((due - now) / (1000 * 60 * 60 * 24))
    return diff
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {profile?.full_name?.split(' ')[0] || 'Learner'}!</h1>
        <p className="text-gray-500 mt-1">Here's what's happening with your studies today.</p>
      </div>

      {/* 📊 Quick Stats & Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Stats Column */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <div className="p-2 bg-blue-50 rounded-lg w-fit mb-2"><BookOpen className="w-5 h-5 text-blue-600" /></div>
            <p className="text-2xl font-bold text-gray-900">{notesCount}</p>
            <p className="text-xs text-gray-500 mt-1">Study Notes</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <div className="p-2 bg-amber-50 rounded-lg w-fit mb-2"><ClipboardList className="w-5 h-5 text-amber-600" /></div>
            <p className="text-2xl font-bold text-gray-900">{assignmentsCount}</p>
            <p className="text-xs text-gray-500 mt-1">Assignments</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <div className="p-2 bg-purple-50 rounded-lg w-fit mb-2"><GraduationCap className="w-5 h-5 text-purple-600" /></div>
            <p className="text-2xl font-bold text-gray-900">{profile?.subjects?.length || 0}</p>
            <p className="text-xs text-gray-500 mt-1">Subjects</p>
          </div>
          <button onClick={() => navigate('/submissions')} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all text-left w-full">
            <div className="p-2 bg-green-50 rounded-lg w-fit mb-2"><Send className="w-5 h-5 text-green-600" /></div>
            <p className="text-2xl font-bold text-gray-900">View</p>
            <p className="text-xs text-gray-500 mt-1">Submissions</p>
          </button>
        </div>

        {/* 🥧 Pie Chart Column */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-2">
            <PieIcon className="w-4 h-4 text-gray-500" />
            <h3 className="text-sm font-semibold text-gray-700">Content Breakdown</h3>
          </div>
          <div className="flex-1 min-h-[180px]">
            {notesCount === 0 && assignmentsCount === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">No content yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} innerRadius={40} outerRadius={60} paddingAngle={4} dataKey="value" strokeWidth={0}>
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex justify-center gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Notes ({notesCount})
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Assignments ({assignmentsCount})
            </div>
          </div>
        </div>
      </div>

      {/* 📅 Upcoming Deadlines Widget */}
      {deadlines.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Deadlines</h2>
          </div>
          <div className="space-y-3">
            {deadlines.map(item => {
              const days = getDaysUntil(item.due_date)
              const isUrgent = days <= 2
              return (
                <div key={item.id} className={`flex items-center justify-between p-4 rounded-lg border ${
                  isUrgent ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isUrgent ? 'bg-red-100' : 'bg-blue-100'}`}>
                      {isUrgent ? <AlertCircle className="w-5 h-5 text-red-600" /> : <ClipboardList className="w-5 h-5 text-blue-600" />}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{item.title}</p>
                      <p className="text-xs text-gray-500">{item.subject} • Grade {item.grade}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${isUrgent ? 'text-red-600' : 'text-gray-700'}`}>
                      {days === 0 ? 'Due Today!' : days === 1 ? 'Due Tomorrow' : `Due in ${days} days`}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(item.due_date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {['all', 'note', 'assignment'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium capitalize transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === tab ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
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
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="bg-white p-5 rounded-xl border border-gray-100 animate-pulse h-40"></div>)}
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
                <a href={item.file_url} target="_blank" rel="noopener noreferrer" className="mt-auto flex items-center justify-center gap-2 w-full py-2.5 bg-gray-50 hover:bg-blue-600 text-gray-700 hover:text-white rounded-lg text-sm font-semibold transition-all border border-gray-100 hover:border-blue-600">
                  <Download className="w-4 h-4" /> View / Download
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}