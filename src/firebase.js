// Firebase पूरी तरह वैकल्पिक है। SDK तभी लोड होता है जब .env में कॉन्फ़िग मौजूद हो,
// इसलिए डेमो मोड में बंडल हल्का रहता है और कोई अनचाही नेटवर्क रिक्वेस्ट नहीं जाती।

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}

export const firebaseConfigured = Boolean(config.apiKey && config.projectId && config.appId)

let pending = null

export function loadFirebase() {
  if (!firebaseConfigured) return Promise.resolve(null)
  if (!pending) {
    pending = Promise.all([
      import('firebase/app'),
      import('firebase/firestore'),
      import('firebase/auth'),
      import('firebase/storage')
    ]).then(([appMod, firestore, auth, storage]) => {
      const app = appMod.initializeApp(config)
      return {
        app,
        db: firestore.getFirestore(app),
        auth: auth.getAuth(app),
        storage: storage.getStorage(app)
      }
    })
  }
  return pending
}
