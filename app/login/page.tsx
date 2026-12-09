import SubmitButton from '@/app/auth/submit-button'
import Link from 'next/link'
import {login} from '@/app/auth/actions'
export default async function Page({searchParams}:{searchParams:Promise<{error?:string,message?:string}>}){
 const p=await searchParams
 return <main><h1>Log in</h1>{p.error&&<p role="alert">{p.error==='confirmation'?'Confirmation failed or expired.':p.error==='unconfirmed'?'Confirm your email using the link in your inbox before logging in.':p.error==='rate'?'Too many attempts. Wait before trying again.':'Check your email and password.'}</p>}{p.message==='check-email'&&<p role="status">Check your email to confirm your account.</p>}<form action={login}><label>Email<input name="email" type="email" autoComplete="email" required/></label><label>Password<input name="password" type="password" autoComplete="current-password" required/></label><SubmitButton label="Log in"/></form><Link href="/signup">Create an account</Link></main>
}