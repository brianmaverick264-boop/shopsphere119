import {createClient} from '@/lib/supabase/server'
import {redirect} from 'next/navigation'
import {logout} from '@/app/auth/actions'
import {configured,current,environment,start} from '@/lib/didit'

async function account() {
  const s = await createClient()
  const {data:{user},error} = await s.auth.getUser()
  if (error || !user) redirect('/login')
  return user
}

async function verify() {
  'use server'
  const user = await account()
  const destination = await start(user.id).catch(() => '/dashboard?verification=error')
  redirect(destination)
}

export default async function Dashboard({searchParams}:{
  searchParams:Promise<{verification?:string}>
}) {
  const user = await account()
  const failed = (await searchParams).verification === 'error'
  const row = configured ? await current(user.id).catch(() => undefined) : undefined
  return <main>
    <h1>Your dashboard</h1>
    <p>Welcome, {user.email}</p>
    {configured && <section>
      <h2>Identity verification {environment === 'sandbox' && '(test mode)'}</h2>
      {row === undefined ? <p>Verification is temporarily unavailable.</p> : <>
        <p>Status · {row?.status ?? 'Not started'}</p>
        {failed && <p role="alert">Couldn’t open Didit. Try again in one minute.</p>}
        {row?.status !== 'Approved' && <form action={verify}>
          <span>Verification is optional. Didit handles your ID and selfie checks.</span>
          <button>{!row ? 'Verify identity' : row.status === 'In Review' ?
            'Check status' : 'Continue verification'}</button>
        </form>}
        {row && <a href="/dashboard">Refresh status</a>}
      </>}
    </section>}
    <form action={logout}><button>Log out</button></form>
  </main>
}
