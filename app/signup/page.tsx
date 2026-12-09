import Link from 'next/link'
import {signup} from '@/app/auth/actions'
export default async function Page({searchParams}:{searchParams:Promise<{error?:string}>}){
 const p=await searchParams
 return <main><h1>Create account</h1>{p.error&&<p role="alert">Unable to register. Check your details and try again.</p>}<form action={signup}><label>Email<input name="email" type="email" autoComplete="email" required/></label><label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} required/></label><button>Sign up</button></form><Link href="/login">Already registered? Log in</Link></main>
}