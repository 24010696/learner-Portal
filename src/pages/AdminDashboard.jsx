import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
<<<<<<< HEAD
import DashboardLayout from '../components/DashboardLayout'
import { 
  Users, BookOpen, BarChart3, Upload, Trash2, Eye, 
  CheckCircle, Wrench, AlertCircle, FileText, ClipboardList,
  GraduationCap, Send
} from 'lucide-react'
=======
import LogoutButton from '../components/LogoutBtn'
>>>>>>> a15bc1c88d0089c5bb8e4d539ec0601167e8b267

const SUBJECTS = ['Mathematics (Pure)', 'Mathematics (Lit)', 'Physics', 'Geography']
const GRADES = [10, 11, 12]

export default function AdminDashboard() {
  const { user, profile } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState({
    title: '', type: 'note', grade: '10', subject: SUBJECTS[0], due_date: null, file: null
  })

  useEffect(() => { fetchContent() }, [])

  const fetchContent = async () => {
    setLoading(true)
    try {
      const { data: notes } = await supabase.from('notes').select('*').order('created_at', { ascending: false })
      const { data: assignments } = await supabase.from('assignments').select('*').order('created_at', { ascending: false })
      const merged = [
        ...(notes || []).map(n => ({ ...n, content_type: 'note' })),
        ...(assignments || []).map(a => ({ ...a, content_type: 'assignment' }))
      ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      setItems(merged)
    } finally { setLoading(false) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setSuccess('')
    if (!form.file) return setError('Please select a PDF file.')
    setSubmitting(true)
    try {
      const cleanName = form.file.name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '')
      const filePath = `${form.grade}/${form.subject}/${Date.now()}_${cleanName}`
      const { error: uploadErr } = await supabase.storage.from('content').upload(filePath, form.file, { upsert: false })
      if (uploadErr) throw uploadErr
      const { data: { publicUrl } } = supabase.storage.from('content').getPublicUrl(filePath)
      const tableName = form.type === 'note' ? 'notes' : 'assignments'
      
      const insertData = {
        title: form.title.trim(),
        subject: form.subject,
        grade: Number(form.grade),
        file_url: publicUrl,
        uploaded_by: user.id
      }
      if (form.type === 'assignment' && form.due_date) {
        insertData.due_date = form.due_date
      }
      const { error: dbErr } = await supabase.from(tableName).insert(insertData)
      if (dbErr) throw dbErr
      setSuccess('Content uploaded successfully!')
      setForm({ title: '', type: 'note', grade: '10', subject: SUBJECTS[0], due_date: null, file: null })
      e.target.reset()
      fetchContent()
    } catch (err) { setError(err.message || 'Upload failed') } finally { setSubmitting(false) }
  }

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return
    try {
      await supabase.from(item.content_type === 'note' ? 'notes' : 'assignments').delete().eq('id', item.id)
      setItems(prev => prev.filter(i => i.id !== item.id))
      setSuccess('Content deleted successfully.')
    } catch (err) { setError('Delete failed') }
  }

  if (loading) return (
    <DashboardLayout>
      <div className="p-8 text-center text-gray-500">Loading dashboard...</div>
    </DashboardLayout>
  )

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Manage content, grade submissions, and track learner progress.</p>
      </div>

      <AdminAnalytics />

      {/* Upload Form */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Upload className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">Upload Content</h2>
        </div>
        
        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2"><AlertCircle className="w-4 h-4" />{error}</div>}
        {success && <div className="mb-4 p-3 bg-green-50 text-green-700 text-sm rounded-lg flex items-center gap-2"><CheckCircle className="w-4 h-4" />{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input type="text" placeholder="Content Title" required className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <select className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              <option value="note">Study Note</option>
              <option value="assignment">Assignment</option>
            </select>
            <select className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })}>
              {GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
            </select>
            <select className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}>
              {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <input type="datetime-local" className="p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setForm({ ...form, due_date: e.target.value ? new Date(e.target.value).toISOString() : null })} />
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">PDF File</label>
            <input type="file" accept=".pdf" required className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" onChange={e => setForm({ ...form, file: e.target.files[0] })} />
          </div>
          
          <button type="submit" disabled={submitting} className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition flex items-center gap-2">
            <Upload className="w-4 h-4" />
            {submitting ? 'Uploading...' : 'Upload Content'}
          </button>
        </form>
      </div>

      {/* Content List */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Uploaded Content</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Title</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Details</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.length === 0 ? (
                <tr><td colSpan="4" className="p-8 text-center text-gray-500">No content uploaded yet.</td></tr>
              ) : items.map(item => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium text-gray-900">{item.title}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${
                      item.content_type === 'note' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {item.content_type === 'note' ? <BookOpen className="w-3.5 h-3.5" /> : <ClipboardList className="w-3.5 h-3.5" />}
                      {item.content_type === 'note' ? 'Note' : 'Assignment'}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-600">Grade {item.grade} • {item.subject}</td>
                  <td className="p-4 flex justify-end gap-2">
                    <a href={item.file_url} target="_blank" rel="noopener noreferrer" className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition">
                      <Eye className="w-4 h-4" />
                    </a>
                    <button onClick={() => handleDelete(item)} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grading Section */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm mb-8">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <h2 className="text-lg font-semibold text-gray-900">Grade Submissions</h2>
        </div>
        <SimpleGrading />
      </div>

      {/* Fix Student Profile Tool */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Wrench className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Fix Student Profile</h2>
        </div>
        <FixStudentProfile />
      </div>
    </DashboardLayout>
  )
}

// 📊 Analytics Component
function AdminAnalytics() {
  const [stats, setStats] = useState({ total: 0, subjects: {}, loading: true })

  useEffect(() => {
    const fetchStats = async () => {
      const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student')
      const { data } = await supabase.from('profiles').select('subjects').eq('role', 'student')
      const counts = {}
      data?.forEach(p => p.subjects?.forEach(s => { counts[s] = (counts[s] || 0) + 1 }))
      setStats({ total: count || 0, subjects: counts, loading: false })
    }
    fetchStats()
  }, [])

  if (stats.loading) return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      {[1,2,3].map(i => <div key={i} className="bg-gray-100 h-24 rounded-xl animate-pulse"></div>)}
    </div>
  )

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-blue-50 rounded-lg"><Users className="w-5 h-5 text-blue-600" /></div>
        </div>
        <p className="text-sm text-gray-500">Registered Learners</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
      </div>
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-green-50 rounded-lg"><BookOpen className="w-5 h-5 text-green-600" /></div>
        </div>
        <p className="text-sm text-gray-500">Most Enrolled Subject</p>
        <p className="text-2xl font-bold text-gray-900 mt-1 truncate">{Object.entries(stats.subjects).sort((a,b) => b[1]-a[1])[0]?.[0] || '—'}</p>
      </div>
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-purple-50 rounded-lg"><BarChart3 className="w-5 h-5 text-purple-600" /></div>
        </div>
        <p className="text-sm text-gray-500">Subject Breakdown</p>
        <p className="text-sm text-gray-900 mt-1 line-clamp-2">
          {Object.entries(stats.subjects).map(([sub, count]) => `${sub} (${count})`).join(', ') || '—'}
        </p>
      </div>
    </div>
  )
}

// 📝 Grading Component
function SimpleGrading() {
  const { user } = useAuth()
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => { fetchSubmissions() }, [])

  const fetchSubmissions = async () => {
    setLoading(true)
    const { data: subs } = await supabase.from('submissions').select('*').order('submitted_at', { ascending: false })
    if (!subs?.length) { setSubmissions([]); setLoading(false); return }
    const learnerIds = [...new Set(subs.map(s => s.learner_id))]
    const { data: learners } = await supabase.from('profiles').select('id, full_name, subjects').in('id', learnerIds)
    const enriched = subs.map(sub => {
      const learner = learners?.find(l => l.id === sub.learner_id)
      return { ...sub, name: learner?.full_name || 'Unknown', subjects: learner?.subjects || [] }
    })
    setSubmissions(enriched)
    setLoading(false)
  }

  const handleGrade = async (sub, score) => {
    setMessage('')
    const { error } = await supabase.from('marks').upsert({
      learner_id: sub.learner_id, assignment_id: sub.assignment_id,
      score: Number(score), max_score: 100, graded_by: user?.id, graded_at: new Date().toISOString()
    }, { onConflict: 'learner_id,assignment_id' })
    if (error) setMessage('Failed to save grade: ' + error.message)
    else { setMessage('Grade saved successfully!'); fetchSubmissions() }
  }

  if (loading) return <p className="text-gray-500 text-sm">Loading submissions...</p>
  if (submissions.length === 0) return <p className="text-gray-500 text-sm">No submissions to grade yet.</p>

  return (
    <div className="space-y-3">
      {message && <p className={`text-sm p-3 rounded-lg flex items-center gap-2 ${message.includes('Failed') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
        {message.includes('Failed') ? <AlertCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
        {message}
      </p>}
      {submissions.map(sub => (
        <div key={sub.id} className="border border-gray-100 p-4 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 transition">
          <div>
            <p className="font-semibold text-gray-900">{sub.name}</p>
            <p className="text-sm text-gray-500 mt-0.5">{sub.subjects.join(', ') || 'No subjects listed'}</p>
            <p className="text-xs text-gray-400 mt-1">Submitted: {new Date(sub.submitted_at).toLocaleString()}</p>
            <a href={sub.file_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline mt-1 inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> View PDF
            </a>
          </div>
          <div className="flex items-center gap-2">
            <input type="number" min="0" max="100" placeholder="0-100"
              className="w-20 p-2 border border-gray-200 rounded-lg text-center text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              onBlur={e => e.target.value && handleGrade(sub, e.target.value)} />
            <span className="text-xs text-gray-500 font-medium">/ 100</span>
          </div>
        </div>
      ))}
    </div>
  )
}

// 🔧 Fix Student Profile (Admin tool)
function FixStudentProfile() {
  const [email, setEmail] = useState('')
  const [grade, setGrade] = useState('10')
  const [subjects, setSubjects] = useState('Geography')
  const [message, setMessage] = useState('')

  const handleFix = async () => {
    setMessage('')
    const { data: user } = await supabase.from('auth.users').select('id').eq('email', email).single()
    if (!user?.id) return setMessage('User not found with that email.')
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      grade: Number(grade),
      subjects: subjects.split(',').map(s => s.trim())
    })
    if (error) setMessage('Failed: ' + error.message)
    else { setMessage('Profile updated successfully! Student will see changes on next login.'); setEmail('') }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <input type="email" placeholder="student@email.com" className="p-2.5 border border-gray-200 rounded-lg text-sm flex-1 min-w-[200px] focus:ring-2 focus:ring-blue-500 outline-none" value={email} onChange={e => setEmail(e.target.value)} />
        <select className="p-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={grade} onChange={e => setGrade(e.target.value)}>
          {[10,11,12].map(g => <option key={g} value={g}>Grade {g}</option>)}
        </select>
        <input type="text" placeholder="Geography, Physics" className="p-2.5 border border-gray-200 rounded-lg text-sm w-48 focus:ring-2 focus:ring-blue-500 outline-none" value={subjects} onChange={e => setSubjects(e.target.value)} />
        <button onClick={handleFix} className="px-4 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition flex items-center gap-2">
          <Wrench className="w-4 h-4" /> Fix Profile
        </button>
      </div>
      {message && <p className={`text-xs mt-3 flex items-center gap-2 ${message.includes('Failed') || message.includes('not found') ? 'text-red-600' : 'text-green-600'}`}>
        {message.includes('Failed') || message.includes('not found') ? <AlertCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
        {message}
      </p>}
    </div>
  )
}
