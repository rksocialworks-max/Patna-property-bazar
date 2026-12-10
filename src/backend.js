// Firestore/Auth सेवाएँ — UI से अलग रखी गई हैं।
// सार्वजनिक सूचियाँ/समीक्षाएँ केवल 'approved' होने पर दिखती हैं;
// नई सामग्री 'pending' के रूप में जाती है और व्यवस्थापक स्वीकृति देता है।

import { getFirebase } from './firebase'

export const ADMIN_EMAILS = ['rksocialworks@gmail.com', 'rkroy1990@zohomail.in']

export const COLLECTIONS = {
  listings: 'ppb_listings',
  reviews: 'ppb_reviews',
  enquiries: 'ppb_enquiries'
}

const toMillis = (value) => {
  if (!value) return 0
  if (typeof value.toMillis === 'function') return value.toMillis()
  if (typeof value.seconds === 'number') return value.seconds * 1000
  return 0
}

function mapListing(doc) {
  const data = doc.data()
  return { ...data, id: doc.id, createdAtMs: toMillis(data.createdAt) }
}

function mapReview(doc) {
  const data = doc.data()
  return { ...data, id: doc.id, createdAtMs: toMillis(data.createdAt) }
}

function mapEnquiry(doc) {
  const data = doc.data()
  return { ...data, id: doc.id, createdAtMs: toMillis(data.createdAt) }
}

const byNewest = (a, b) => b.createdAtMs - a.createdAtMs

async function db() {
  const fb = await getFirebase()
  if (!fb) throw new Error('firebase-not-configured')
  return fb
}

// ---------- Auth ----------

export async function watchAuth(onChange) {
  const fb = await db()
  return fb.authMod.onAuthStateChanged(fb.auth, onChange)
}

export async function signInWithEmail(email, password) {
  const fb = await db()
  const cred = await fb.authMod.signInWithEmailAndPassword(fb.auth, email, password)
  return cred.user
}

export async function registerWithEmail(name, email, password) {
  const fb = await db()
  const cred = await fb.authMod.createUserWithEmailAndPassword(fb.auth, email, password)
  if (name) {
    try { await fb.authMod.updateProfile(cred.user, { displayName: name }) } catch { /* नाम बाद में भी जुड़ सकता है */ }
  }
  return cred.user
}

export async function signOutUser() {
  const fb = await db()
  await fb.authMod.signOut(fb.auth)
}

export async function resetPassword(email) {
  const fb = await db()
  await fb.authMod.sendPasswordResetEmail(fb.auth, email)
}

// ---------- सार्वजनिक सूचियाँ और समीक्षाएँ ----------

export async function subscribeApprovedListings(onData, onError) {
  const fb = await db()
  const q = fb.fsMod.query(
    fb.fsMod.collection(fb.db, COLLECTIONS.listings),
    fb.fsMod.where('status', '==', 'approved')
  )
  return fb.fsMod.onSnapshot(
    q,
    (snap) => onData(snap.docs.map(mapListing).sort(byNewest)),
    onError
  )
}

export async function subscribeApprovedReviews(onData, onError) {
  const fb = await db()
  const q = fb.fsMod.query(
    fb.fsMod.collection(fb.db, COLLECTIONS.reviews),
    fb.fsMod.where('status', '==', 'approved')
  )
  return fb.fsMod.onSnapshot(
    q,
    (snap) => onData(snap.docs.map(mapReview).sort(byNewest)),
    onError
  )
}

// ---------- मेरी सामग्री ----------

export async function subscribeMyListings(uid, onData, onError) {
  const fb = await db()
  const q = fb.fsMod.query(
    fb.fsMod.collection(fb.db, COLLECTIONS.listings),
    fb.fsMod.where('ownerId', '==', uid)
  )
  return fb.fsMod.onSnapshot(
    q,
    (snap) => onData(snap.docs.map(mapListing).sort(byNewest)),
    onError
  )
}

export async function subscribeMyReviews(uid, onData, onError) {
  const fb = await db()
  const q = fb.fsMod.query(
    fb.fsMod.collection(fb.db, COLLECTIONS.reviews),
    fb.fsMod.where('ownerId', '==', uid)
  )
  return fb.fsMod.onSnapshot(
    q,
    (snap) => onData(snap.docs.map(mapReview).sort(byNewest)),
    onError
  )
}

// ---------- व्यवस्थापक ----------

export async function subscribeAllListings(onData, onError) {
  const fb = await db()
  const q = fb.fsMod.collection(fb.db, COLLECTIONS.listings)
  return fb.fsMod.onSnapshot(
    q,
    (snap) => onData(snap.docs.map(mapListing).sort(byNewest)),
    onError
  )
}

export async function subscribeAllReviews(onData, onError) {
  const fb = await db()
  const q = fb.fsMod.collection(fb.db, COLLECTIONS.reviews)
  return fb.fsMod.onSnapshot(
    q,
    (snap) => onData(snap.docs.map(mapReview).sort(byNewest)),
    onError
  )
}

export async function subscribeAdminEnquiries(onData, onError) {
  const fb = await db()
  const q = fb.fsMod.collection(fb.db, COLLECTIONS.enquiries)
  return fb.fsMod.onSnapshot(
    q,
    (snap) => onData(snap.docs.map(mapEnquiry).sort(byNewest)),
    onError
  )
}

export async function moderateListing(id, status) {
  const fb = await db()
  await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, COLLECTIONS.listings, id), {
    status,
    reviewedAt: fb.fsMod.serverTimestamp()
  })
}

export async function moderateReview(id, status) {
  const fb = await db()
  await fb.fsMod.updateDoc(fb.fsMod.doc(fb.db, COLLECTIONS.reviews, id), {
    status,
    reviewedAt: fb.fsMod.serverTimestamp()
  })
}

export async function deleteListing(id) {
  const fb = await db()
  await fb.fsMod.deleteDoc(fb.fsMod.doc(fb.db, COLLECTIONS.listings, id))
}

export async function deleteReview(id) {
  const fb = await db()
  await fb.fsMod.deleteDoc(fb.fsMod.doc(fb.db, COLLECTIONS.reviews, id))
}

export async function deleteEnquiry(id) {
  const fb = await db()
  await fb.fsMod.deleteDoc(fb.fsMod.doc(fb.db, COLLECTIONS.enquiries, id))
}

// ---------- नई सामग्री ----------

export async function createListing(user, listing) {
  const fb = await db()
  const payload = {
    ...listing,
    ownerId: user.uid,
    ownerName: listing.ownerName || user.displayName || '',
    ownerEmail: user.email || '',
    verified: false,
    featured: false,
    status: 'pending',
    createdAt: fb.fsMod.serverTimestamp()
  }
  const ref = await fb.fsMod.addDoc(fb.fsMod.collection(fb.db, COLLECTIONS.listings), payload)
  return ref.id
}

export async function createReview(user, review) {
  const fb = await db()
  const payload = {
    ...review,
    ownerId: user.uid,
    ownerName: user.displayName || review.name || '',
    status: 'pending',
    createdAt: fb.fsMod.serverTimestamp()
  }
  const ref = await fb.fsMod.addDoc(fb.fsMod.collection(fb.db, COLLECTIONS.reviews), payload)
  return ref.id
}

export async function createEnquiry(user, enquiry) {
  const fb = await db()
  const payload = {
    ...enquiry,
    uid: user?.uid || '',
    status: 'new',
    createdAt: fb.fsMod.serverTimestamp()
  }
  const ref = await fb.fsMod.addDoc(fb.fsMod.collection(fb.db, COLLECTIONS.enquiries), payload)
  return ref.id
}
