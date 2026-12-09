import Link from 'next/link'
import {login} from '@/app/auth/actions'
export default async function Page({searchParams}:{searchParams:Promise<{error?:string,message?:string}>}){
 const p=await searchParams
 return <main><h1>Log in</h1>{p.error&&<p role="alert">{p.error==='confirmation'?'Confirmation failed or expired.':'Check your email and password.'}</p>}{p.message==='check-email'&&<p role="status">Check your email to confirm your account.</p>}<form action={login}><label>Email<input name="email" type="email" autoComplete="email" required/></label><label>Password<input name="password" type="password" autoComplete="current-password" required/></label><button>Log in</button></form><Link href="/signup">Create an account</Link></main>
}