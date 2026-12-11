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
 <h2>Transactions</h2>{!loadError&&rows.length===0&&<p>No transactions yet.</p>}<ul>{rows.map(r=><li key={r.id}>{r.occurred_on} · {r.description} · {r.kind==='expense'?'-':'+'}{money(Number(r.amount_pence))}<form action={remove}><input type="hidden" name="id" value={r.id}/><button>Delete</button></form></li>)}</ul>
 <section aria-labelledby="finance-matters" style={{marginTop:'3rem'}}>
 <h2 id="finance-matters">Finance Matters</h2><p>Use your ledger above alongside these practical money management tips.</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,220px),1fr))',gap:'1rem'}}>
 {[
 ['Budgeting','Review your income and essential expenses regularly and set realistic spending limits.'],
 ['Savings and emergency funds','Set a savings goal and build a buffer for unexpected expenses.'],
 ['Managing debt','Track balances, interest rates and minimum payments. Seek free advice if repayments become difficult.'],
 ['Bills and everyday spending','Review subscriptions and household bills for potential savings.'],
 ['Credit and financial wellbeing','Check credit reports for errors and protect your personal details.']
 ].map(([title,tip])=><article key={title} style={{border:'1px solid #94a3b8',borderRadius:'12px',padding:'1rem'}}><h3>{title}</h3><p>{tip}</p></article>)}
 </div><h3>Useful UK money resources</h3><p><a href="https://www.moneyhelper.org.uk/">MoneyHelper</a> · <a href="https://www.stepchange.org/">StepChange</a> · <a href="https://www.gov.uk/">GOV.UK</a></p><p>General financial information, not personalised financial advice.</p>
 </section></main>
}