import {createClient} from '@/lib/supabase/server'
import {redirect} from 'next/navigation'
import {revalidatePath} from 'next/cache'
import {logout} from '@/app/auth/actions'
const money=(p:number)=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(p/100)
async function add(form:FormData){
 'use server'
 const s=await createClient()
 const {data:{user}}=await s.auth.getUser()
 if(!user) redirect('/login')
 const description=String(form.get('description')??'').trim()
 const kind=String(form.get('kind'))
 const raw=String(form.get('amount'))
 if(!description||description.length>200||!['income','expense'].includes(kind)||!/^\d{1,8}(\.\d{1,2})?$/.test(raw)) redirect('/dashboard?error=invalid')
 const amount_pence=Math.round(Number(raw)*100)
 if(amount_pence<1||amount_pence>1000000000) redirect('/dashboard?error=invalid')
 const {error}=await s.from('finance_transactions').insert({user_id:user.id,description,kind,amount_pence})
 if(error) redirect('/dashboard?error=save')
 revalidatePath('/dashboard')
 redirect('/dashboard')
}
async function remove(form:FormData){
 'use server'
 const s=await createClient()
 const {data:{user}}=await s.auth.getUser()
 if(!user) redirect('/login')
 const {error}=await s.from('finance_transactions').delete().eq('id',String(form.get('id'))).eq('user_id',user.id)
 if(error) redirect('/dashboard?error=save')
 revalidatePath('/dashboard')
 redirect('/dashboard')
}
export default async function Dashboard({searchParams}:{searchParams:Promise<{error?:string}>}){
 const s=await createClient()
 const {data:{user},error}=await s.auth.getUser()
 if(error||!user) redirect('/login')
 const params=await searchParams
 const {data, error:loadError}=await s.from('finance_transactions').select('id,description,kind,amount_pence,occurred_on').eq('user_id',user.id).order('occurred_on',{ascending:false}).limit(1000)
 const rows=data??[]
 const income=rows.reduce((a,r)=>a+(r.kind==='income'?Number(r.amount_pence):0),0)
 const expenses=rows.reduce((a,r)=>a+(r.kind==='expense'?Number(r.amount_pence):0),0)
 return <main><h1>Finance dashboard</h1><p>Welcome, {user.email}</p><form action={logout}><button>Log out</button></form>
 {loadError?<p role="alert">Unable to load transactions.</p>:<section><h2>Ledger overview (latest 1,000 records)</h2><p>Net recorded cash flow: <strong>{money(income-expenses)}</strong></p><p>Income: {money(income)} · Expenses: {money(expenses)}</p></section>}
 <h2>Add transaction</h2>{params.error&&<p role="alert">Transaction could not be saved. Check the details and try again.</p>}
 <form action={add}><label>Description<input name="description" required maxLength={200}/></label><label>Type<select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Amount (£)<input name="amount" type="number" min="0.01" max="10000000" step="0.01" required/></label><button>Add transaction</button></form>
 <h2>Transactions</h2>{!loadError&&rows.length===0&&<p>No transactions yet.</p>}<ul>{rows.map(r=><li key={r.id}>{r.occurred_on} · {r.description} · {r.kind==='expense'?'-':'+'}{money(Number(r.amount_pence))}<form action={remove}><input type="hidden" name="id" value={r.id}/><button>Delete</button></form></li>)}</ul></main>
}