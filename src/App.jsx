import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Bath, BedDouble, Building2, Calculator,
  Camera, CheckCircle2, ChevronDown, Facebook, Heart, Home, Instagram, KeyRound,
  MapPin, Maximize2, Menu, MessageCircle, Phone, PlusCircle, Search, ShieldCheck,
  SlidersHorizontal, Sparkles, Star, TrendingUp, User, Warehouse, X, Youtube
} from 'lucide-react'
import { firebaseConfigured } from './firebase'

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`
const money = (n) => '₹' + new Intl.NumberFormat('en-IN').format(n)
const priceLabel = (p) => {
  if (p.purpose === 'rent') return `${money(p.price)}/माह`
  if (p.price >= 10000000) return `₹${(p.price / 10000000).toFixed(2).replace(/\.00$/, '')} करोड़`
  return `₹${(p.price / 100000).toFixed(2).replace(/\.00$/, '')} लाख`
}

const categoryLabel = {
  Apartment: 'अपार्टमेंट',
  Plot: 'भूखंड',
  Villa: 'विला',
  House: 'मकान',
  Commercial: 'व्यावसायिक'
}

const categories = [
  { key: 'Apartment', label: 'अपार्टमेंट', sub: 'फ्लैट और आवास', icon: Building2, count: '1,240+', tint: 'blue' },
  { key: 'Plot', label: 'भूखंड', sub: 'आवासीय और व्यावसायिक', icon: MapPin, count: '860+', tint: 'green' },
  { key: 'Villa', label: 'विला', sub: 'लक्ज़री स्वतंत्र घर', icon: Home, count: '320+', tint: 'gold' },
  { key: 'House', label: 'मकान', sub: 'स्वतंत्र पारिवारिक घर', icon: Home, count: '540+', tint: 'rose' },
  { key: 'Commercial', label: 'व्यावसायिक', sub: 'दुकानें, कार्यालय और अधिक', icon: Warehouse, count: '410+', tint: 'violet' }
]

const seedListings = [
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

const seedReviews = [
  { id: 1, name: 'राहुल कुमार', role: 'गृह खरीदार · पटना', rating: 5, text: 'सत्यापित सूचियों और पसंदीदा सुविधा ने हमारी खोज के कई हफ़्ते बचा दिए। हमने दानापुर में सुंदर 3 बीएचके ढूँढा और पूरी प्रक्रिया पारदर्शी लगी।', date: '12 नवंबर 2026' },
  { id: 2, name: 'प्रिया सिन्हा', role: 'संपत्ति मालिक · नालंदा', rating: 5, text: 'मैंने यहाँ अपना भूखंड पोस्ट किया और कुछ ही दिनों में वास्तविक पूछताछ मिलीं। पोस्टिंग फ़ॉर्म सरल था और डेमो डैशबोर्ड उपयोग में आसान है।', date: '04 नवंबर 2026' },
  { id: 3, name: 'अमित रंजन', role: 'किरायेदार · कंकड़बाग', rating: 4, text: 'किराये का अलग अनुभाग और फ़िल्टर ने काम आसान किया। सुसज्जित विकल्पों की तुलना करना बहुत सरल था। समीक्षाएँ प्रामाणिक लगीं।', date: '28 अक्टूबर 2026' }
]

const quotes = [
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

const insights = [
  { area: 'दानापुर', rate: '₹6,200 / वर्गफुट', growth: '+8.4%', width: 88 },
  { area: 'बेली रोड', rate: '₹7,450 / वर्गफुट', growth: '+11.2%', width: 96 },
  { area: 'कंकड़बाग', rate: '₹6,900 / वर्गफुट', growth: '+7.6%', width: 82 },
  { area: 'बिहारशरीफ', rate: '₹3,100 / वर्गफुट', growth: '+5.9%', width: 62 },
  { area: 'गया', rate: '₹3,850 / वर्गफुट', growth: '+6.5%', width: 70 }
]

const budgetSale = [
  { label: 'कोई भी बजट', min: 0, max: Infinity },
  { label: '₹50 लाख से कम', min: 0, max: 5000000 },
  { label: '₹50 लाख – ₹1 करोड़', min: 5000000, max: 10000000 },
  { label: '₹1 करोड़ – ₹2 करोड़', min: 10000000, max: 20000000 },
  { label: '₹2 करोड़ से अधिक', min: 20000000, max: Infinity }
]
const budgetRent = [
  { label: 'कोई भी बजट', min: 0, max: Infinity },
  { label: '₹25 हज़ार से कम', min: 0, max: 25000 },
  { label: '₹25 हज़ार – ₹50 हज़ार', min: 25000, max: 50000 },
  { label: '₹50 हज़ार से अधिक', min: 50000, max: Infinity }
]

function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* संग्रहण उपलब्ध नहीं */ }
  }, [key, value])
  return [value, setValue]
}

function Stat({ icon: Icon, value, label }) {
  return <div className="stat"><span className="stat-icon"><Icon size={19} /></span><div><b>{value}</b><small>{label}</small></div></div>
}

function SectionHead({ eyebrow, title, subtitle, action }) {
  return (
    <div className="section-head">
      <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{subtitle}</p></div>
      {action}
    </div>
  )
}

function PropertyCard({ p, saved, onSave, onEnquire, onTour, onDetails }) {
  return (
    <article className="property-card">
      <div className="card-media">
        <img src={p.image} alt={p.title} loading="lazy" onError={(e) => { e.currentTarget.src = img('photo-1600585154340-be6161a56a0c') }} />
        <div className="card-badges">
          {p.featured && <span className="badge featured"><Sparkles size={12} /> विशेष</span>}
          {p.verified ? <span className="badge verified"><BadgeCheck size={12} /> सत्यापित</span> : <span className="badge pending">समीक्षा में</span>}
        </div>
        <button className={`heart ${saved ? 'on' : ''}`} onClick={() => onSave(p.id)} aria-label="संपत्ति पसंदीदा में जोड़ें"><Heart size={18} fill={saved ? 'currentColor' : 'none'} /></button>
        <span className="purpose-pill">{p.purpose === 'sale' ? 'बिक्री हेतु' : 'किराये हेतु'}</span>
      </div>
      <div className="card-body">
        <div className="card-top"><span className="category-tag">{categoryLabel[p.category] || p.category}</span><small>{p.posted}</small></div>
        <h3>{p.title}</h3>
        <p className="location"><MapPin size={14} /> {p.locality}, {p.city}</p>
        <div className="specs">
          {p.beds > 0 && <span><BedDouble size={15} /> {p.beds} बीएचके</span>}
          {p.baths > 0 && <span><Bath size={15} /> {p.baths} स्नानघर</span>}
          <span><Maximize2 size={15} /> {money(p.area)} वर्गफुट</span>
        </div>
        <p className="description">{p.description}</p>
        <div className="amenities">{p.amenities.slice(0, 3).map((a) => <span key={a}><CheckCircle2 size={12} /> {a}</span>)}</div>
        <div className="card-footer">
          <div><b className="price">{priceLabel(p)}</b><small>{p.builder}</small></div>
          <div className="card-actions">
            <button className="icon-btn" title="आभासी भ्रमण (डेमो)" onClick={() => onTour(p)}><Camera size={16} /></button>
            <button className="icon-btn" title="विवरण देखें" onClick={() => onDetails(p)}><ArrowUpRight size={16} /></button>
            <button className="primary small" onClick={() => onEnquire(p)}><Phone size={14} /> संपर्क करें</button>
          </div>
        </div>
      </div>
    </article>
  )
}

function FilterBar({ kind, setKind, budget, setBudget, beds, setBeds, locality, setLocality, sort, setSort, budgets, localities, savedOnly, setSavedOnly, savedCount }) {
  return (
    <div className="filterbar">
      <div className="filter-row">
        <div className="chips">
          {['All', ...categories.map((c) => c.key)].map((k) => (
            <button key={k} className={kind === k ? 'chosen' : ''} onClick={() => setKind(k)}>{k === 'All' ? 'सभी प्रकार' : categoryLabel[k]}</button>
          ))}
        </div>
        <div className="selects">
          <label><select value={budget} onChange={(e) => setBudget(e.target.value)}>{budgets.map((b) => <option key={b.label} value={b.label}>{b.label}</option>)}</select><ChevronDown size={14} /></label>
          {beds && <label><select value={beds} onChange={(e) => setBeds(e.target.value)}><option>कोई भी बीएचके</option><option>1 बीएचके</option><option>2 बीएचके</option><option>3 बीएचके</option><option>4+ बीएचके</option></select><ChevronDown size={14} /></label>}
          <label><select value={locality} onChange={(e) => setLocality(e.target.value)}><option>सभी इलाके</option>{localities.map((l) => <option key={l}>{l}</option>)}</select><ChevronDown size={14} /></label>
          <label><select value={sort} onChange={(e) => setSort(e.target.value)}><option>अनुशंसित</option><option>मूल्य: कम से अधिक</option><option>मूल्य: अधिक से कम</option><option>नवीनतम पहले</option></select><ChevronDown size={14} /></label>
        </div>
      </div>
      <button className={`saved-toggle ${savedOnly ? 'on' : ''}`} onClick={() => setSavedOnly(!savedOnly)}><Heart size={14} fill={savedOnly ? 'currentColor' : 'none'} /> पसंदीदा ({savedCount})</button>
    </div>
  )
}

function ListingGrid({ items, saved, onSave, onEnquire, onTour, onDetails, emptyText }) {
  if (!items.length) return <div className="empty"><SlidersHorizontal size={26} /><b>{emptyText}</b><span>दूसरा इलाका, श्रेणी या बजट आज़माएँ।</span></div>
  return <div className="cards">{items.map((p) => <PropertyCard key={p.id} p={p} saved={saved.includes(p.id)} onSave={onSave} onEnquire={onEnquire} onTour={onTour} onDetails={onDetails} />)}</div>
}

export default function App() {
  const [listings, setListings] = useStored('ppb-listings-v3', seedListings)
  const [reviews, setReviews] = useStored('ppb-reviews-v3', seedReviews)
  const [saved, setSaved] = useStored('ppb-saved-v3', [])
  const [enquiries, setEnquiries] = useStored('ppb-enquiries-v3', [])

  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [enquiryFor, setEnquiryFor] = useState(null)
  const [postOpen, setPostOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)

  const [heroPurpose, setHeroPurpose] = useState('sale')
  const [heroQuery, setHeroQuery] = useState('')
  const [heroKind, setHeroKind] = useState('All')
  const [heroBudget, setHeroBudget] = useState('कोई भी बजट')

  const [buy, setBuy] = useState({ kind: 'All', budget: 'कोई भी बजट', beds: 'कोई भी बीएचके', locality: 'सभी इलाके', sort: 'अनुशंसित', savedOnly: false })
  const [rent, setRent] = useState({ kind: 'All', budget: 'कोई भी बजट', locality: 'सभी इलाके', sort: 'अनुशंसित', savedOnly: false })

  const [emi, setEmi] = useState({ amount: 5000000, rate: 8.5, years: 20 })

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3800)
    return () => clearTimeout(t)
  }, [toast])

  const localities = useMemo(() => [...new Set(listings.map((p) => p.locality))].sort(), [listings])

  function filterList(items, f) {
    const q = heroQuery.trim().toLowerCase()
    let out = items.filter((p) => {
      if (f.savedOnly && !saved.includes(p.id)) return false
      if (f.kind !== 'All' && p.category !== f.kind) return false
      if (f.locality !== 'सभी इलाके' && p.locality !== f.locality) return false
      if (q && !`${p.title} ${p.locality} ${p.city} ${categoryLabel[p.category] || ''}`.toLowerCase().includes(q)) return false
      const b = [...budgetSale, ...budgetRent].find((x) => x.label === f.budget)
      if (b && (p.price < b.min || p.price > b.max)) return false
      if (f.beds && f.beds !== 'कोई भी बीएचके') {
        const need = Number(f.beds.charAt(0))
        if (f.beds.startsWith('4+') ? p.beds < 4 : p.beds !== need) return false
      }
      return true
    })
    if (f.sort === 'मूल्य: कम से अधिक') out = [...out].sort((a, b) => a.price - b.price)
    if (f.sort === 'मूल्य: अधिक से कम') out = [...out].sort((a, b) => b.price - a.price)
    if (f.sort === 'नवीनतम पहले') out = [...out].sort((a, b) => b.id - a.id)
    return out
  }

  const saleItems = useMemo(() => filterList(listings.filter((p) => p.purpose === 'sale'), buy), [listings, buy, saved, heroQuery])
  const rentItems = useMemo(() => filterList(listings.filter((p) => p.purpose === 'rent'), rent), [listings, rent, saved, heroQuery])

  const emiResult = useMemo(() => {
    const p = Number(emi.amount), r = Number(emi.rate) / 1200, n = Number(emi.years) * 12
    if (!p || !n) return 0
    return Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1))
  }, [emi])

  const updateBuy = (patch) => setBuy((s) => ({ ...s, ...patch }))
  const updateRent = (patch) => setRent((s) => ({ ...s, ...patch }))

  function scrollTo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setMenuOpen(false)
  }

  function heroSearch(e) {
    e.preventDefault()
    const patch = { kind: heroKind, budget: heroBudget }
    if (heroPurpose === 'sale') updateBuy(patch)
    else updateRent(patch)
    scrollTo(heroPurpose === 'sale' ? 'buy' : 'rent')
    setToast(`${heroPurpose === 'sale' ? 'खरीद' : 'किराये'} के परिणाम अपडेट किए गए`)
  }

  function toggleSave(id) {
    const on = saved.includes(id)
    setSaved(on ? saved.filter((x) => x !== id) : [...saved, id])
    setToast(on ? 'पसंदीदा से हटाया गया' : 'पसंदीदा में जोड़ा गया')
  }

  function submitEnquiry(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setEnquiries((prev) => [...prev, {
      id: Date.now(), property: enquiryFor.title, name: f.get('name'), phone: f.get('phone'), message: f.get('message'), date: new Date().toLocaleDateString('hi-IN')
    }])
    setToast('पूछताछ सहेजी गई। लाइव पूछताछ के लिए बैकएंड आवश्यक है।')
    setEnquiryFor(null)
  }

  function submitListing(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const purpose = f.get('purpose')
    const item = {
      id: Date.now(), title: f.get('title'), category: f.get('category'), purpose,
      price: Number(f.get('price')), locality: f.get('locality'), city: f.get('city') || 'पटना',
      beds: Number(f.get('beds') || 0), baths: Number(f.get('baths') || 0), area: Number(f.get('area')),
      image: f.get('image') || img('photo-1600585154340-be6161a56a0c'), verified: false, featured: false,
      posted: 'अभी', builder: f.get('name') || 'मालिक की सूची', description: f.get('description') || 'नई डेमो सूची।',
      amenities: ['नई सूची', 'मालिक द्वारा पोस्ट', 'सत्यापन लंबित'], contact: f.get('phone')
    }
    setListings((prev) => [item, ...prev])
    setPostOpen(false)
    setToast('सूची डेमो मोड में जोड़ी गई — समीक्षा लंबित')
    setTimeout(() => scrollTo(purpose === 'rent' ? 'rent' : 'buy'), 100)
  }

  function submitReview(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setReviews((prev) => [{
      id: Date.now(), name: f.get('name'), role: 'समुदाय सदस्य', rating: Number(f.get('rating')),
      text: f.get('text'), date: new Date().toLocaleDateString('hi-IN')
    }, ...prev])
    setReviewOpen(false)
    setToast('समीक्षा जोड़ी गई — सार्वजनिक करने से पहले मॉडरेशन आवश्यक है')
  }

  return (
    <div className="site">
      <div className="topbar"><div className="wrap"><span><Sparkles size={13} /> बिहार का अपना प्रीमियम प्रॉपर्टी प्लेटफ़ॉर्म</span><span><ShieldCheck size={13} /> सत्यापित संपत्तियाँ · भरोसेमंद पूछताछ · 38 ज़िले</span></div></div>

      <header className="header">
        <div className="wrap header-inner">
          <a className="brand" href="#top" onClick={() => setMenuOpen(false)}>
            <span className="brandmark"><Home size={22} /></span>
            <span>पटना प्रॉपर्टी <b>बाज़ार</b><small>घर खोजें। संभावनाएँ खोजें।</small></span>
          </a>
          <nav className={menuOpen ? 'open' : ''}>
            <a href="#categories" onClick={() => setMenuOpen(false)}>श्रेणियाँ</a>
            <a href="#buy" onClick={() => setMenuOpen(false)}>खरीदें</a>
            <a href="#rent" onClick={() => setMenuOpen(false)}>किराये पर</a>
            <a href="#insights" onClick={() => setMenuOpen(false)}>मूल्य विश्लेषण</a>
            <a href="#reviews" onClick={() => setMenuOpen(false)}>समीक्षाएँ</a>
          </nav>
          <div className="header-actions">
            <button className="link-btn" onClick={() => { updateBuy({ savedOnly: true }); scrollTo('buy') }}><Heart size={16} /> <span>पसंदीदा</span><i>{saved.length}</i></button>
            <button className="link-btn" onClick={() => setToast('डेमो मोड: लॉगिन सुविधा जल्द उपलब्ध होगी')}><User size={16} /> <span>लॉगिन</span></button>
            <button className="primary" onClick={() => setPostOpen(true)}><PlusCircle size={16} /> संपत्ति जोड़ें</button>
            <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-bg" />
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <span className="hero-eyebrow"><span /> बिहार का प्रीमियम प्रॉपर्टी गंतव्य</span>
              <h1>आपका अगला पता,<br /><em>सोच-समझकर चुना गया।</em></h1>
              <p>पटना और पूरे बिहार में अपार्टमेंट, भूखंड, विला और व्यावसायिक स्थान खोजें — सत्यापित, सुव्यवस्थित और आपकी ज़रूरत के अनुसार।</p>
              <div className="hero-proof">
                <span><BadgeCheck size={16} /> सत्यापित संपत्तियाँ</span>
                <span><Camera size={16} /> आभासी भ्रमण</span>
                <span><TrendingUp size={16} /> लाइव मूल्य विश्लेषण</span>
              </div>
            </div>
            <div className="hero-visual">
              <div className="visual-main"><img src={img('photo-1600596542815-ffad4c1539a9')} alt="प्रीमियम घर" /></div>
              <div className="visual-float"><span className="vf-icon"><ShieldCheck size={18} /></span><div><b>भरोसे के साथ खोज</b><small>हर जानकारी, आपके लिए आसान</small></div></div>
              <div className="visual-chip"><Star size={13} fill="currentColor" /> 4.9/5 खरीदार अनुभव</div>
            </div>
          </div>

          <div className="wrap">
            <form className="search-panel" onSubmit={heroSearch}>
              <div className="search-tabs">
                <button type="button" className={heroPurpose === 'sale' ? 'active' : ''} onClick={() => { setHeroPurpose('sale'); setHeroBudget('कोई भी बजट') }}><Home size={17} /> खरीदें</button>
                <button type="button" className={heroPurpose === 'rent' ? 'active' : ''} onClick={() => { setHeroPurpose('rent'); setHeroBudget('कोई भी बजट') }}><KeyRound size={17} /> किराये पर</button>
                <span className="search-hint"><SlidersHorizontal size={14} /> स्मार्ट फ़िल्टर नीचे</span>
              </div>
              <div className="search-fields">
                <label><MapPin size={18} /><input value={heroQuery} onChange={(e) => setHeroQuery(e.target.value)} placeholder="इलाका, शहर या प्रोजेक्ट खोजें" /></label>
                <label><Building2 size={18} /><select value={heroKind} onChange={(e) => setHeroKind(e.target.value)}><option value="All">सभी श्रेणियाँ</option>{categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select><ChevronDown size={15} /></label>
                <label><span className="rupee">₹</span><select value={heroBudget} onChange={(e) => setHeroBudget(e.target.value)}>{(heroPurpose === 'sale' ? budgetSale : budgetRent).map((b) => <option key={b.label} value={b.label}>{b.label}</option>)}</select><ChevronDown size={15} /></label>
                <button className="search-btn" type="submit"><Search size={18} /> संपत्ति खोजें</button>
              </div>
              <div className="quick-chips"><span>लोकप्रिय:</span>{['दानापुर', 'बेली रोड', 'कंकड़बाग', 'बिहारशरीफ'].map((l) => <button type="button" key={l} onClick={() => { setHeroQuery(l); setToast(`${l} में खोज रहे हैं`) }}>{l}</button>)}</div>
            </form>
          </div>
        </section>

        <section className="trust-strip"><div className="wrap trust-grid">
          <Stat icon={BadgeCheck} value="2,800+" label="सत्यापित संपत्तियाँ" />
          <Stat icon={MapPin} value="38 ज़िले" label="पूरे बिहार में" />
          <Stat icon={MessageCircle} value="18,000+" label="पूछताछ संभाली" />
          <Stat icon={Star} value="4.9 / 5" label="ग्राहक रेटिंग" />
        </div></section>

        <section className="quote-section"><div className="wrap">
          <div className="quote-head"><span className="eyebrow">बिहार की वाणी</span><h2>ज्ञान, शौर्य और संस्कृति की भूमि</h2></div>
          <div className="quote-grid">
            {quotes.map((q) => <figure className="quote-card" key={q.text}>
              <span className="quote-mark">“</span>
              <blockquote>{q.text}</blockquote>
              <p className="quote-meaning">{q.meaning}</p>
              <figcaption><b>{q.author}</b><small>{q.place}</small></figcaption>
            </figure>)}
          </div>
        </div></section>

        <section className="section categories" id="categories"><div className="wrap">
          <SectionHead eyebrow="श्रेणी के अनुसार देखें" title="अपनी कहानी से मेल खाता स्थान खोजें" subtitle="हर संपत्ति प्रकार के लिए अलग और केंद्रित अनुभव — 99acres जैसा, पर बिहार के लिए।" action={<button className="ghost" onClick={() => scrollTo('buy')}>सभी देखें <ArrowRight size={16} /></button>} />
          <div className="category-grid">
            {categories.map((c) => {
              const Icon = c.icon
              return <button key={c.key} className={`category-card ${c.tint}`} onClick={() => { updateBuy({ kind: c.key, savedOnly: false }); updateRent({ kind: c.key, savedOnly: false }); scrollTo('buy') }}>
                <span className="cat-icon"><Icon size={25} /></span>
                <b>{c.label}</b><small>{c.sub}</small>
                <span className="cat-foot">{c.count} सूचियाँ <ArrowUpRight size={15} /></span>
              </button>
            })}
          </div>
        </div></section>

        <section className="section listings" id="buy"><div className="wrap">
          <SectionHead eyebrow="खरीदें · बिक्री हेतु" title="वे घर जहाँ लौटना अच्छा लगे" subtitle="सत्यापित, विस्तृत और पारदर्शी सूचियाँ — पसंदीदा बनाएँ, भ्रमण देखें, फिर संपर्क करें।" action={<button className="ghost" onClick={() => setPostOpen(true)}><PlusCircle size={16} /> अपनी संपत्ति बेचें</button>} />
          <FilterBar kind={buy.kind} setKind={(v) => updateBuy({ kind: v })} budget={buy.budget} setBudget={(v) => updateBuy({ budget: v })} beds={buy.beds} setBeds={(v) => updateBuy({ beds: v })} locality={buy.locality} setLocality={(v) => updateBuy({ locality: v })} sort={buy.sort} setSort={(v) => updateBuy({ sort: v })} budgets={budgetSale} localities={localities} savedOnly={buy.savedOnly} setSavedOnly={(v) => updateBuy({ savedOnly: v })} savedCount={saved.length} />
          <ListingGrid items={saleItems} saved={saved} onSave={toggleSave} onEnquire={setEnquiryFor} onTour={() => setToast('आभासी भ्रमण डेमो — 360° भ्रमण जल्द उपलब्ध होगा')} onDetails={(p) => setToast(`${p.title}: ${p.description}`)} emptyText="कोई मिलती बिक्री संपत्ति नहीं मिली" />
        </div></section>

        <section className="section listings rent-section" id="rent"><div className="wrap">
          <SectionHead eyebrow="किराये पर · किरायेदार केंद्रित" title="किराये के घर, जो पहले दिन से अपने लगें" subtitle="सुसज्जित, अर्ध-सुसज्जित और व्यावसायिक किराये — अलग अनुभाग, स्पष्ट फ़िल्टर, तेज़ निर्णय।" action={<button className="ghost" onClick={() => setPostOpen(true)}><PlusCircle size={16} /> किराये पर सूचीबद्ध करें</button>} />
          <FilterBar kind={rent.kind} setKind={(v) => updateRent({ kind: v })} budget={rent.budget} setBudget={(v) => updateRent({ budget: v })} beds={null} setBeds={null} locality={rent.locality} setLocality={(v) => updateRent({ locality: v })} sort={rent.sort} setSort={(v) => updateRent({ sort: v })} budgets={budgetRent} localities={localities} savedOnly={rent.savedOnly} setSavedOnly={(v) => updateRent({ savedOnly: v })} savedCount={saved.length} />
          <ListingGrid items={rentItems} saved={saved} onSave={toggleSave} onEnquire={setEnquiryFor} onTour={() => setToast('आभासी भ्रमण डेमो — 360° भ्रमण जल्द उपलब्ध होगा')} onDetails={(p) => setToast(`${p.title}: ${p.description}`)} emptyText="कोई मिलती किराये की संपत्ति नहीं मिली" />
        </div></section>

        <section className="section locality-section"><div className="wrap">
          <SectionHead eyebrow="इलाकों को जानें" title="बिहार के वे इलाके जहाँ विकास दिखता है" subtitle="अपना इलाका चुनें और उसी के अनुसार संपत्तियाँ देखें।" />
          <div className="locality-grid">
            {insights.map((x) => <button key={x.area} className="locality-card" onClick={() => { updateBuy({ locality: x.area, savedOnly: false }); scrollTo('buy') }}><span><MapPin size={15} /> {x.area}</span><b>{x.rate}</b><small><TrendingUp size={13} /> {x.growth} वार्षिक</small><div className="bar"><i style={{ width: `${x.width}%` }} /></div></button>)}
          </div>
        </div></section>

        <section className="section insights" id="insights"><div className="wrap insight-grid">
          <div className="insight-copy">
            <span className="eyebrow">स्मार्ट टूल्स · 99acres जैसी सुविधा</span>
            <h2>मूल्य की स्पष्टता से लेकर ईएमआई योजना तक</h2>
            <p>संपत्ति खरीदना केवल खोज नहीं, एक निर्णय है। इसलिए हमने मूल्य रुझान और ऋण कैलकुलेटर जैसे टूल जोड़े हैं — ताकि आप आत्मविश्वास के साथ निर्णय ले सकें।</p>
            <div className="feature-list">
              <div><BadgeCheck size={17} /> सत्यापित बैज और समीक्षा की पारदर्शिता</div>
              <div><Heart size={17} /> पसंदीदा और तुलना की सुविधा तैयार</div>
              <div><Camera size={17} /> हर प्रीमियम सूची के लिए आभासी भ्रमण</div>
              <div><MessageCircle size={17} /> डेमो स्टोरेज के साथ सीधी पूछताछ</div>
            </div>
          </div>
          <div className="calculator">
            <div className="calc-head"><Calculator size={20} /><div><b>गृह ऋण ईएमआई कैलकुलेटर</b><small>आपके अगले घर का त्वरित अनुमान</small></div></div>
            <label>ऋण राशि <span>{money(Number(emi.amount))}</span><input type="range" min="500000" max="30000000" step="100000" value={emi.amount} onChange={(e) => setEmi({ ...emi, amount: e.target.value })} /></label>
            <label>ब्याज दर <span>{emi.rate}%</span><input type="range" min="5" max="14" step="0.1" value={emi.rate} onChange={(e) => setEmi({ ...emi, rate: e.target.value })} /></label>
            <label>अवधि <span>{emi.years} वर्ष</span><input type="range" min="5" max="30" step="1" value={emi.years} onChange={(e) => setEmi({ ...emi, years: e.target.value })} /></label>
            <div className="emi-result"><small>अनुमानित मासिक ईएमआई</small><b>{money(emiResult)}</b><span>डेमो अनुमान · वास्तविक शर्तें बैंक पर निर्भर करती हैं</span></div>
          </div>
        </div></section>

        <section className="section reviews" id="reviews"><div className="wrap">
          <SectionHead eyebrow="ग्राहकों के अनुभव" title="सच्चे लोग, सच्ची संपत्ति यात्राएँ" subtitle="खरीदारों, मालिकों और किरायेदारों की समीक्षाएँ — भरोसा अनुभवों से बनता है।" action={<button className="primary" onClick={() => setReviewOpen(true)}><Star size={16} /> समीक्षा लिखें</button>} />
          <div className="review-grid">
            {reviews.map((r) => <article className="review-card" key={r.id}>
              <div className="stars">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={15} fill={i < r.rating ? 'currentColor' : 'none'} />)}</div>
              <p>“{r.text}”</p>
              <div className="review-author"><span>{r.name.charAt(0)}</span><div><b>{r.name}</b><small>{r.role} · {r.date}</small></div><BadgeCheck size={16} /></div>
            </article>)}
          </div>
          <div className="review-note"><ShieldCheck size={17} /> समीक्षाएँ डेमो मोड में सहेजी जाती हैं। सार्वजनिक लॉन्च से पहले मॉडरेशन और वास्तविक उपयोगकर्ता सत्यापन आवश्यक है।</div>
        </div></section>

        <section className="post-section" id="post"><div className="wrap post-inner">
          <div className="post-copy"><span className="eyebrow light">भरोसे के साथ सूचीबद्ध करें</span><h2>आपकी संपत्ति,<br />सही लोगों के सामने।</h2><p>60 सेकंड में सूची पोस्ट करें। खरीदार और किरायेदार दोनों के लिए अलग अनुभाग, पूछताछ और पसंदीदा सुविधाओं के साथ।</p><button className="light-btn" onClick={() => setPostOpen(true)}>अपनी संपत्ति जोड़ें <ArrowRight size={17} /></button></div>
          <div className="post-perks"><span><CheckCircle2 size={17} /> निःशुल्क डेमो सूची</span><span><CheckCircle2 size={17} /> बिक्री और किराये का अलग प्रवाह</span><span><CheckCircle2 size={17} /> चित्र, मूल्य और इलाके का विवरण</span><span><CheckCircle2 size={17} /> सत्यापन कतार तैयार</span></div>
        </div></section>
      </main>

      <footer className="footer"><div className="wrap footer-grid">
        <div><a className="brand inverse" href="#top"><span className="brandmark"><Home size={21} /></span><span>पटना प्रॉपर्टी <b>बाज़ार</b><small>घर खोजें। संभावनाएँ खोजें।</small></span></a><p>बिहार के लिए प्रीमियम संपत्ति खोज — स्पष्टता, भरोसे और बेहतर निर्णयों के इर्द-गिर्द।</p><div className="socials"><a href="#top" aria-label="फ़ेसबुक"><Facebook size={17} /></a><a href="#top" aria-label="इंस्टाग्राम"><Instagram size={17} /></a><a href="#top" aria-label="यूट्यूब"><Youtube size={17} /></a></div></div>
        <div><h4>खोजें</h4><a href="#categories">श्रेणियाँ</a><a href="#buy">संपत्ति खरीदें</a><a href="#rent">किराये पर लें</a><a href="#insights">मूल्य विश्लेषण</a></div>
        <div><h4>कंपनी</h4><a href="#reviews">समीक्षाएँ</a><a href="#post">संपत्ति जोड़ें</a><button className="text-link" onClick={() => setToast('डेमो मोड: परिचय पृष्ठ जल्द आएगा')}>हमारे बारे में</button><button className="text-link" onClick={() => setToast('डेमो मोड: संपर्क पृष्ठ जल्द आएगा')}>संपर्क</button></div>
        <div><h4>संपर्क में रहें</h4><p>पटना, बिहार, भारत</p><button className="text-link" onClick={() => setToast('डेमो मोड: फ़ोन सुविधा बैकएंड से जुड़ेगी')}><Phone size={14} /> +91 90000 00000</button><button className="text-link" onClick={() => setToast('डेमो मोड: ईमेल सुविधा बैकएंड से जुड़ेगी')}><MessageCircle size={14} /> hello@patnapropertybazar.in</button></div>
      </div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} पटना प्रॉपर्टी बाज़ार। सर्वाधिकार सुरक्षित।</span><span>{firebaseConfigured ? 'फ़ायरबेस कॉन्फ़िगर है' : 'डेमो मोड · फ़ायरबेस कॉन्फ़िगर नहीं है'} · {listings.length} सूचियाँ · {enquiries.length} डेमो पूछताछ</span></div></footer>

      {enquiryFor && <div className="modal-back" onClick={() => setEnquiryFor(null)}><form className="modal" onSubmit={submitEnquiry} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={() => setEnquiryFor(null)}><X size={19} /></button>
        <span className="eyebrow">पूछताछ</span><h2>{enquiryFor.title}</h2><p className="modal-sub">{enquiryFor.locality}, {enquiryFor.city} · {priceLabel(enquiryFor)}</p>
        <label>आपका नाम<input name="name" required placeholder="अपना नाम लिखें" /></label>
        <label>फ़ोन नंबर<input name="phone" required pattern="[0-9+\-\s]{10,}" placeholder="10 अंकों का मोबाइल नंबर" /></label>
        <label>संदेश<textarea name="message" rows="3" placeholder="मुझे इस संपत्ति के बारे में और जानकारी चाहिए"></textarea></label>
        <button className="primary full" type="submit"><Phone size={16} /> पूछताछ भेजें</button>
        <small className="modal-note">डेमो पूछताछ ब्राउज़र में सहेजी जाती है — लाइव पूछताछ के लिए बैकएंड/फ़ायरबेस जोड़ना होगा।</small>
      </form></div>}

      {postOpen && <div className="modal-back" onClick={() => setPostOpen(false)}><form className="modal wide" onSubmit={submitListing} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={() => setPostOpen(false)}><X size={19} /></button>
        <span className="eyebrow">संपत्ति जोड़ें</span><h2>अपनी संपत्ति सूचीबद्ध करें</h2><p className="modal-sub">डेमो सूची ब्राउज़र में सहेजी जाएगी और समीक्षा कतार में दिखेगी।</p>
        <div className="form-grid">
          <label>उद्देश्य<select name="purpose" defaultValue="sale"><option value="sale">बिक्री</option><option value="rent">किराया</option></select></label>
          <label>श्रेणी<select name="category"><option value="Apartment">अपार्टमेंट</option><option value="Plot">भूखंड</option><option value="Villa">विला</option><option value="House">मकान</option><option value="Commercial">व्यावसायिक</option></select></label>
          <label className="span2">शीर्षक<input name="title" required placeholder="जैसे: दानापुर में प्रीमियम 3 बीएचके" /></label>
          <label>इलाका<input name="locality" required placeholder="दानापुर" /></label>
          <label>शहर<input name="city" placeholder="पटना" /></label>
          <label>मूल्य (₹)<input name="price" type="number" min="1" required placeholder="7800000" /></label>
          <label>क्षेत्रफल (वर्गफुट)<input name="area" type="number" min="1" required placeholder="1450" /></label>
          <label>बीएचके<input name="beds" type="number" min="0" placeholder="3" /></label>
          <label>स्नानघर<input name="baths" type="number" min="0" placeholder="2" /></label>
          <label className="span2">चित्र लिंक (वैकल्पिक)<input name="image" type="url" placeholder="https://..." /></label>
          <label className="span2">विवरण<textarea name="description" rows="2" placeholder="संपत्ति के बारे में कुछ लिखें"></textarea></label>
        </div>
        <div className="form-grid owner-grid">
          <label>आपका नाम<input name="name" required placeholder="मालिक / एजेंट का नाम" /></label>
          <label>फ़ोन<input name="phone" required pattern="[0-9+\-\s]{10,}" placeholder="संपर्क नंबर" /></label>
        </div>
        <button className="primary full" type="submit"><PlusCircle size={16} /> डेमो सूची जोड़ें</button>
      </form></div>}

      {reviewOpen && <div className="modal-back" onClick={() => setReviewOpen(false)}><form className="modal" onSubmit={submitReview} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={() => setReviewOpen(false)}><X size={19} /></button>
        <span className="eyebrow">ग्राहक समीक्षा</span><h2>अपना अनुभव साझा करें</h2><p className="modal-sub">आपकी समीक्षा डेमो मोड में सहेजी जाएगी।</p>
        <label>आपका नाम<input name="name" required placeholder="अपना नाम लिखें" /></label>
        <label>मूल्यांकन<select name="rating"><option value="5">5 सितारे · उत्कृष्ट</option><option value="4">4 सितारे · बहुत अच्छा</option><option value="3">3 सितारे · अच्छा</option><option value="2">2 सितारे · सामान्य</option><option value="1">1 सितारा · कमज़ोर</option></select></label>
        <label>आपकी समीक्षा<textarea name="text" rows="4" required placeholder="आपका अनुभव कैसा रहा?"></textarea></label>
        <button className="primary full" type="submit"><Star size={16} /> समीक्षा भेजें</button>
      </form></div>}

      {toast && <div className="toast"><CheckCircle2 size={17} /> {toast}</div>}
    </div>
  )
}
