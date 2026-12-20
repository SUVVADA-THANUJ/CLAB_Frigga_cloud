import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'

const statuses = ['Submitted', 'In Progress', 'Resolved']
const categories = ['Computer / Hardware', 'Software', 'Internet / Network', 'Projector / Display', 'Electrical', 'Laboratory Equipment', 'Other']

export default function IssuesPage() {
  const { user } = useAuth()
  const [issues, setIssues] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const params = {}
        if (search) params.search = search
        if (status) params.status = status
        if (category) params.category = category
        const { data } = await api.get('/issues', { params })
        setIssues(data.data)
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load issues')
      } finally {
        setLoading(false)
      }
    }
    const timeout = setTimeout(load, 250)
    return () => clearTimeout(timeout)
  }, [search, status, category])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-[24px] font-semibold">{user?.role === 'admin' ? 'All issues' : 'My issues'}</h1>
        <p className="mt-1 text-[13px] text-muted">{user?.role === 'admin' ? 'Search, filter, and review reported issues.' : 'View the status and resolution of your reports.'}</p>
      </div>

      <div className="mb-4 flex flex-col gap-3 rounded-lg border border-line bg-white p-3 md:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title or location" className="w-full rounded-md border border-line py-2 pl-9 pr-3 outline-none focus:border-primary" />
        </div>
        {user?.role === 'admin' && (
          <>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-md border border-line bg-white px-3 py-2 outline-none">
              <option value="">All statuses</option>
              {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-md border border-line bg-white px-3 py-2 outline-none">
              <option value="">All categories</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </>
        )}
      </div>

      {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      <section className="overflow-hidden rounded-lg border border-line bg-white">
        {loading ? (
          <div className="p-10 text-center text-muted">Loading issues...</div>
        ) : issues.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium">No issues found</p>
            <p className="mt-1 text-xs text-muted">Try changing the filters or reporting a new issue.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-line bg-slate-50 text-xs text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Issue</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                  {user?.role === 'admin' && <th className="px-4 py-3 font-medium">Student</th>}
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {issues.map((issue) => (
                  <tr key={issue._id} className="text-[13px]">
                    <td className="max-w-[260px] px-4 py-3"><Link to={`/issues/${issue._id}`} className="font-medium hover:text-primary">{issue.title}</Link></td>
                    <td className="px-4 py-3 text-muted">{issue.category}</td>
                    <td className="px-4 py-3 text-muted">{issue.location}</td>
                    {user?.role === 'admin' && <td className="px-4 py-3 text-muted">{issue.reportedBy?.name}</td>}
                    <td className="px-4 py-3"><StatusBadge status={issue.status} /></td>
                    <td className="px-4 py-3 text-muted">{new Date(issue.updatedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
