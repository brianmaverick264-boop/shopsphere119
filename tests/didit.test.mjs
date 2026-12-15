import test from 'node:test'
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {signedEvent} from '../lib/didit-signature.ts'

test('accept only fresh, signed, unmodified events', () => {
  const now = Math.floor(Date.now()/1000)
  const body = t => Buffer.from(JSON.stringify({timestamp:t,status:'Approved'}))
  const sign = raw => createHmac('sha256','test').update(raw).digest('hex')
  const raw = body(now)
  assert.equal(signedEvent(raw,sign(raw),'test').status,'Approved')
  assert.equal(signedEvent(raw,sign(raw),'other'),null)
  assert.equal(signedEvent(raw,'','test'),null)
  assert.equal(signedEvent(body(now+1),sign(raw),'test'),null)
  for (const t of [now-400,now+400]) assert.equal(signedEvent(body(t),sign(body(t)),'test'),null)
})
