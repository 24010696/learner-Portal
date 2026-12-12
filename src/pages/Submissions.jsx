import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import toast from 'react-hot-toast'
import { 
  Upload, FileText, CheckCircle, Clock, AlertCircle, Eye, Loader2
} from 'lucide-react'

export default function Submissions() {
  const { user, profile } = useAuth()
  const [assignments, setAssignments] = useState([])
  const [mySubmissions, setMySubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [file, setFile] = useState(null)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const grade = profile?.grade || 10
      const subjects = profile?.subjects?.length > 0 ? profile.subjects : ['Geography']

      // Fetch assignments
      const { data: assignmentsData } = await supabase
        .from('assignments')
        .select('*')
        .eq('grade', grade)
        .in('subject', subjects)
        .order('due_date', { ascending: true })

      setAssignments(assignmentsData || [])

      // Fetch my submissions
      const { data: subsData } = await supabase
        .from('submissions')
        .select('*')
        .eq('learner_id', user.id)
        .order('submitted_at', { ascending: false })

      setMySubmissions(subsData || [])
    } catch (err) {
      console.error('Failed to fetch data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) return toast.error('Please select a PDF file.')
    if (!selectedAssignment) return toast.error('Please select an assignment.')

    setUploading(true)
    const loadingToast = toast.loading('Uploading submission...')

    try {
      const cleanName = file.name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '')
      const filePath = `submissions/${user.id}/${selectedAssignment.id}/${Date.now()}_${cleanName}`
      
      const { error: uploadErr } = await supabase.storage
        .from('content')
        .upload(filePath, file, { upsert: false })

      if (uploadErr) throw uploadErr

      const { data: { publicUrl } } = supabase.storage.from('content').getPublicUrl(filePath)

      const { error: dbErr } = await supabase.from('submissions').insert({
        learner_id: user.id,
        assignment_id: selectedAssignment.id,
        file_url: publicUrl,
        submitted_at: new Date().toISOString()
      })

      if (dbErr) throw dbErr

      toast.success('Submission uploaded successfully!', { id: loadingToast })
      setFile(null)
      setSelectedAssignment(null)
      e.target.reset()
      fetchData()
    } catch (err) {
      toast.error(err.message || 'Upload failed', { id: loadingToast })
    } finally {
      setUploading(false)
    }
  }

  // Check if assignment already submitted
  const hasSubmitted = (assignmentId) => {
    return mySubmissions.some(sub => sub.assignment_id === assignmentId)
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-8 text-center text-gray-500">Loading submissions...</div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Submissions</h1>
        <p className="text-gray-500 mt-1">Upload your assignments and track your submission history.</p>
      </div>

      {/* 📤 Upload New Submission */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Upload className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">Submit Assignment</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Select Assignment</label>
            <select
              required
              value={selectedAssignment?.id || ''}
              onChange={e => {
                const assignment = assignments.find(a => a.id === e.target.value)
                setSelectedAssignment(assignment)
              }}
              className="w-full p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Choose an assignment...</option>
              {assignments.filter(a => !hasSubmitted(a.id)).map(a => (
                <option key={a.id} value={a.id}>
                  {a.title} ({a.subject}) {a.due_date ? `- Due: ${new Date(a.due_date).toLocaleDateString()}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Upload PDF</label>
            <input
              type="file"
              accept=".pdf"
              required
              onChange={e => setFile(e.target.files[0])}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition flex items-center gap-2"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {uploading ? 'Uploading...' : 'Submit Assignment'}
          </button>
        </form>
      </div>

      {/* 📋 Submission History */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Submission History</h2>
        </div>

        {mySubmissions.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <FileText className="w-12 h-12 mx-auto text-gray-300 mb-2" />
            <p>No submissions yet. Upload your first assignment above!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {mySubmissions.map(sub => {
              const assignment = assignments.find(a => a.id === sub.assignment_id)
              return (
                <div key={sub.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{assignment?.title || 'Unknown Assignment'}</p>
                      <p className="text-sm text-gray-500 mt-0.5">{assignment?.subject} • Grade {assignment?.grade}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Submitted: {new Date(sub.submitted_at).toLocaleString()}
                      </p>
                    </div>
                    <a
                      href={sub.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <Eye className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}