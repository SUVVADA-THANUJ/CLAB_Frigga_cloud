import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardCheck, Clock3, CircleAlert, Plus } from 'lucide-react'
import api from '../services/api'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'

export default function DashboardPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [dashboard, setDashboard] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/dashboard/${isAdmin ? 'admin' : 'student'}`)
      .then(({ data }) => setDashboard(data.data))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load dashboard'))
  }, [isAdmin])

  if (error) return <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
  if (!dashboard) return <div className="py-10 text-center text-muted">Loading dashboard...</div>

  const counts = dashboard.counts
  const cards = [
    { label: 'Total issues', value: counts.total, icon: ClipboardCheck },
    { label: 'Submitted', value: counts.submitted, icon: CircleAlert },
    { label: 'In progress', value: counts.inProgress, icon: Clock3 },
    { label: 'Resolved', value: counts.resolved, icon: ClipboardCheck }
  ]

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[24px] font-semibold text-ink">{isAdmin ? 'Issue overview' : 'My dashboard'}</h1>
          <p className="mt-1 text-[13px] text-muted">{isAdmin ? 'Review and manage campus laboratory issues.' : 'Track your submitted laboratory issues.'}</p>
        </div>
        {!isAdmin && <Link to="/report" className="flex items-center gap-2 rounded-md bg-primary px-3.5 py-2.5 text-sm font-medium text-white"><Plus size={17} /> Report issue</Link>}
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-lg border border-line bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs text-muted">{label}</p>
              <Icon size={17} className="text-slate-400" />
            </div>
            <p className="text-2xl font-semibold text-ink">{value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-lg border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
          <h2 className="text-base font-semibold">{isAdmin ? 'Recent issues' : 'Recent reports'}</h2>
          <Link to="/issues" className="flex items-center gap-1 text-xs font-medium text-primary">View all <ArrowRight size={14} /></Link>
        </div>
        {dashboard.recent.length === 0 ? (
          <div className="p-8 text-center text-muted">No issues have been reported yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-line bg-slate-50 text-xs text-muted">
                <tr><th className="px-4 py-3 font-medium">Issue</th><th className="px-4 py-3 font-medium">Location</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Reported</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {dashboard.recent.map((issue) => (
                  <tr key={issue._id} className="text-[13px]">
                    <td className="px-4 py-3"><Link to={`/issues/${issue._id}`} className="font-medium text-ink hover:text-primary">{issue.title}</Link></td>
                    <td className="px-4 py-3 text-muted">{issue.location}</td>
                    <td className="px-4 py-3"><StatusBadge status={issue.status} /></td>
                    <td className="px-4 py-3 text-muted">{new Date(issue.createdAt).toLocaleDateString()}</td>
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
