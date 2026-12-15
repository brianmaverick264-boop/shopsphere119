import {signedEvent} from '@/lib/didit-signature'
import {refresh,environment,configured} from '@/lib/didit'

export async function POST(req:Request) {
  if (!configured) return new Response(null,{status:503})
  const event = signedEvent(Buffer.from(await req.arrayBuffer()),
    req.headers.get('x-signature') || '', process.env.DIDIT_WEBHOOK_SECRET!)
  if (!event) return new Response(null,{status:401})
  if (event.environment === environment && event.webhook_type === 'status.updated' &&
      /^[0-9a-f-]{36}$/i.test(event.session_id)) {
    try { await refresh(event.session_id) }
    catch { return new Response(null,{status:503}) }
  }
  return new Response(null,{status:204})
}
