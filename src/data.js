// केंद्रीय डेटा और फ़ॉर्मेटिंग हेल्पर — UI से अलग रखे गए हैं ताकि रखरखाव आसान हो।

export const SITE_URL = 'https://patnaproperty-3aaf2.web.app'

export const contact = {
  phone: '+91 90000 00000',
  email: 'hello@patnapropertybazar.in',
  address: 'पटना, बिहार, भारत'
}

export const STORAGE_KEYS = {
  listings: 'ppb-listings-v4',
  reviews: 'ppb-reviews-v4',
  saved: 'ppb-saved-v4',
  enquiries: 'ppb-enquiries-v4'
}

export const img = (id, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const money = (n) => '₹' + new Intl.NumberFormat('en-IN').format(n)

export const priceLabel = (p) => {
  if (p.purpose === 'rent') return `${money(p.price)}/माह`
  if (p.price >= 10000000) return `₹${(p.price / 10000000).toFixed(2).replace(/\.00$/, '')} करोड़`
  return `₹${(p.price / 100000).toFixed(2).replace(/\.00$/, '')} लाख`
}

export const categoryLabel = {
  Apartment: 'अपार्टमेंट',
  Plot: 'भूखंड',
  Villa: 'विला',
  House: 'मकान',
  Commercial: 'व्यावसायिक'
}

export const categories = [
  { key: 'Apartment', label: 'अपार्टमेंट', sub: 'फ्लैट और आवास', icon: 'Building2', tint: 'blue' },
  { key: 'Plot', label: 'भूखंड', sub: 'आवासीय और व्यावसायिक', icon: 'MapPin', tint: 'green' },
  { key: 'Villa', label: 'विला', sub: 'लक्ज़री स्वतंत्र घर', icon: 'Home', tint: 'gold' },
  { key: 'House', label: 'मकान', sub: 'स्वतंत्र पारिवारिक घर', icon: 'Home', tint: 'rose' },
  { key: 'Commercial', label: 'व्यावसायिक', sub: 'दुकानें, कार्यालय और अधिक', icon: 'Warehouse', tint: 'violet' }
]

export const seedListings = [
  {
    id: 101, title: 'एमराल्ड रेसिडेंसीज़', category: 'Apartment', purpose: 'sale', price: 12800000,
    locality: 'दानापुर', city: 'पटना', beds: 3, baths: 3, area: 1820, image: img('photo-1600596542815-ffad4c1539a9'),
    verified: true, featured: true, posted: '2 दिन पहले', builder: 'एमराल्ड डेवलपर्स',
    description: 'सुरुचिपूर्ण ढंग से डिज़ाइन किया गया 3 बीएचके निवास — प्रीमियम फिनिश, हरित परिवेश और बेहतरीन कनेक्टिविटी के साथ।',
    amenities: ['क्लबहाउस', 'स्विमिंग पूल', '24×7 सुरक्षा', 'पावर बैकअप']
  },
  {
    id: 102, title: 'गार्डन व्यू अपार्टमेंट', category: 'Apartment', purpose: 'sale', price: 7600000,
    locality: 'बेली रोड', city: 'पटना', beds: 2, baths: 2, area: 1240, image: img('photo-1600607687939-ce8a6c25118c'),
    verified: true, featured: true, posted: '5 दिन पहले', builder: 'सत्यापित मालिक',
    description: 'हवादार और रोशन अपार्टमेंट — बगीचे का दृश्य, मॉड्यूलर रसोई और स्कूलों व मेट्रो स्टेशनों से निकटता।',
    amenities: ['लिफ़्ट', 'पार्किंग', 'सीसीटीवी', 'बालकनी']
  },
  {
    id: 103, title: 'प्रीमियम आवासीय भूखंड', category: 'Plot', purpose: 'sale', price: 3900000,
    locality: 'बिहारशरीफ', city: 'नालंदा', beds: 0, baths: 0, area: 2400, image: img('photo-1500382017468-9049fed747ef'),
    verified: true, featured: false, posted: '1 सप्ताह पहले', builder: 'सत्यापित मालिक',
    description: 'विकसित हो रहे इलाके में स्पष्ट टाइटल वाला कोना भूखंड — चौड़ी सड़कें और आवश्यक सुविधाएँ निकट।',
    amenities: ['स्पष्ट टाइटल', 'कोना भूखंड', 'चौड़ी सड़क', 'उपयोगिताएँ']
  },
  {
    id: 104, title: 'ग्रीन ओक्स विला', category: 'Villa', purpose: 'sale', price: 18500000,
    locality: 'साहर शाहबाज़पुर', city: 'पटना', beds: 4, baths: 4, area: 3200, image: img('photo-1613977257363-707ba9348227'),
    verified: true, featured: true, posted: '3 दिन पहले', builder: 'ग्रीन ओक्स रियल्टी',
    description: 'निजी लॉन, समकालीन वास्तुकला और शांत गेटेड कॉलोनी में एक भव्य स्वतंत्र विला।',
    amenities: ['निजी बगीचा', 'गेटेड कॉलोनी', 'क्लबहाउस', 'सेवक कक्ष']
  },
  {
    id: 105, title: 'बोधगया के पास पारिवारिक घर', category: 'House', purpose: 'sale', price: 6200000,
    locality: 'बोधगया', city: 'गया', beds: 4, baths: 3, area: 2100, image: img('photo-1600047509807-ba8f99d2cdde'),
    verified: false, featured: false, posted: '1 सप्ताह पहले', builder: 'मालिक की सूची',
    description: 'शांत इलाके में विशाल स्वतंत्र घर — बढ़ते परिवार के लिए मूल्य और स्थान का बेहतरीन संतुलन।',
    amenities: ['पार्किंग', 'छत', 'मंदिर के पास', 'जल आपूर्ति']
  },
  {
    id: 106, title: 'स्काईलाइन लक्ज़री विला', category: 'Villa', purpose: 'sale', price: 24500000,
    locality: 'कंकड़बाग', city: 'पटना', beds: 5, baths: 5, area: 4200, image: img('photo-1600585154340-be6161a56a0c'),
    verified: true, featured: true, posted: 'आज', builder: 'स्काईलाइन होम्स',
    description: 'विस्तृत रहने की जगह, आयातित फिटिंग, होम थिएटर और निजी स्विमिंग पूल वाला एक प्रतिष्ठित विला।',
    amenities: ['निजी पूल', 'होम थिएटर', 'स्मार्ट होम', '3 कार पार्किंग']
  },
  {
    id: 107, title: 'किराये पर सुसज्जित 2 बीएचके', category: 'Apartment', purpose: 'rent', price: 32000,
    locality: 'कंकड़बाग', city: 'पटना', beds: 2, baths: 2, area: 1080, image: img('photo-1600566753190-17f0baa2a6c3'),
    verified: true, featured: true, posted: '1 दिन पहले', builder: 'सत्यापित मालिक',
    description: 'आधुनिक फर्नीचर के साथ पूरी तरह सुसज्जित फ्लैट — तुरंत रहने योग्य, स्कूलों और कार्यालयों के निकट।',
    amenities: ['सुसज्जित', 'लिफ़्ट', 'पार्किंग', 'सीसीटीवी']
  },
  {
    id: 108, title: 'कॉर्पोरेट कार्यालय स्थान', category: 'Commercial', purpose: 'rent', price: 85000,
    locality: 'बोरिंग रोड', city: 'पटना', beds: 0, baths: 2, area: 1800, image: img('photo-1497366754035-f200968a6e72'),
    verified: true, featured: false, posted: '4 दिन पहले', builder: 'बिज़नेस हब',
    description: 'प्रमुख व्यावसायिक क्षेत्र में प्रीमियम कार्यालय स्थान — सम्मेलन सुविधाएँ और पर्याप्त पार्किंग।',
    amenities: ['सुसज्जित', 'सम्मेलन कक्ष', 'पार्किंग', '24×7 प्रवेश']
  },
  {
    id: 109, title: 'किराये पर आरामदायक पारिवारिक फ्लैट', category: 'Apartment', purpose: 'rent', price: 18500,
    locality: 'फुलवारीशरीफ', city: 'पटना', beds: 2, baths: 1, area: 920, image: img('photo-1600607687920-4e2a09cf159d'),
    verified: false, featured: false, posted: '6 दिन पहले', builder: 'मालिक की सूची',
    description: 'सार्वजनिक परिवहन से आसान पहुँच वाले मिलनसार इलाके में किफ़ायती और सुव्यवस्थित फ्लैट।',
    amenities: ['बालकनी', 'जल आपूर्ति', 'मेट्रो के पास', 'पार्किंग']
  },
  {
    id: 110, title: 'आधुनिक विला किराये पर', category: 'Villa', purpose: 'rent', price: 72000,
    locality: 'दानापुर', city: 'पटना', beds: 3, baths: 3, area: 2400, image: img('photo-1600573472550-8090b5e0745e'),
    verified: true, featured: true, posted: '2 दिन पहले', builder: 'सत्यापित मालिक',
    description: 'सुंदर बगीचे, मॉड्यूलर रसोई और शांत परिवेश वाला विला किराये पर उपलब्ध।',
    amenities: ['बगीचा', 'सुसज्जित', 'पार्किंग', 'सुरक्षा']
  }
]

export const seedReviews = [
  { id: 1, name: 'राहुल कुमार', role: 'गृह खरीदार · पटना', rating: 5, text: 'सत्यापित सूचियों और पसंदीदा सुविधा ने हमारी खोज के कई हफ़्ते बचा दिए। हमने दानापुर में सुंदर 3 बीएचके ढूँढा और पूरी प्रक्रिया पारदर्शी लगी।', date: '12 नवंबर 2026' },
  { id: 2, name: 'प्रिया सिन्हा', role: 'संपत्ति मालिक · नालंदा', rating: 5, text: 'मैंने यहाँ अपना भूखंड पोस्ट किया और कुछ ही दिनों में वास्तविक पूछताछ मिलीं। पोस्टिंग फ़ॉर्म सरल था और डेमो डैशबोर्ड उपयोग में आसान है।', date: '04 नवंबर 2026' },
  { id: 3, name: 'अमित रंजन', role: 'किरायेदार · कंकड़बाग', rating: 4, text: 'किराये का अलग अनुभाग और फ़िल्टर ने काम आसान किया। सुसज्जित विकल्पों की तुलना करना बहुत सरल था। समीक्षाएँ प्रामाणिक लगीं।', date: '28 अक्टूबर 2026' }
]

export const quotes = [
  {
    text: 'अप्प दीपो भव।',
    meaning: 'स्वयं अपने दीपक बनो।',
    author: 'भगवान बुद्ध',
    place: 'बोधगया, बिहार'
  },
  {
    text: 'क्षमा शोभती उस भुजंग को, जिसके पास गरल हो।',
    meaning: 'शक्ति के साथ क्षमा ही सच्चा सौंदर्य है।',
    author: 'रामधारी सिंह ‘दिनकर’',
    place: 'बेगूसराय, बिहार'
  },
  {
    text: 'जहाँ गंगा की धारा और ज्ञान की परंपरा साथ बहती है, वही बिहार है।',
    meaning: 'ज्ञान, शौर्य और संस्कृति की पावन भूमि।',
    author: 'बिहार की भूमि',
    place: 'प्रेरक पंक्ति'
  }
]

export const insights = [
  { area: 'दानापुर', rate: '₹6,200 / वर्गफुट', growth: '+8.4%', width: 88 },
  { area: 'बेली रोड', rate: '₹7,450 / वर्गफुट', growth: '+11.2%', width: 96 },
  { area: 'कंकड़बाग', rate: '₹6,900 / वर्गफुट', growth: '+7.6%', width: 82 },
  { area: 'बिहारशरीफ', rate: '₹3,100 / वर्गफुट', growth: '+5.9%', width: 62 },
  { area: 'गया', rate: '₹3,850 / वर्गफुट', growth: '+6.5%', width: 70 }
]

export const budgetSale = [
  { label: 'कोई भी बजट', min: 0, max: Infinity },
  { label: '₹50 लाख से कम', min: 0, max: 5000000 },
  { label: '₹50 लाख – ₹1 करोड़', min: 5000000, max: 10000000 },
  { label: '₹1 करोड़ – ₹2 करोड़', min: 10000000, max: 20000000 },
  { label: '₹2 करोड़ से अधिक', min: 20000000, max: Infinity }
]

export const budgetRent = [
  { label: 'कोई भी बजट', min: 0, max: Infinity },
  { label: '₹25 हज़ार से कम', min: 0, max: 25000 },
  { label: '₹25 हज़ार – ₹50 हज़ार', min: 25000, max: 50000 },
  { label: '₹50 हज़ार से अधिक', min: 50000, max: Infinity }
]

export const sortOptions = ['अनुशंसित', 'मूल्य: कम से अधिक', 'मूल्य: अधिक से कम', 'नवीनतम पहले']

export const ANY_BUDGET = 'कोई भी बजट'
export const ANY_BEDS = 'कोई भी बीएचके'
export const ANY_LOCALITY = 'सभी इलाके'
