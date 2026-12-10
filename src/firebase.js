// Firebase कॉन्फ़िग सार्वजनिक होती है (Firebase के अपने दस्तावेज़ के अनुसार)।
// असली सुरक्षा Firestore Rules और Auth से आती है, API key से नहीं।
// .env में मान होने पर वही इस्तेमाल होंगे, वरना नीचे का प्रोजेक्ट कॉन्फ़िग चलेगा।

const fallbackConfig = {
  apiKey: 'AIzaSyA7RUG5brIJiffBr86vVHME_Q5TDk0tw_Q',
  authDomain: 'patnaproperty-3aaf2.firebaseapp.com',
  projectId: 'patnaproperty-3aaf2',
  storageBucket: 'patnaproperty-3aaf2.firebasestorage.app',
  messagingSenderId: '870571343348',
  appId: '1:870571343348:web:78a51ab1592e2df312cda1',
  measurementId: 'G-6XT0TPMQEJ'
}

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || fallbackConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || fallbackConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || fallbackConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || fallbackConfig.storageBucket,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || fallbackConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || fallbackConfig.appId,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || fallbackConfig.measurementId
}

export const firebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
)

let pending = null

// Firebase SDK केवल तभी लोड होता है जब उसकी ज़रूरत हो — पहला रेंडर तेज़ रहता है।
export function getFirebase() {
  if (!firebaseConfigured) return Promise.resolve(null)
  if (!pending) {
    pending = Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore')
    ]).then(([appMod, authMod, fsMod]) => {
      const app = appMod.initializeApp(firebaseConfig)
      return {
        app,
        auth: authMod.getAuth(app),
        db: fsMod.getFirestore(app),
        authMod,
        fsMod
      }
    })
  }
  return pending
}

export const loadFirebase = getFirebase
