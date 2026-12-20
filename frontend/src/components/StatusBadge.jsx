export default function StatusBadge({ status }) {
  const styles = {
    Submitted: 'bg-slate-100 text-slate-700',
    'In Progress': 'bg-amber-50 text-amber-700',
    Resolved: 'bg-green-50 text-green-700'
  }

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] || 'bg-slate-100 text-slate-700'}`}>
      {status}
    </span>
  )
}
