// एक बार चलाने वाली सफ़ाई स्क्रिप्ट — QA/परीक्षण दस्तावेज़ और खाते हटाती है।
// उपयोग: node scripts/cleanup-qa.mjs
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const projectId = 'patnaproperty-3aaf2'
const base = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`

function readCliToken() {
  if (process.env.FIREBASE_ACCESS_TOKEN) return process.env.FIREBASE_ACCESS_TOKEN
  const file = path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json')
  return JSON.parse(fs.readFileSync(file, 'utf8'))?.tokens?.access_token || ''
}

async function runQuery(collectionId, fieldPath, value, op = 'EQUAL', token) {
  const res = await fetch(`${base}:runQuery`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        where: { fieldFilter: { field: { fieldPath }, op, value: { stringValue: value } } }
      }
    })
  })
  if (!res.ok) throw new Error(`runQuery ${collectionId}: ${res.status} ${await res.text()}`)
  const rows = await res.json()
  return rows.map((r) => r.document?.name).filter(Boolean)
}

async function remove(name, token) {
  const res = await fetch(`https://firestore.googleapis.com/v1/${name}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  })
  if (!res.ok) throw new Error(`DELETE ${name}: ${res.status} ${await res.text()}`)
  return name.split('/').pop()
}

const token = readCliToken()
if (!token) throw new Error('Firebase access token नहीं मिला')

const targets = [
  ...(await runQuery('ppb_listings', 'title', 'परीक्षण 3 बीएचके — QA', 'EQUAL', token)),
  ...(await runQuery('ppb_reviews', 'text', 'परीक्षण समीक्षा — स्वचालित जाँच के लिए।', 'EQUAL', token)),
  ...(await runQuery('ppb_enquiries', 'name', 'परीक्षण ग्राहक', 'EQUAL', token))
]

for (const name of targets) console.log('हटाया:', await remove(name, token))

// परीक्षण खाता हटाएँ
const lookup = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:lookup`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: ['qa.ppb.20261210@example.com'] })
})
const { users = [] } = await lookup.json()
for (const u of users) {
  const del = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:delete`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ localId: u.localId })
  })
  console.log('खाता हटाया:', u.email, del.status)
}

console.log('सफ़ाई पूरी —', targets.length, 'दस्तावेज़।')
