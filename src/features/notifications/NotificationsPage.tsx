import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase/client'
import { useAuth } from '../auth/AuthProvider'
import { EmptyState, PageHeader } from '../../components/ui/Common'

export function NotificationsPage() {
  const { user } = useAuth()
  const query = useQuery({
    queryKey: ['notifications', user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(50)
      if (error) throw error
      return data ?? []
    },
  })

  return (
    <>
      <PageHeader title="Notifications" />
      <section className="panel">
        {query.data?.length ? (
          query.data.map((note) => (
            <article className="notification-row" key={note.id}>
              <div className={note.is_read ? 'dot' : 'dot unread'} />
              <div>
                <strong>{note.title}</strong>
                <p>{note.message || ''}</p>
                <small>{new Date(note.created_at).toLocaleString()}</small>
              </div>
            </article>
          ))
        ) : (
          <EmptyState title="You're all caught up" text="No in-app notifications." />
        )}
      </section>
    </>
  )
}
