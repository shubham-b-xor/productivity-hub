import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pause, Play, Square } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '../../lib/supabase/client'
import { useAuth } from '../auth/AuthProvider'
import { PageHeader } from '../../components/ui/Common'

export function TimeTrackingPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [elapsed, setElapsed] = useState(0)
  const [description, setDescription] = useState('')

  const active = useQuery({
    queryKey: ['active-time', user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('time_entries')
        .select('*')
        .eq('user_id', user!.id)
        .eq('entry_type', 'TIMER')
        .is('end_time', null)
        .order('start_time', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (error) throw error
      return data
    },
  })

  const history = useQuery({
    queryKey: ['time-history', user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('time_entries')
        .select('*')
        .eq('user_id', user!.id)
        .order('start_time', { ascending: false })
        .limit(50)
      if (error) throw error
      return data ?? []
    },
  })

  useEffect(() => {
    if (!active.data) return
    const update = () => {
      setElapsed(Math.max(0, Math.floor((Date.now() - new Date(active.data!.start_time).getTime()) / 1000)))
    }
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [active.data])

  const start = useMutation({
    mutationFn: async () => {
      if (active.data) throw new Error('Stop the active timer first')
      const { error } = await supabase.from('time_entries').insert({
        user_id: user!.id,
        description: description || null,
        start_time: new Date().toISOString(),
        entry_type: 'TIMER',
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['active-time'] })
      queryClient.invalidateQueries({ queryKey: ['time-history'] })
      toast.success('Timer started')
    },
  })

  const stop = useMutation({
    mutationFn: async () => {
      if (!active.data) return
      const end = new Date()
      const seconds = Math.max(1, Math.floor((end.getTime() - new Date(active.data.start_time).getTime()) / 1000))
      const { error } = await supabase
        .from('time_entries')
        .update({ end_time: end.toISOString(), duration_seconds: seconds, description: description || active.data.description })
        .eq('id', active.data.id)
        .eq('user_id', user!.id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['active-time'] })
      queryClient.invalidateQueries({ queryKey: ['time-history'] })
      toast.success('Time entry saved')
      setElapsed(0)
    },
  })

  const hours = Math.floor(elapsed / 3600).toString().padStart(2, '0')
  const minutes = Math.floor((elapsed % 3600) / 60).toString().padStart(2, '0')
  const seconds = (elapsed % 60).toString().padStart(2, '0')

  return (
    <>
      <PageHeader title="Time Tracking" subtitle="Measure focused work without losing state" />
      <section className="timer-card">
        <div className="timer-display">{hours}:{minutes}:{seconds}</div>
        <input aria-label="Timer description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What are you working on?" />
        <div className="timer-actions">
          {active.data ? (
            <button className="button primary" type="button" onClick={() => stop.mutate()}>
              <Square size={18} /> Stop
            </button>
          ) : (
            <button className="button primary" type="button" onClick={() => start.mutate()} disabled={start.isPending}>
              <Play size={18} /> Start
            </button>
          )}
          <button className="button ghost" type="button" disabled><Pause size={18} /> Pause</button>
        </div>
      </section>
      <section className="panel">
        <div className="panel-header"><h2>Recent entries</h2></div>
        <div className="time-list">
          {history.data?.length ? history.data.map((entry) => (
            <article key={entry.id}>
              <div><strong>{entry.description || 'Untitled time entry'}</strong><small>{new Date(entry.start_time).toLocaleString()}</small></div>
              <strong>{entry.duration_seconds ? `${Math.round(entry.duration_seconds / 60)} min` : entry.end_time ? '—' : 'Active'}</strong>
            </article>
          )) : <p className="muted">No time entries yet.</p>}
        </div>
      </section>
    </>
  )
}
