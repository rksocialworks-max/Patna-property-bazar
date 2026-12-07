# 🚀 डिप्लॉय गाइड — GitHub + Firebase Hosting

यह गाइड बताती है कि इस प्रोजेक्ट को GitHub पर कैसे रखें और Firebase Hosting पर लाइव कैसे करें।

---

## 1. GitHub रिपॉज़िटरी

### विकल्प A — रिपॉज़िटरी पहले से बनी है

```bash
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

### विकल्प B — नई रिपॉज़िटरी बनानी है

1. https://github.com/new खोलें
2. नाम दें: `patna-property-bazar`
3. Public या Private चुनें (README/गिटइग्नोर न जोड़ें — फ़ाइलें पहले से हैं)
4. Create repository दबाएँ
5. फिर:

```bash
git remote add origin https://github.com/<username>/patna-property-bazar.git
git push -u origin main
```

## 2. Firebase प्रोजेक्ट चुनें

```bash
firebase login
firebase use --add
```

सूची में से प्रोजेक्ट चुनें और alias `default` दें। इससे `.firebaserc` बन जाएगा:

```json
{ "projects": { "default": "your-project-id" } }
```

## 3. पहला डिप्लॉय (मैन्युअल)

```bash
npm run build
firebase deploy --only hosting
```

सफल होने पर पता मिलेगा:

```
Hosting URL: https://<project-id>.web.app
```

## 4. ऑटो-डिप्लॉय (GitHub Actions) — वैकल्पिक

वर्कफ़्लो फ़ाइल `.github/workflows/deploy.yml` पहले से मौजूद है, पर अभी **manual** है।
`main` पर हर push से अपने आप डिप्लॉय करने के लिए:

### 4.1 सर्विस अकाउंट बनाएँ

1. https://console.firebase.google.com/ → अपना प्रोजेक्ट
2. ⚙️ Project settings → **Service accounts**
3. **Generate new private key** → JSON फ़ाइल डाउनलोड होगी

> यह JSON किसी को न दें और Git में कभी न डालें।

### 4.2 GitHub में secret जोड़ें

Repository → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

| Secret नाम | मान |
| --- | --- |
| `FIREBASE_SERVICE_ACCOUNT` | सर्विस अकाउंट JSON फ़ाइल का पूरा टेक्स्ट |

### 4.3 push ट्रिगर चालू करें

`.github/workflows/deploy.yml` में `on:` के नीचे वाली टिप्पणी हटाएँ:

```yaml
on:
  push:
    branches: [main]
  workflow_dispatch:
```

फिर commit और push करें। अगली बार से हर push पर साइट अपने आप अपडेट होगी।
तुरंत चलाना हो तो Actions टैब → *Deploy to Firebase Hosting* → **Run workflow**।


## 5. कस्टम डोमेन (वैकल्पिक)

Firebase Console → Hosting → **Add custom domain** → डोमेन जोड़ें → दिए गए DNS रिकॉर्ड अपने डोमेन प्रदाता पर सेट करें।

## 6. ज़रूरी बातें

- `.env` और सर्विस अकाउंट JSON कभी commit न करें (`.gitignore` में पहले से शामिल हैं)।
- Firebase web config सार्वजनिक होती है — सुरक्षा Firestore Rules और Auth से आती है।
- लाइव लॉन्च से पहले Authentication, Firestore और Storage के नियम बनाएँ।
