'use server'
import {createClient} from '@/lib/supabase/server'
import {redirect} from 'next/navigation'
import {revalidatePath} from 'next/cache'
export async function login(form:FormData){
 const s=await createClient()
 const {error}=await s.auth.signInWithPassword({email:String(form.get('email')??'').trim(),password:String(form.get('password')??'')})
 if(error) redirect('/login?error='+ (error.code==='email_not_confirmed'?'unconfirmed':error.code==='over_request_rate_limit'?'rate':'credentials'))
 revalidatePath('/','layout');redirect('/dashboard')
}
export async function signup(form:FormData){
 const email=String(form.get('email')??'').trim(),password=String(form.get('password')??'')
 if(!email||password.length<8) redirect('/signup?error=input')
 const s=await createClient()
 const {data,error}=await s.auth.signUp({email,password})
 if(error) redirect('/signup?error='+ (error.code==='over_email_send_rate_limit'?'rate':'signup'))
 if(data.session){revalidatePath('/','layout');redirect('/dashboard')}
 redirect('/login?message=check-email')
}
export async function logout(){
 const s=await createClient()
 const {error}=await s.auth.signOut({scope:'local'})
 if(error) throw new Error('Could not sign out')
 revalidatePath('/','layout');redirect('/login')
}