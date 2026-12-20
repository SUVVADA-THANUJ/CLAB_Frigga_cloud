import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'

export default function IssueDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [issue, setIssue] = useState(null)
  const [status, setStatus] = useState('')
  const [resolutionNote, setResolutionNote] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get(`/issues/${id}`)
      .then(({ data }) => {
        setIssue(data.data)
        setStatus(data.data.status)
        setResolutionNote(data.data.resolutionNote || '')
      })
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load issue'))
  }, [id])

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const { data } = await api.patch(`/issues/${id}/status`, { status, resolutionNote })
      setIssue(data.data)
      setMessage('Issue updated successfully')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update the issue')
    } finally {
      setSaving(false)
    }
  }

  if (error && !issue) return <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
  if (!issue) return <div className="py-10 text-center text-muted">Loading issue...</div>

  return (
    <div>
      <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-2 text-[13px] text-muted hover:text-ink"><ArrowLeft size={16} /> Back</button>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-semibold">{issue.title}</h1>
          <p className="mt-1 text-[13px] text-muted">Issue ID {issue._id}</p>
        </div>
        <StatusBadge status={issue.status} />
      </div>

      {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      {message && <div className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{message}</div>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-lg border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-base font-semibold">Issue details</h2>
          </div>
          <div className="p-5">
            <dl className="grid gap-5 sm:grid-cols-2">
              <div><dt className="text-xs text-muted">Category</dt><dd className="mt-1 font-medium">{issue.category}</dd></div>
              <div><dt className="text-xs text-muted">Laboratory location</dt><dd className="mt-1 font-medium">{issue.location}</dd></div>
              <div><dt className="text-xs text-muted">Reported by</dt><dd className="mt-1 font-medium">{issue.reportedBy?.name}</dd></div>
              <div><dt className="text-xs text-muted">Reported date</dt><dd className="mt-1 font-medium">{new Date(issue.createdAt).toLocaleString()}</dd></div>
              <div><dt className="text-xs text-muted">Last updated</dt><dd className="mt-1 font-medium">{new Date(issue.updatedAt).toLocaleString()}</dd></div>
              <div><dt className="text-xs text-muted">Current status</dt><dd className="mt-1"><StatusBadge status={issue.status} /></dd></div>
            </dl>
            <div className="mt-6 border-t border-line pt-5">
              <p className="mb-2 text-xs text-muted">Description</p>
              <p className="whitespace-pre-wrap leading-6 text-ink">{issue.description}</p>
            </div>
          </div>
        </section>

        {user?.role === 'admin' ? (
          <form onSubmit={save} className="h-fit rounded-lg border border-line bg-white p-5">
            <h2 className="mb-4 text-base font-semibold">Update issue</h2>
            <label className="block text-[13px] font-medium">Status
              <select value={status} onChange={(event) => setStatus(event.target.value)} className="mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 outline-none focus:border-primary">
                <option>Submitted</option>
                <option>In Progress</option>
                <option>Resolved</option>
              </select>
            </label>
            <label className="mt-4 block text-[13px] font-medium">Resolution note
              <textarea rows={5} maxLength={2000} value={resolutionNote} onChange={(event) => setResolutionNote(event.target.value)} className="mt-1.5 w-full resize-y rounded-md border border-line px-3 py-2.5 outline-none focus:border-primary" placeholder="Describe the action taken or resolution..." />
            </label>
            <button disabled={saving} className="mt-4 w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">{saving ? 'Saving...' : 'Save updates'}</button>
          </form>
        ) : (
          <section className="h-fit rounded-lg border border-line bg-white">
            <div className="border-b border-line px-5 py-4"><h2 className="text-base font-semibold">Resolution</h2></div>
            <div className="p-5">
              {issue.resolutionNote ? <p className="whitespace-pre-wrap text-[13px] leading-6">{issue.resolutionNote}</p> : <p className="text-[13px] text-muted">No resolution note has been added yet.</p>}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
