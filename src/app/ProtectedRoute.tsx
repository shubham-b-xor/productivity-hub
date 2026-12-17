import { Navigate, Outlet } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../features/auth/AuthProvider'
import { supabase } from '../lib/supabase/client'

export function ProtectedRoute(){const{session,loading}=useAuth();const profile=useQuery({queryKey:['profile-active',session?.user.id],enabled:Boolean(session),queryFn:async()=>{const{data,error}=await supabase.from('profiles').select('is_active').eq('id',session!.user.id).maybeSingle();if(error)throw error;return data}})
if(loading||profile.isLoading)return <div className="app-loading">Loading Productivity Hub…</div>;if(!session)return <Navigate to="/signin" replace/>;if(profile.data?.is_active===false)return <div className="app-loading"><h1>Account inactive</h1><p>Contact the application owner.</p></div>;return <Outlet/>}
