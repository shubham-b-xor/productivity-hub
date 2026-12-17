import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addDays, format, subDays } from 'date-fns'
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '../../lib/supabase/client'
import { useAuth } from '../auth/AuthProvider'
import { EmptyState, Modal, PageHeader } from '../../components/ui/Common'

interface TaskForm { title: string; description: string; priority: 'LOW'|'MEDIUM'|'HIGH'|'CRITICAL'; status: 'TODO'|'IN_PROGRESS'|'BLOCKED'|'COMPLETED'|'CANCELLED'; due_date: string; due_time: string; estimated_minutes: string }

export function TasksPage({ myDay = false }: { myDay?: boolean }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const today = format(new Date(), 'yyyy-MM-dd')
  const [viewDate, setViewDate] = useState(today)
  const [form, setForm] = useState<TaskForm>({ title: '', description: '', priority: 'MEDIUM', status: 'TODO', due_date: today, due_time: '', estimated_minutes: '' })

  const tasksQuery = useQuery({
    queryKey: ['tasks', user?.id, myDay, today, viewDate], enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user!.id)
        .is('archived_at', null)
        .order('created_at', { ascending: false })
      if (error) throw error

      const day = myDay ? today : viewDate
      const { data: assignments, error: assignmentError } = await supabase
        .from('task_day_assignments')
        .select('task_id')
        .eq('user_id', user!.id)
        .eq('assignment_date', day)
      if (assignmentError) throw assignmentError

      const assignedTaskIds = new Set((assignments ?? []).map((assignment) => assignment.task_id))
      return (data ?? []).filter((task) => {
        const isAssigned = assignedTaskIds.has(task.id)
        const isDueOnSelectedDay = task.due_date === day

        if (myDay) {
          const isOverdue = Boolean(task.due_date && task.due_date < today && task.status !== 'COMPLETED' && task.status !== 'CANCELLED')
          const isInProgress = task.status === 'IN_PROGRESS'
          const wasCompletedToday = task.status === 'COMPLETED' && Boolean(task.completed_at?.startsWith(today))
          return isAssigned || isDueOnSelectedDay || isOverdue || isInProgress || wasCompletedToday
        }

        return isAssigned || isDueOnSelectedDay
      })
    },
  })

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = { user_id: user!.id, title: form.title.trim(), description: form.description.trim() || null, priority: form.priority, status: form.status, due_date: form.due_date || null, due_time: form.due_time || null, estimated_minutes: form.estimated_minutes ? Number(form.estimated_minutes) : null }
      const { data: createdTask, error } = await supabase
        .from('tasks')
        .insert(payload)
        .select('id')
        .single()
      if (error) throw error

      const assignmentDate = myDay ? today : form.due_date || viewDate
      if (assignmentDate) {
        const { error: assignmentError } = await supabase
          .from('task_day_assignments')
          .upsert({ user_id: user!.id, task_id: createdTask.id, assignment_date: assignmentDate }, { onConflict: 'user_id,task_id,assignment_date' })
        if (assignmentError) throw assignmentError
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      setOpen(false)
      setForm({ title: '', description: '', priority: 'MEDIUM', status: 'TODO', due_date: myDay ? today : viewDate, due_time: '', estimated_minutes: '' })
      toast.success('Task created')
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Unable to create task'),
  })

  const updateMutation = useMutation({ mutationFn: async (task: { id: string; status: string }) => { const completedAt = task.status === 'COMPLETED' ? new Date().toISOString() : null; const { error } = await supabase.from('tasks').update({ status: task.status, completed_at: completedAt }).eq('id', task.id).eq('user_id', user!.id); if (error) throw error }, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tasks'] }); toast.success('Task updated') } })
  const deleteMutation = useMutation({ mutationFn: async (id: string) => { const { error } = await supabase.from('tasks').delete().eq('id', id).eq('user_id', user!.id); if (error) throw error }, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tasks'] }); setDeleteId(null); toast.success('Task deleted') } })

  function openTaskModal() {
    setForm({ title: '', description: '', priority: 'MEDIUM', status: 'TODO', due_date: myDay ? today : viewDate, due_time: '', estimated_minutes: '' })
    setOpen(true)
  }

  function changeViewDate(nextDate: Date) {
    setViewDate(format(nextDate, 'yyyy-MM-dd'))
  }

  function submit(event: FormEvent) { event.preventDefault(); if (!form.title.trim()) return; saveMutation.mutate() }

  return <>
    <PageHeader title={myDay ? 'My Day' : 'Tasks'} subtitle={myDay ? 'Your focus for today' : 'Plan and manage all your work'} action={<button className="button primary" type="button" onClick={openTaskModal}><Plus size={18} /> Add task</button>} />

    {!myDay && <section className="day-view-toolbar" aria-label="Day-wise task view">
      <button className="icon-button" type="button" aria-label="Previous day" onClick={() => changeViewDate(subDays(new Date(`${viewDate}T12:00:00`), 1))}><ChevronLeft size={19} /></button>
      <div className="day-view-date"><CalendarDays size={18} /><strong>{format(new Date(`${viewDate}T12:00:00`), 'EEEE, MMM d, yyyy')}</strong></div>
      <button className="icon-button" type="button" aria-label="Next day" onClick={() => changeViewDate(addDays(new Date(`${viewDate}T12:00:00`), 1))}><ChevronRight size={19} /></button>
      {viewDate !== today && <button className="button ghost" type="button" onClick={() => setViewDate(today)}>Today</button>}
      <input className="day-picker" type="date" aria-label="Choose task day" value={viewDate} onChange={(event) => setViewDate(event.target.value)} />
    </section>}

    {tasksQuery.isLoading ? <div className="loading-state">Loading tasks…</div> : tasksQuery.data?.length ? <div className="task-table"><div className="task-table-head"><span>Task</span><span>Status</span><span>Due</span><span /></div>{tasksQuery.data.map((task) => <article className="task-table-row" key={task.id}><div className="task-title-cell"><strong>{task.title}</strong>{task.description && <small>{task.description}</small>}</div><select aria-label={`Status for ${task.title}`} value={task.status} onChange={(event) => updateMutation.mutate({ id: task.id, status: event.target.value })}><option value="TODO">To Do</option><option value="IN_PROGRESS">In Progress</option><option value="BLOCKED">Blocked</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option></select><span>{task.due_date || '—'}</span><button className="icon-button danger" type="button" aria-label={`Delete ${task.title}`} onClick={() => setDeleteId(task.id)}><Trash2 size={17} /></button></article>)}</div> : <EmptyState title={myDay ? 'Your day is clear' : 'No tasks for this day'} text={myDay ? 'Add tasks or schedule them for today.' : `No tasks are assigned or due on ${format(new Date(`${viewDate}T12:00:00`), 'MMMM d')}.`} action={<button className="button primary" type="button" onClick={openTaskModal}><Plus size={18} /> Add task</button>} />}

    <Modal title="Add task" open={open} onClose={() => setOpen(false)}><form className="form-stack" onSubmit={submit}><label>Title *<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label><label>Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label><div className="form-grid"><label>Priority<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value as TaskForm['priority'] })}><option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>CRITICAL</option></select></label><label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as TaskForm['status'] })}><option>TODO</option><option>IN_PROGRESS</option><option>BLOCKED</option><option>COMPLETED</option><option>CANCELLED</option></select></label></div><div className="form-grid"><label>Due date<input type="date" value={form.due_date} onChange={(event) => setForm({ ...form, due_date: event.target.value })} /></label><label>Due time<input type="time" value={form.due_time} onChange={(event) => setForm({ ...form, due_time: event.target.value })} /></label></div><label>Estimated minutes<input type="number" min="0" value={form.estimated_minutes} onChange={(event) => setForm({ ...form, estimated_minutes: event.target.value })} /></label><div className="form-actions"><button className="button ghost" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="button primary" type="submit" disabled={saveMutation.isPending}>{saveMutation.isPending ? 'Saving…' : 'Create task'}</button></div></form></Modal>
    <Modal title="Delete task?" open={Boolean(deleteId)} onClose={() => setDeleteId(null)}><p>This action cannot be undone.</p><div className="form-actions"><button className="button ghost" type="button" onClick={() => setDeleteId(null)}>Cancel</button><button className="button danger" type="button" onClick={() => deleteId && deleteMutation.mutate(deleteId)}>Delete</button></div></Modal>
  </>
}
