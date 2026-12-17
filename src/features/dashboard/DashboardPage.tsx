import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { useNavigate } from 'react-router-dom'
import { Check, Plus, Target, FolderKanban, NotebookPen, Timer } from 'lucide-react'
import { supabase } from '../../lib/supabase/client'
import { useAuth } from '../auth/AuthProvider'
import { MetricCard, PageHeader } from '../../components/ui/Common'

export function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const today = format(new Date(), 'yyyy-MM-dd')
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', user?.id, today],
    enabled: Boolean(user),
    queryFn: async () => {
      const [tasks, projects, goals, profile] = await Promise.all([
        supabase.from('tasks').select('*').eq('user_id', user!.id).is('archived_at', null),
        supabase.from('projects').select('*').eq('user_id', user!.id).is('archived_at', null),
        supabase.from('goals').select('*').eq('user_id', user!.id),
        supabase.from('profiles').select('name').eq('id', user!.id).maybeSingle(),
      ])
      if (tasks.error) throw tasks.error
      return { tasks: tasks.data ?? [], projects: projects.data ?? [], goals: goals.data ?? [], name: profile.data?.name ?? 'there' }
    },
  })

  const tasks = data?.tasks ?? []
  const completedToday = tasks.filter((task) => task.completed_at?.startsWith(today)).length
  const overdue = tasks.filter((task) => task.due_date && task.due_date < today && task.status !== 'COMPLETED' && task.status !== 'CANCELLED').length
  const pending = tasks.filter((task) => task.status !== 'COMPLETED' && task.status !== 'CANCELLED').length
  const activeProjects = (data?.projects ?? []).filter((project) => project.status === 'ACTIVE').length
  const activeGoals = (data?.goals ?? []).filter((goal) => goal.status === 'IN_PROGRESS' || goal.status === 'NOT_STARTED').length
  const todaysTasks = tasks.filter((task) => task.due_date === today || task.status === 'IN_PROGRESS').slice(0, 6)

  return <>
    <PageHeader title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, ${data?.name ?? 'there'}`} subtitle={format(new Date(), 'EEEE, MMMM d, yyyy')} />
    {isLoading ? <div className="loading-state">Loading dashboard…</div> : <>
      <section className="metric-grid"><MetricCard label="Total tasks" value={tasks.length} /><MetricCard label="Completed today" value={completedToday} accent="#16a34a" /><MetricCard label="Pending" value={pending} /><MetricCard label="Overdue" value={overdue} accent="#dc2626" /><MetricCard label="Active projects" value={activeProjects} /><MetricCard label="Active goals" value={activeGoals} /></section>
      <section className="dashboard-grid">
        <article className="panel"><header className="panel-header"><div><p className="eyebrow">Today</p><h2>Today's tasks</h2></div><button className="icon-button" type="button" onClick={() => navigate('/tasks')} aria-label="Add task"><Plus size={19} /></button></header><div className="task-list compact">{todaysTasks.length ? todaysTasks.map((task) => <button key={task.id} type="button" className="task-row" onClick={() => navigate('/tasks')}><span className={task.status === 'COMPLETED' ? 'task-check done' : 'task-check'}>{task.status === 'COMPLETED' && <Check size={14} />}</span><div><strong>{task.title}</strong><small>{task.priority} · {task.due_time || 'No due time'}</small></div></button>) : <p className="muted">No tasks scheduled for today.</p>}</div></article>
        <article className="panel"><header className="panel-header"><div><p className="eyebrow">Quick actions</p><h2>Create</h2></div></header><div className="quick-actions"><button type="button" onClick={() => navigate('/tasks')}><Plus /><span>Add task</span></button><button type="button" onClick={() => navigate('/projects')}><FolderKanban /><span>Add project</span></button><button type="button" onClick={() => navigate('/goals')}><Target /><span>Add goal</span></button><button type="button" onClick={() => navigate('/journal')}><NotebookPen /><span>Journal</span></button><button type="button" onClick={() => navigate('/time')}><Timer /><span>Start timer</span></button></div></article>
      </section>
      <section className="dashboard-grid"><article className="panel"><h2>Active projects</h2>{(data?.projects ?? []).filter((p) => p.status === 'ACTIVE').slice(0, 5).map((project) => <div className="progress-row" key={project.id}><div><strong>{project.name}</strong><small>{project.status}</small></div><div className="progress-track"><span style={{ width: '35%' }} /></div></div>)}</article><article className="panel"><h2>Goals progress</h2>{(data?.goals ?? []).filter((g) => g.status !== 'COMPLETED').slice(0, 5).map((goal) => { const pct = goal.target_value ? Math.min(100, Math.round((goal.current_value / goal.target_value) * 100)) : 0; return <div className="progress-row" key={goal.id}><div><strong>{goal.title}</strong><small>{pct}% complete</small></div><div className="progress-track"><span style={{ width: `${pct}%` }} /></div></div> })}</article></section>
    </>}
  </>
}
