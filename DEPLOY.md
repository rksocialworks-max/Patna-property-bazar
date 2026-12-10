# 🚀 डिप्लॉय गाइड — GitHub + Firebase

यह गाइड बताती है कि इस प्रोजेक्ट को GitHub पर कैसे रखें और Firebase पर लाइव कैसे करें।
प्रोजेक्ट पहले से जुड़ा हुआ है: Firebase `patnaproperty-3aaf2`, GitHub
`rksocialworks-max/Patna-property-bazar`, लाइव साइट https://patnaproperty-3aaf2.web.app

---

## 1. लोकल बिल्ड और डिप्लॉय

```bash
npm install
npm run build
firebase login
firebase deploy --only hosting,firestore:rules --project patnaproperty-3aaf2
```

`firebase.json` में Hosting (`dist/`), SPA rewrite, सुरक्षा हेडर और Firestore rules/indexes
सब जुड़े हुए हैं। `.firebaserc` डिफ़ॉल्ट प्रोजेक्ट बताता है, इसलिए `--project` छोड़ा भी जा सकता है।

## 2. ऑटो-डिप्लॉय (GitHub Actions)

`.github/workflows/deploy.yml` हर `main` push पर (और manual *Run workflow* पर) साइट और
Firestore rules डिप्लॉय करता है।

### 2.1 सर्विस अकाउंट

1. Firebase Console → ⚙️ Project settings → **Service accounts** → **Generate new private key**
2. JSON फ़ाइल सुरक्षित रखें — Git में कभी न डालें।

सर्विस अकाउंट को ये roles चाहिए (IAM में जोड़ें):

- `Firebase Hosting Admin` (`roles/firebasehosting.admin`)
- `Firebase Rules Admin` (`roles/firebaserules.admin`)
- `API Keys Viewer` (`roles/serviceusage.apiKeysViewer`)

### 2.2 GitHub secret

Repository → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

| Secret नाम | मान |
| --- | --- |
| `FIREBASE_SERVICE_ACCOUNT` | सर्विस अकाउंट JSON फ़ाइल का पूरा टेक्स्ट |

बस — अगले push से साइट अपने आप अपडेट होगी। Actions टैब में *Deploy to Firebase* रन दिखेगा।

## 3. डेटा मॉडल

| Collection | उद्देश्य | पढ़ने की अनुमति |
| --- | --- | --- |
| `ppb_listings` | संपत्ति सूचियाँ | `approved` सार्वजनिक; मालिक अपनी सभी; admin सब |
| `ppb_reviews` | ग्राहक समीक्षाएँ | `approved` सार्वजनिक; मालिक अपनी; admin सब |
| `ppb_enquiries` | पूछताछ | केवल admin |

- नई सूची/समीक्षा हमेशा `status: 'pending'` के साथ बनती है और admin स्वीकृति के बाद दिखती है।
- पुराने `properties` और `reviews` collections के rules ज्यों-के-त्यों रखे गए हैं।
- Admin allowlist `firestore.rules` में: `rksocialworks@gmail.com`, `rkroy1990@zohomail.in`।

### नमूना डेटा (सीड)

```bash
node scripts/seed-firestore.mjs          # खाली होने पर 10 सूचियाँ + 3 समीक्षाएँ
node scripts/seed-firestore.mjs --force  # दोबारा लिखें
```

स्क्रिप्ट Firebase CLI के लॉगिन टोकन से चलती है (या `FIREBASE_ACCESS_TOKEN` दें)।
परीक्षण डेटा हटाने के लिए `node scripts/cleanup-qa.mjs`।

## 4. कस्टम डोमेन

Firebase Console → Hosting → **Add custom domain** → डोमेन जोड़ें → दिए गए DNS रिकॉर्ड
(A रिकॉर्ड + `TXT`/`CNAME`) अपने डोमेन प्रदाता पर सेट करें। SSL Firebase अपने आप जोड़ देगा।

## 5. ज़रूरी बातें

- `.env` और सर्विस अकाउंट JSON कभी commit न करें (`.gitignore` में शामिल हैं)।
- Firebase web config सार्वजनिक होती है — असली सुरक्षा Firestore Rules और Auth से आती है।
- Firebase Console → Authentication → Sign-in method में **Email/Password** चालू रहना चाहिए।
- नियम बदलने के बाद `firebase deploy --only firestore:rules` ज़रूर चलाएँ।
