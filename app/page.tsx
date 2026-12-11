import Link from 'next/link'

const topics = [
 {title:'Budgeting', text:'List your monthly income and essential bills, then set realistic limits for everyday spending.'},
 {title:'Saving and emergency funds', text:'Set a savings goal and build a cash buffer for unexpected costs at a pace you can afford.'},
 {title:'Managing debt', text:'Keep track of balances, interest rates and minimum payments. Seek free debt advice if repayments become difficult.'},
 {title:'Bills and everyday spending', text:'Review recurring subscriptions, compare household bills and track where your money goes.'},
 {title:'Credit and financial wellbeing', text:'Check your credit report for errors, protect your personal details and avoid pressure to borrow.'},
]
export default function Home(){
 return <main><h1>ShopSphere119 Finance</h1><p>Manage your income, spending and savings in one place.</p><Link className="button" href="/signup">Create account</Link> <Link href="/login">Log in</Link>
 <section aria-labelledby="finance-matters" style={{marginTop:'3rem'}}>
 <h2 id="finance-matters">Finance Matters</h2><p>Practical guidance to help you understand and manage your money.</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,220px),1fr))',gap:'1rem'}}>
 {topics.map(topic=><article key={topic.title} style={{border:'1px solid #94a3b8',borderRadius:'12px',padding:'1rem'}}><h3>{topic.title}</h3><p>{topic.text}</p></article>)}
 </div><h3>Useful UK money resources</h3><p><a href="https://www.moneyhelper.org.uk/">MoneyHelper</a> · <a href="https://www.stepchange.org/">StepChange debt advice</a> · <a href="https://www.gov.uk/">GOV.UK</a></p>
 <p>General financial information, not personalised financial advice.</p><Link className="button" href="/dashboard">Open your personal finance dashboard</Link>
 </section></main>
}
