/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Save } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '../../lib/supabase/client'
import { useAuth } from '../auth/AuthProvider'
import { PageHeader } from '../../components/ui/Common'

export function JournalPage(){const {user}=useAuth();const qc=useQueryClient();const today=new Date().toISOString().slice(0,10);const[saveState,setSaveState]=useState<'saved'|'saving'|'error'>('saved');const[entry,setEntry]=useState({title:'',work_summary:'',accomplishments:'',challenges:'',blockers:'',learnings:'',tomorrow_plan:'',mood:''})
const query=useQuery({queryKey:['journal',user?.id,today],enabled:Boolean(user),queryFn:async()=>{const{data,error}=await supabase.from('daily_journal').select('*').eq('user_id',user!.id).eq('entry_date',today).maybeSingle();if(error)throw error;return data}})
useEffect(()=>{if(query.data)setEntry({title:query.data.title||'',work_summary:query.data.work_summary||'',accomplishments:query.data.accomplishments||'',challenges:query.data.challenges||'',blockers:query.data.blockers||'',learnings:query.data.learnings||'',tomorrow_plan:query.data.tomorrow_plan||'',mood:query.data.mood||''})},[query.data])
const save=useMutation({mutationFn:async()=>{setSaveState('saving');const{error}=await supabase.from('daily_journal').upsert({user_id:user!.id,entry_date:today,...entry},{onConflict:'user_id,entry_date'});if(error)throw error},onSuccess:()=>{setSaveState('saved');qc.invalidateQueries({queryKey:['journal']})},onError:(error)=>{setSaveState('error');toast.error(error instanceof Error?error.message:'Unable to save journal')}})
useEffect(()=>{if(!user||query.isLoading)return;const timer=window.setTimeout(()=>save.mutate(),1200);return()=>window.clearTimeout(timer)},[entry,user,query.isLoading])
function update(field:keyof typeof entry,value:string){setEntry(prev=>({...prev,[field]:value}))}
return <><PageHeader title="Daily work journal" subtitle={today} action={<span className={`save-state ${saveState}`}><Save size={16}/> {saveState==='saving'?'Saving…':saveState==='error'?'Save error':'Saved'}</span>}/>{query.isLoading?<div className="loading-state">Loading journal…</div>:<div className="journal-layout"><aside className="journal-aside"><strong>Today</strong><p>{today}</p><label>Mood<select value={entry.mood} onChange={e=>update('mood',e.target.value)}><option value="">Not set</option><option>Great</option><option>Good</option><option>Okay</option><option>Challenging</option></select></label></aside><section className="journal-editor"><label>Title<input value={entry.title} onChange={e=>update('title',e.target.value)} placeholder="A short title for today"/></label>{[
['work_summary','What did I work on today?'],['accomplishments','What did I accomplish?'],['challenges','What challenges did I face?'],['blockers','What is still pending or blocked?'],['learnings','What did I learn?'],['tomorrow_plan','What should I focus on tomorrow?']
].map(([field,label])=>{const key=field as keyof typeof entry;return <label key={field}>{label}<textarea value={entry[key]} onChange={e=>update(key,e.target.value)} rows={4}/></label>})}</section></div>}</>
}
