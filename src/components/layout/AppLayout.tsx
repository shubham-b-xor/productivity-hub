import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Archive, BarChart3, CalendarDays, CheckSquare2, ChevronLeft, CircleUserRound, FolderKanban, Goal, LayoutDashboard, Menu, MoreHorizontal, NotebookPen, Search, Settings, Timer, Users, X } from 'lucide-react'
import type { RootState } from '../../app/store/store'
import { setSidebarOpen, setMoreOpen } from '../../app/store/store'
import { useAuth } from '../../features/auth/AuthProvider'

const primary = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/my-day', label: 'My Day', icon: CheckSquare2 },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare2 },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/goals', label: 'Goals', icon: Goal },
]
const secondary = [
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/journal', label: 'Work Journal', icon: NotebookPen },
  { to: '/time', label: 'Time Tracking', icon: Timer },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/archive', label: 'Archive', icon: Archive },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/users', label: 'User Management', icon: Users },
]

export function AppLayout() {
  const dispatch = useDispatch()
  const { sidebarOpen, moreOpen } = useSelector((state: RootState) => state.ui)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileMenu, setMobileMenu] = useState(false)

  async function logout() { await signOut(); navigate('/signin') }

  return (
    <div className="app-shell">
      <aside className={sidebarOpen ? 'sidebar' : 'sidebar collapsed'}>
        <div className="sidebar-brand"><div className="brand-mark"><CheckSquare2 size={20} /></div>{sidebarOpen && <strong>Productivity Hub</strong>}</div>
        <button className="sidebar-collapse" type="button" aria-label="Toggle sidebar" onClick={() => dispatch(setSidebarOpen(!sidebarOpen))}><ChevronLeft size={18} /></button>
        <nav className="side-nav" aria-label="Primary navigation">
          {[...primary, ...secondary].map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}><Icon size={19} /><span>{sidebarOpen ? label : ''}</span></NavLink>)}
        </nav>
        <div className="sidebar-profile">
          <CircleUserRound size={22} /><div>{sidebarOpen && <><strong>{user?.email?.split('@')[0] ?? 'User'}</strong><button type="button" onClick={logout}>Sign out</button></>}</div>
        </div>
      </aside>

      {mobileMenu && <div className="drawer-backdrop" onClick={() => setMobileMenu(false)} />}
      <aside className={mobileMenu ? 'mobile-drawer open' : 'mobile-drawer'}>
        <div className="drawer-head"><strong>Menu</strong><button className="icon-button" type="button" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={20} /></button></div>
        {secondary.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setMobileMenu(false)} className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}><Icon size={19} /><span>{label}</span></NavLink>)}
      </aside>

      <div className="main-column">
        <header className="mobile-header"><button className="icon-button" type="button" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={22} /></button><strong>Productivity Hub</strong><NavLink className="icon-button" to="/search" aria-label="Search"><Search size={20} /></NavLink></header>
        <main className="content"><Outlet /></main>
      </div>

      <nav className="bottom-nav" aria-label="Mobile navigation">
        <NavLink to="/"><LayoutDashboard /><span>Home</span></NavLink>
        <NavLink to="/my-day"><CheckSquare2 /><span>My Day</span></NavLink>
        <NavLink to="/tasks"><CheckSquare2 /><span>Tasks</span></NavLink>
        <NavLink to="/projects"><FolderKanban /><span>Projects</span></NavLink>
        <button type="button" onClick={() => dispatch(setMoreOpen(!moreOpen))}><MoreHorizontal /><span>More</span></button>
      </nav>

      {moreOpen && <><div className="bottom-sheet-backdrop" onClick={() => dispatch(setMoreOpen(false))} /><section className="bottom-sheet" aria-label="More navigation"><div className="sheet-grip" /><h2>More</h2><div className="sheet-grid">{secondary.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={() => dispatch(setMoreOpen(false))}><Icon size={20} /><span>{label}</span></NavLink>)}</div></section></>}
    </div>
  )
}
