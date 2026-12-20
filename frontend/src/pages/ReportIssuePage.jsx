import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

const categories = ['Computer / Hardware', 'Software', 'Internet / Network', 'Projector / Display', 'Electrical', 'Laboratory Equipment', 'Other']

export default function ReportIssuePage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', category: '', location: '', description: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { data } = await api.post('/issues', form)
      navigate(`/issues/${data.data._id}`)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to submit the issue')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-[24px] font-semibold">Report an issue</h1>
        <p className="mt-1 text-[13px] text-muted">Provide clear details so the campus team can resolve it quickly.</p>
      </div>
      <form onSubmit={submit} className="max-w-3xl rounded-lg border border-line bg-white p-5 md:p-6">
        {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <div className="grid gap-5 md:grid-cols-2">
          <label className="text-[13px] font-medium">Issue title
            <input required maxLength={120} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-1.5 w-full rounded-md border border-line px-3 py-2.5 outline-none focus:border-primary" placeholder="e.g. Computer does not start" />
          </label>
          <label className="text-[13px] font-medium">Category
            <select required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2.5 outline-none focus:border-primary">
              <option value="">Select category</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
        </div>
        <label className="mt-5 block text-[13px] font-medium">Laboratory or room number
          <input required maxLength={100} value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} className="mt-1.5 w-full rounded-md border border-line px-3 py-2.5 outline-none focus:border-primary" placeholder="e.g. Lab 3 - Block B" />
        </label>
        <label className="mt-5 block text-[13px] font-medium">Detailed description
          <textarea required maxLength={2000} rows={6} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-1.5 w-full resize-y rounded-md border border-line px-3 py-2.5 outline-none focus:border-primary" placeholder="Describe the problem, equipment, and when it started..." />
        </label>
        <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
          <button type="button" onClick={() => navigate(-1)} className="rounded-md border border-line px-4 py-2.5 text-sm font-medium text-muted">Cancel</button>
          <button disabled={submitting} className="rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">{submitting ? 'Submitting...' : 'Submit issue'}</button>
        </div>
      </form>
    </div>
  )
}
