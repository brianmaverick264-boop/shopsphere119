import 'server-only'
import {createClient} from '@supabase/supabase-js'

export const environment = process.env.DIDIT_ENVIRONMENT
const workflow = process.env.DIDIT_WORKFLOW_ID
const key = process.env.DIDIT_API_KEY
export const configured = !!(workflow && key && process.env.DIDIT_WEBHOOK_SECRET &&
  process.env.SUPABASE_SECRET_KEY && process.env.APP_URL &&
  (environment === 'sandbox' || environment === 'live'))

function sessions() {
  if (!configured) throw Error('Missing verification configuration')
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!,
    {auth:{persistSession:false, autoRefreshToken:false}}).from('didit_sessions')
}

async function request(path:string, body?:object) {
  const res = await fetch('https://verification.didit.me/v3/session/'+path, {
    method: body ? 'POST' : 'GET', cache:'no-store', redirect:'error',
    headers:{'x-api-key':key!, 'Content-Type':'application/json'},
    body: JSON.stringify(body), signal:AbortSignal.timeout(8000)
  })
  if (!res.ok) throw Error('Didit unavailable')
  return res.json()
}

export async function current(user_id:string) {
  const {data,error} = await sessions().select('*').match({user_id,environment,workflow}).maybeSingle()
  if (error) throw error
  return data
}

export async function refresh(session_id:string) {
  const {data:row,error} = await sessions().select('*').match({session_id,environment,workflow}).maybeSingle()
  if (error) throw error
  if (!row) return
  const d = await request(session_id+'/decision/')
  if (d.session_id !== session_id || d.vendor_data !== row.attempt ||
      d.workflow_id !== workflow || d.environment !== environment || typeof d.status !== 'string')
    throw Error('Invalid decision')
  const result = await sessions().update({status:d.status})
    .match({session_id,attempt:row.attempt,status:row.status}).select().single()
  if (result.error) throw result.error
  return d
}

export async function start(user_id:string) {
  const row = await current(user_id)
  if (row?.session_id) {
    const d = await refresh(row.session_id)
    if (['Not Started','In Progress','Resubmitted','Resubmission Requested'].includes(d.status))
      return hosted(d.session_url)
    if (!['Expired','Abandoned','Declined','Kyc Expired'].includes(d.status)) return '/dashboard'
  }
  if (row && Date.now()-Date.parse(row.started_at)<60000) throw Error('Please wait')
  const attempt = crypto.randomUUID()
  const values = {user_id,environment,workflow,attempt,started_at:new Date().toISOString(),
    status:'Starting',session_id:null}
  const claim = row ? sessions().update(values).match({attempt:row.attempt,status:row.status})
                    : sessions().insert(values)
  const {error} = await claim.select().single()
  if (error) throw error
  const callback = new URL('/dashboard', process.env.APP_URL!)
  if (callback.protocol !== 'https:' && callback.hostname !== 'localhost') throw Error('Invalid origin')
  const d = await request('',{workflow_id:workflow,vendor_data:attempt,callback:callback.href})
  const url = hosted(d.url)
  if (!d.session_id) throw Error('Missing session')
  const saved = await sessions().update({session_id:d.session_id,status:'Not Started'})
    .eq('attempt',attempt).select().single()
  if (saved.error) throw saved.error
  return url
}

function hosted(value:string) {
  const url = new URL(value)
  if (url.origin !== 'https://verify.didit.me') throw Error('Unexpected verification host')
  return url.href
}
