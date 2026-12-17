import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase/client'
import { useAuth } from '../auth/AuthProvider'
import { EmptyState,PageHeader } from '../../components/ui/Common'

export function ArchivePage(){const{user}=useAuth();const query=useQuery({queryKey:['archive',user?.id],enabled:Boolean(user),queryFn:async()=>{const[tasks,projects]=await Promise.all([supabase.from('tasks').select('*').eq('user_id',user!.id).not('archived_at','is',null),supabase.from('projects').select('*').eq('user_id',user!.id).not('archived_at','is',null)]);return{tasks:tasks.data??[],projects:projects.data??[]}}})
return <><PageHeader title="Archive" subtitle="Archived work remains available for reference"/> {query.data?.tasks.length||query.data?.projects.length?<div className="card-grid">{[...query.data.tasks.map(t=>({...t,kind:'Task'})),...query.data.projects.map(p=>({...p,kind:'Project'}))].map(item=><article className="panel" key={item.id}><p className="eyebrow">{item.kind}</p><h2>{item.title||item.name}</h2></article>)}</div>:<EmptyState title="Nothing archived" text="Archived tasks and projects will appear here."/>}</>
}
