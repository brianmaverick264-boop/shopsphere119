import {createHmac,timingSafeEqual} from 'node:crypto'

export function signedEvent(raw:Buffer, signature:string, secret:string) {
  if (!secret || !/^[a-f0-9]{64}$/i.test(signature)) return null
  const expected = createHmac('sha256',secret).update(raw).digest()
  if (!timingSafeEqual(expected,Buffer.from(signature,'hex'))) return null
  try {
    const event = JSON.parse(raw.toString('utf8'))
    if (Number.isInteger(event.timestamp) && Math.abs(Date.now()/1000-event.timestamp)<=300)
      return event
  } catch {}
  return null
}
