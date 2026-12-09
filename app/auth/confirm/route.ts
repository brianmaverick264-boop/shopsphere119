import {createClient} from '@/lib/supabase/server'
import {redirect} from 'next/navigation'
import type {NextRequest} from 'next/server'
export async function GET(request:NextRequest){
 const token_hash=request.nextUrl.searchParams.get('token_hash')
 if(token_hash&&request.nextUrl.searchParams.get('type')==='email'){
 const s=await createClient()
 const {error}=await s.auth.verifyOtp({token_hash,type:'email'})
 if(!error) redirect('/dashboard')
 }
 redirect('/login?error=confirmation')
}