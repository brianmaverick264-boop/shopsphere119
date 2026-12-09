import {createClient} from '@/lib/supabase/server'
import {redirect} from 'next/navigation'
import {logout} from '@/app/auth/actions'
export default async function Dashboard(){
 const s=await createClient()
 const {data:{user},error}=await s.auth.getUser()
 if(error||!user) redirect('/login')
 return <main><h1>Your dashboard</h1><p>Welcome, {user.email}</p><form action={logout}><button>Log out</button></form></main>
}