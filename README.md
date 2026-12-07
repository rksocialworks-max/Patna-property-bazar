# पटना प्रॉपर्टी बाज़ार · Patna Property Bazar

**🔴 लाइव:** [patnaproperty-3aaf2.web.app](https://patnaproperty-3aaf2.web.app)

बिहार का प्रीमियम प्रॉपर्टी प्लेटफ़ॉर्म — 99acres जैसी सुविधाओं के साथ, पूरी तरह हिंदी (देवनागरी) में।

A premium property portal for Bihar, built with React + Vite. Buy and rent sections, five property categories, smart filters, shortlisting, enquiries, reviews, price insights and an EMI calculator.

---

## ✨ मुख्य सुविधाएँ

| सुविधा | विवरण |
| --- | --- |
| अलग श्रेणियाँ | अपार्टमेंट, भूखंड, विला, मकान, व्यावसायिक |
| खरीद / किराया | दोनों के अलग अनुभाग, अलग फ़िल्टर और बजट |
| स्मार्ट फ़िल्टर | श्रेणी, बजट, बीएचके, इलाका, क्रमबद्धता |
| पसंदीदा | किसी भी संपत्ति को सहेजें, नेवबार में गिनती |
| पूछताछ | हर सूची पर एन्क्वायरी फ़ॉर्म |
| संपत्ति पोस्टिंग | बिक्री/किराया, मूल्य, क्षेत्रफल, फ़ोटो लिंक |
| समीक्षाएँ | ग्राहक समीक्षा कार्ड + नई समीक्षा फ़ॉर्म |
| मूल्य विश्लेषण | इलाकेवार दर और वार्षिक वृद्धि |
| ईएमआई कैलकुलेटर | राशि, ब्याज दर और अवधि |
| बिहार की वाणी | बुद्ध और दिनकर की प्रेरक पंक्तियाँ |
| एसईओ | मेटा टैग, Open Graph, Twitter Card, JSON-LD |

## 🧱 तकनीक

- **React 18** + **Vite 6**
- **lucide-react** आइकन
- **Firebase SDK** (Auth / Firestore / Storage) — वैकल्पिक, `.env` से सक्रिय होता है
- **localStorage** डेमो डेटा स्टोर

## 🚀 लोकल पर चलाएँ

```bash
npm install
npm run dev
```

ब्राउज़र में `http://localhost:5173` खोलें।

## 🏗️ बिल्ड

```bash
npm run build      # dist/ बनता है
npm run preview    # बिल्ड को लोकल पर देखें
```

## 🔥 Firebase Hosting पर डिप्लॉय

```bash
npm install -g firebase-tools
firebase login
firebase use --add        # अपना प्रोजेक्ट चुनें
npm run deploy            # build + deploy
```

`firebase.json` में `public: "dist"` और SPA rewrite पहले से सेट है।

## 🔐 पर्यावरण चर (.env)

`.env.example` की प्रतिलिपि बनाकर `.env` नाम दें:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

> `.env` को कभी Git में अपलोड न करें। Firebase वेब कॉन्फ़िग सार्वजनिक होती है — असली सुरक्षा Firestore Rules और Auth से आती है।

## 📁 फ़ोल्डर संरचना

```
├── index.html            # मेटा, SEO, JSON-LD, noscript
├── firebase.json         # Hosting कॉन्फ़िग + सुरक्षा व कैश हेडर
├── public/
│   ├── robots.txt        # क्रॉलर निर्देश
│   ├── sitemap.xml       # साइटमैप
│   ├── manifest.webmanifest
│   └── favicon.svg
├── src/
│   ├── App.jsx           # पेज संरचना और व्यवहार
│   ├── style.css         # प्रीमियम थीम
│   ├── data.js           # सैंपल डेटा और साझा हेल्पर
│   ├── firebase.js       # वैकल्पिक, लेज़ी-लोड Firebase
│   ├── components/       # Modal, PropertyCard, FilterBar, ErrorBoundary
│   └── main.jsx
└── README-HINDI.md       # विस्तृत हिंदी गाइड
```

## ⚠️ डेमो मोड की सीमाएँ

अभी सूचियाँ, समीक्षाएँ, पसंदीदा और पूछताछ ब्राउज़र के `localStorage` में सहेजी जाती हैं। लाइव लॉन्च से पहले आवश्यक:

- Firebase Authentication + भूमिका-आधारित पहुँच
- Firestore में सूचियाँ और समीक्षाएँ
- Firebase Storage में चित्र अपलोड
- व्यवस्थापक मॉडरेशन पैनल
- Firestore और Storage सुरक्षा नियम

## 📄 लाइसेंस

निजी प्रोजेक्ट। सर्वाधिकार सुरक्षित।
