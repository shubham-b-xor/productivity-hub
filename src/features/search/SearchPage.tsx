/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase/client'
import { useAuth } from '../auth/AuthProvider'
import { PageHeader } from '../../components/ui/Common'

export function SearchPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [term, setTerm] = useState('')
  const [results, setResults] = useState<Array<{ id: string; title: string; type: string; path: string }>>([])
  useEffect(() => {
    if (!user || term.trim().length < 2) {
      setResults([])
      return
    }
    const timer = window.setTimeout(async () => {
      const pattern = `%${term.trim()}%`
      const [tasks, projects, goals, journal] = await Promise.all([
        supabase.from('tasks').select('id,title').eq('user_id', user.id).ilike('title', pattern).limit(10),
        supabase.from('projects').select('id,name').eq('user_id', user.id).ilike('name', pattern).limit(10),
        supabase.from('goals').select('id,title').eq('user_id', user.id).ilike('title', pattern).limit(10),
        supabase.from('daily_journal').select('id,title').eq('user_id', user.id).ilike('title', pattern).limit(10),
      ])
      setResults([
        ...(tasks.data?.map(i => ({ id: i.id, title: i.title, type: 'Task', path: '/tasks' })) ?? []),
        ...(projects.data?.map(i => ({ id: i.id, title: i.name, type: 'Project', path: '/projects' })) ?? []),
        ...(goals.data?.map(i => ({ id: i.id, title: i.title, type: 'Goal', path: '/goals' })) ?? []),
        ...(journal.data?.map(i => ({ id: i.id, title: i.title || 'Journal entry', type: 'Journal', path: '/journal' })) ?? []),
      ])
    }, 300)
    return () => window.clearTimeout(timer)
  }, [term, user])
  const grouped = useMemo(() => {
    const result: Record<string, typeof results> = {}
    results.forEach(item => {
      result[item.type] = [...(result[item.type] ?? []), item]
    })
    return result
  }, [results])
  return (
    <>
      <PageHeader title="Search" subtitle="Find work across your Productivity Hub" />
      <div className="search-box">
        <Search size={20} />
        <input
          autoFocus
          value={term}
          onChange={e => setTerm(e.target.value)}
          placeholder="Search tasks, projects, goals, or journal…"
        />
      </div>
      {term.trim().length < 2 ? (
        <p className="muted search-hint">Enter at least two characters.</p>
      ) : (
        Object.entries(grouped).map(([type, items]) => (
          <section className="search-group" key={type}>
            <h2>{type}</h2>
            {items.map(item => {
              const index = item.title.toLowerCase().indexOf(term.toLowerCase())
              return (
                <button type="button" key={`${item.type}-${item.id}`} onClick={() => navigate(item.path)}>
                  {index >= 0 ? (
                    <>
                      <span>{item.title.slice(0, index)}</span>
                      <mark>{item.title.slice(index, index + term.length)}</mark>
                      <span>{item.title.slice(index + term.length)}</span>
                    </>
                  ) : (
                    item.title
                  )}
                </button>
              )
            })}
          </section>
        ))
      )}
    </>
  )
}
