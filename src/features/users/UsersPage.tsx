import { useState,type FormEvent } from 'react'
import { useMutation,useQuery,useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '../../lib/supabase/client'
import { useAuth } from '../auth/AuthProvider'
import { Modal,PageHeader } from '../../components/ui/Common'

export function UsersPage(){const{session}=useAuth();const qc=useQueryClient();const[open,setOpen]=useState(false);const[name,setName]=useState('');const[email,setEmail]=useState('')
const profile=useQuery({queryKey:['owner-profile',session?.user.id],enabled:Boolean(session),queryFn:async()=>{const{data,error}=await supabase.from('profiles').select('role').eq('id',session!.user.id).maybeSingle();if(error)throw error;return data}})
const users=useQuery({queryKey:['users'],enabled:profile.data?.role==='OWNER',queryFn:async()=>{const{data,error}=await supabase.from('profiles').select('*').order('created_at',{ascending:false});if(error)throw error;return data??[]}})
const toggle=useMutation({mutationFn:async(user:{id:string,is_active:boolean})=>{const{error}=await supabase.from('profiles').update({is_active:!user.is_active}).eq('id',user.id);if(error)throw error},onSuccess:()=>{qc.invalidateQueries({queryKey:['users']});toast.success('Account status updated')}})
const invite=useMutation({mutationFn:async()=>{const{data,error}=await supabase.functions.invoke('invite-user',{body:{name,email}});if(error)throw error;if(data?.error)throw new Error(data.error)},onSuccess:()=>{setOpen(false);setName('');setEmail('');toast.success('Invitation sent')}})
function submit(e:FormEvent){e.preventDefault();invite.mutate()}
if(profile.isLoading)return <div className="loading-state">Checking access…</div>;if(profile.data?.role!=='OWNER')return <><PageHeader title="User Management"/><div className="notice"><strong>Owner access required</strong><p>Only application owners can manage accounts.</p></div></>
return <><PageHeader title="User Management" subtitle="Owner-controlled accounts" action={<button className="button primary" type="button" onClick={()=>setOpen(true)}><Plus size={18}/> Add user</button>}/><div className="task-table"><div className="task-table-head"><span>Name</span><span>Email</span><span>Status</span><span>Created</span><span/></div>{users.data?.map(user=><article className="task-table-row" key={user.id}><strong>{user.name}</strong><span>{user.email}</span><span>{user.is_active?'Active':'Inactive'}</span><span>{new Date(user.created_at).toLocaleDateString()}</span><button className="button ghost" type="button" onClick={()=>toggle.mutate(user)}>{user.is_active?'Deactivate':'Activate'}</button></article>)}</div><Modal title="Invite or add user" open={open} onClose={()=>setOpen(false)}><form className="form-stack" onSubmit={submit}><label>Name<input value={name} onChange={e=>setName(e.target.value)} required/></label><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>{invite.error&&<p className="form-error" role="alert">{invite.error instanceof Error?invite.error.message:'Unable to invite user'}</p>}<div className="form-actions"><button className="button ghost" type="button" onClick={()=>setOpen(false)}>Cancel</button><button className="button primary" type="submit" disabled={invite.isPending}>Send invitation</button></div></form></Modal></>
}
