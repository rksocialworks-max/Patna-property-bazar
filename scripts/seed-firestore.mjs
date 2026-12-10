// एक बार चलाने वाली सीड स्क्रिप्ट — नमूना सूचियाँ/समीक्षाएँ Firestore में डालती है।
// उपयोग: FIREBASE_ACCESS_TOKEN=... node scripts/seed-firestore.mjs
// (Windows पर Firebase CLI के लॉगिन टोकन से भी अपने-आप पढ़ लेती है।)
// पहले से डेटा होने पर कुछ नहीं बदलता; --force से दोबारा लिखा जा सकता है।

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { seedListings, seedReviews } from '../src/data.js'

const projectId = 'patnaproperty-3aaf2'
const base = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`
const force = process.argv.includes('--force')

function readCliToken() {
  if (process.env.FIREBASE_ACCESS_TOKEN) return process.env.FIREBASE_ACCESS_TOKEN
  try {
    const file = path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json')
    const config = JSON.parse(fs.readFileSync(file, 'utf8'))
    return config?.tokens?.access_token || ''
  } catch {
    return ''
  }
}

function str(value) { return { stringValue: String(value) } }
function int(value) { return { integerValue: String(value) } }
function bool(value) { return { booleanValue: Boolean(value) } }
function list(values) { return { arrayValue: { values: values.map(str) } } }

async function count(collection, token) {
  const res = await fetch(`${base}/${collection}?pageSize=1`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  if (!res.ok) throw new Error(`${collection} पढ़ा नहीं गया: ${res.status} ${await res.text()}`)
  const json = await res.json()
  return (json.documents || []).length
}

async function put(collection, id, fields, token) {
  const res = await fetch(`${base}/${collection}?documentId=${encodeURIComponent(id)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields })
  })
  if (!res.ok) throw new Error(`${collection}/${id} सहेजा नहीं गया: ${res.status} ${await res.text()}`)
}

async function run() {
  const token = readCliToken()
  if (!token) throw new Error('Firebase access token नहीं मिला — FIREBASE_ACCESS_TOKEN दें या firebase login करें।')

  const existingListings = await count('ppb_listings', token)
  const existingReviews = await count('ppb_reviews', token)
  if ((existingListings || existingReviews) && !force) {
    console.log(`पहले से डेटा मौजूद है (${existingListings} सूचियाँ, ${existingReviews} समीक्षाएँ) — कुछ नहीं बदला।`)
    return
  }

  const now = Date.now()
  for (let i = 0; i < seedListings.length; i += 1) {
    const p = seedListings[i]
    const createdAt = new Date(now - (i + 1) * 86400000).toISOString()
    await put('ppb_listings', `seed-${p.id}`, {
      title: str(p.title),
      category: str(p.category),
      purpose: str(p.purpose),
      price: int(p.price),
      locality: str(p.locality),
      city: str(p.city),
      beds: int(p.beds || 0),
      baths: int(p.baths || 0),
      area: int(p.area),
      image: str(p.image),
      posted: str(p.posted || 'हाल ही में'),
      builder: str(p.builder || 'मालिक की सूची'),
      ownerName: str('पटना प्रॉपर्टी बाज़ार'),
      ownerEmail: str(''),
      description: str(p.description || ''),
      amenities: list(p.amenities || []),
      contact: str('+91 90000 00000'),
      ownerId: str('seed'),
      verified: bool(Boolean(p.verified)),
      featured: bool(Boolean(p.featured)),
      status: str('approved'),
      createdAt: { timestampValue: createdAt }
    }, token)
  }

  for (let i = 0; i < seedReviews.length; i += 1) {
    const r = seedReviews[i]
    const createdAt = new Date(now - (i + 1) * 86400000).toISOString()
    await put('ppb_reviews', `seed-${r.id}`, {
      name: str(r.name),
      role: str(r.role),
      rating: int(r.rating),
      text: str(r.text),
      date: str(r.date),
      ownerId: str('seed'),
      ownerName: str('पटना प्रॉपर्टी बाज़ार'),
      status: str('approved'),
      createdAt: { timestampValue: createdAt }
    }, token)
  }

  console.log(`सीड पूरा: ${seedListings.length} सूचियाँ, ${seedReviews.length} समीक्षाएँ।`)
}

run().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
