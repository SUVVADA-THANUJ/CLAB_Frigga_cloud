import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ClipboardList, LayoutDashboard, LogOut, Menu, PlusCircle, Settings, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const isAdmin = user?.role === 'admin'
  const links = isAdmin
    ? [
        { to: '/admin', label: 'Overview', icon: LayoutDashboard },
        { to: '/issues', label: 'All issues', icon: ClipboardList }
      ]
    : [
        { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
        { to: '/issues', label: 'My issues', icon: ClipboardList },
        { to: '/report', label: 'Report issue', icon: PlusCircle }
      ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-canvas">
      <aside className={`fixed inset-y-0 left-0 z-40 w-60 border-r border-line bg-white transition-transform md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Link to="/" className="flex items-center gap-2 font-semibold text-ink">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-sm text-white">CL</span>
            <span>Campus Lab</span>
          </Link>
          <button className="md:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav className="space-y-1 p-3">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2.5 text-[13px] ${isActive ? 'bg-blue-50 font-medium text-primary' : 'text-muted hover:bg-slate-50 hover:text-ink'}`}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {open && <button className="fixed inset-0 z-30 bg-slate-950/20 md:hidden" onClick={() => setOpen(false)} aria-label="Close navigation" />}

      <div className="md:pl-60">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white px-4 md:px-7">
          <button className="md:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-[13px] font-medium text-ink">{user?.name}</p>
              <p className="text-xs text-muted capitalize">{user?.role}</p>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-xs font-medium text-slate-700">
              {user?.name?.charAt(0)?.toUpperCase()}
            </span>
            <button onClick={handleLogout} className="grid h-9 w-9 place-items-center rounded-md text-muted hover:bg-slate-100 hover:text-ink" aria-label="Log out">
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-[1200px] p-4 md:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
