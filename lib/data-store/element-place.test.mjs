// 978: the door GET / DELETE /db/elements/:id — a fake element's place is held, removed, then held zero; another element's place
// and the node's data.db stay untouched; an element key, no key, a session-less call and a bad id are refused. Runs the real
// data-store app in-process on a temporary folder: no server, no live data. `npm run test:element-place`.
import { mkdtempSync, writeFileSync, existsSync, statSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:http'

const dir = mkdtempSync(join(tmpdir(), 'data-978-'))
const SECRET = 'fractera-test-secret-978'
// A fake auth service: every session-less call is refused, as the live one does.
const auth = createServer((_q, r) => { r.statusCode = 401; r.end('{}') })
await new Promise(ok => auth.listen(0, '127.0.0.1', ok))

Object.assign(process.env, {
  ELEMENT_DIR: dir,
  APP_DB_PATH: './data/data.db',
  DATA_SECRET: SECRET,
  NODE_ENV: 'test',
  FRACTERA_ENV_FILE: join(dir, 'no-env-file'),
  FRACTERA_IP_NODOMAIN_MODE: 'false',
  AUTH_SERVICE_URL: `http://127.0.0.1:${auth.address().port}`,
})

const { handle } = await import('./app.mjs')
const { openElementDb } = await import('./db.mjs')
const { elementKeyOf } = await import('./element-key.mjs')

const fails = []
const ok = (cond, what) => { if (!cond) fails.push(what) }
const call = async (method, path, headers = {}) => {
  const r = await handle(new Request(`http://127.0.0.1${path}`, { method, headers }))
  return { status: r.status, body: await r.json().catch(() => null) }
}
const NODE = { 'x-data-secret': SECRET }

try {
  // The fake element writes into its own database through the store, so a handle is open when the door removes it.
  const fake = openElementDb('fake978x', { create: true })
  fake.exec('CREATE TABLE notes (t TEXT)')
  fake.prepare('INSERT INTO notes VALUES (?)').run('kept')
  const other = openElementDb('other978', { create: true })
  other.exec('CREATE TABLE keep (t TEXT)')
  other.prepare('INSERT INTO keep VALUES (?)').run('mine')
  await call('GET', '/db/tables', NODE) // opens the node's data.db
  const nodeDb = join(dir, 'data/data.db')
  const otherDb = join(dir, 'data/elements/other978.db')
  const otherBefore = statSync(otherDb).size

  const held = await call('GET', '/db/elements/fake978x', NODE)
  ok(held.status === 200 && held.body?.ok && held.body.element === 'fake978x', `held: ${held.status} ${JSON.stringify(held.body)}`)
  ok(held.body?.held?.count >= 1 && held.body?.held?.bytes > 0, `held is not counted: ${JSON.stringify(held.body?.held)}`)

  const removed = await call('DELETE', '/db/elements/fake978x', NODE)
  ok(removed.status === 200 && removed.body?.removed?.count === held.body?.held?.count, `removed: ${removed.status} ${JSON.stringify(removed.body)}`)
  ok(removed.body?.removed?.bytes > 0, 'removed bytes are zero')
  ok(!['', '-wal', '-shm'].some(s => existsSync(join(dir, `data/elements/fake978x.db${s}`))), 'a file of the removed element stayed')

  const after = await call('GET', '/db/elements/fake978x', NODE)
  ok(after.status === 200 && after.body?.held?.count === 0 && after.body?.held?.bytes === 0, `held after removal: ${JSON.stringify(after.body)}`)
  const again = await call('DELETE', '/db/elements/fake978x', NODE)
  ok(again.status === 200 && again.body?.removed?.count === 0 && again.body?.removed?.bytes === 0, `an empty element: ${JSON.stringify(again.body)}`)

  // Negative control: another element's place and the node's own database are untouched.
  ok(existsSync(otherDb) && statSync(otherDb).size === otherBefore, 'another element\'s database changed')
  ok(other.prepare('SELECT t FROM keep').get()?.t === 'mine', 'another element lost its row')
  ok(existsSync(nodeDb), 'the node\'s data.db is gone')
  const otherHeld = await call('GET', '/db/elements/other978', NODE)
  ok(otherHeld.body?.held?.count >= 1, 'another element\'s place reads empty')

  // The lock: node key only, a strict id.
  const asElement = await call('DELETE', '/db/elements/other978', { 'x-element-key': elementKeyOf('other978', SECRET) })
  ok(asElement.status === 403, `an element key: ${asElement.status}`)
  const ownKey = await call('GET', '/db/elements/other978', { 'x-element-key': elementKeyOf('other978', SECRET) })
  ok(ownKey.status === 403, `an element key on its own place: ${ownKey.status}`)
  const noKey = await call('DELETE', '/db/elements/other978')
  ok(noKey.status === 401 || noKey.status === 403, `no key: ${noKey.status}`)
  const wrongKey = await call('DELETE', '/db/elements/other978', { 'x-data-secret': 'wrong' })
  ok(wrongKey.status === 401 || wrongKey.status === 403, `a wrong node key: ${wrongKey.status}`)
  for (const bad of ['node', 'abcd', 'Abcde', '1abcd', 'ab-cd1', '..%2Fdata', 'a'.repeat(25)]) {
    const r = await call('DELETE', `/db/elements/${bad}`, NODE)
    ok(r.status === 400 || r.status === 404, `a bad id ${bad}: ${r.status}`)
  }
  ok(existsSync(otherDb) && existsSync(nodeDb), 'a refused call removed a file')
} finally {
  auth.close()
  rmSync(dir, { recursive: true, force: true })
}

if (fails.length) {
  console.error(`✗ element-place (978):\n  ${fails.join('\n  ')}`)
  process.exit(1)
}
console.log('✓ element-place (978): held → removed → held zero; another element and data.db untouched; element key, no key, wrong key, bad ids refused')
