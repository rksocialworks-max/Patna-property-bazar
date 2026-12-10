import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Building2, Calculator, Camera,
  CheckCircle2, ChevronDown, Clock, Heart, Home, KeyRound, LogOut, MapPin, Menu,
  MessageCircle, Phone, PlusCircle, Search, ShieldCheck, SlidersHorizontal,
  Sparkles, Star, Trash2, TrendingUp, User, Warehouse, X
} from 'lucide-react'
import { firebaseConfigured } from './firebase'
import {
  ADMIN_EMAILS, createEnquiry, createListing, createReview, deleteEnquiry,
  deleteListing, deleteReview, moderateListing, moderateReview, registerWithEmail,
  resetPassword, signInWithEmail, signOutUser, subscribeAdminEnquiries,
  subscribeAllListings, subscribeAllReviews, subscribeApprovedListings,
  subscribeApprovedReviews, subscribeMyListings, subscribeMyReviews, watchAuth
} from './backend'
import {
  ANY_BEDS, ANY_BUDGET, ANY_LOCALITY, STORAGE_KEYS, budgetRent, budgetSale,
  categories, categoryLabel, contact, img, money, priceLabel, quotes, seedListings,
  seedReviews, sortOptions, insights
} from './data'
import Modal from './components/Modal'
import PropertyCard from './components/PropertyCard'
import FilterBar from './components/FilterBar'

const categoryIcons = { Building2, MapPin, Home, Warehouse }

const emptyBuy = { kind: 'All', budget: ANY_BUDGET, beds: ANY_BEDS, locality: ANY_LOCALITY, sort: sortOptions[0], savedOnly: false }
const emptyRent = { kind: 'All', budget: ANY_BUDGET, locality: ANY_LOCALITY, sort: sortOptions[0], savedOnly: false }

const statusLabel = { pending: 'समीक्षा में', approved: 'प्रकाशित', rejected: 'अस्वीकृत', new: 'नई' }
const statusBadge = { pending: 'pending', approved: 'verified', rejected: 'rejected', new: 'neutral' }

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
  return (
    <div className="stat">
      <span className="stat-icon"><Icon size={19} aria-hidden="true" /></span>
      <div><b>{value}</b><small>{label}</small></div>
    </div>
  )
}

function SectionHead({ eyebrow, title, subtitle, action }) {
  return (
    <div className="section-head">
      <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{subtitle}</p></div>
      {action}
    </div>
  )
}

function ListingGrid({ items, saved, onSave, onEnquire, onPhoto, onDetails, emptyText, onReset, loading }) {
  if (loading) {
    return (
      <div className="empty" aria-live="polite">
        <Clock size={26} aria-hidden="true" />
        <b>सूचियाँ लोड हो रही हैं…</b>
        <span>क्षण भर रुकें, डेटा आ रहा है।</span>
      </div>
    )
  }
  if (!items.length) {
    return (
      <div className="empty">
        <SlidersHorizontal size={26} aria-hidden="true" />
        <b>{emptyText}</b>
        <span>दूसरा इलाका, श्रेणी या बजट आज़माएँ।</span>
        <button type="button" className="ghost" onClick={onReset}>फ़िल्टर रीसेट करें</button>
      </div>
    )
  }
  return (
    <div className="cards">
      {items.map((p) => (
        <PropertyCard
          key={p.id}
          p={p}
          saved={saved.includes(p.id)}
          onSave={onSave}
          onEnquire={onEnquire}
          onPhoto={onPhoto}
          onDetails={onDetails}
        />
      ))}
    </div>
  )
}

function authErrorMessage(err) {
  const code = err?.code || ''
  if (code.includes('email-already-in-use')) return 'यह ईमेल पहले से पंजीकृत है — लॉगिन करें।'
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) return 'ईमेल या पासवर्ड गलत है।'
  if (code.includes('weak-password')) return 'पासवर्ड कम से कम 6 अक्षरों का रखें।'
  if (code.includes('invalid-email')) return 'ईमेल पता सही नहीं है।'
  if (code.includes('too-many-requests')) return 'बहुत प्रयास हुए — कुछ देर बाद फिर कोशिश करें।'
  if (code.includes('operation-not-allowed')) return 'ईमेल लॉगिन अभी सक्षम नहीं है।'
  return 'लॉगिन नहीं हो सका — कनेक्शन जाँचकर फिर कोशिश करें।'
}

export default function App() {
  const [listings, setListings] = useState(firebaseConfigured ? [] : seedListings)
  const [reviews, setReviews] = useState(firebaseConfigured ? [] : seedReviews)
  const [dataState, setDataState] = useState(firebaseConfigured ? 'loading' : 'demo')
  const [saved, setSaved] = useStored(STORAGE_KEYS.saved, [])

  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(!firebaseConfigured)
  const [authMode, setAuthMode] = useState('login')
  const [authEmail, setAuthEmail] = useState('')
  const [authError, setAuthError] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [afterAuth, setAfterAuth] = useState(null)

  const [myListings, setMyListings] = useState([])
  const [myReviews, setMyReviews] = useState([])
  const [adminListings, setAdminListings] = useState([])
  const [adminReviews, setAdminReviews] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [adminTab, setAdminTab] = useState('listings')
  const [busyAction, setBusyAction] = useState('')

  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [modal, setModal] = useState(null)

  const [heroPurpose, setHeroPurpose] = useState('sale')
  const [heroQuery, setHeroQuery] = useState('')
  const [heroKind, setHeroKind] = useState('All')
  const [heroBudget, setHeroBudget] = useState(ANY_BUDGET)

  const [buy, setBuy] = useState(emptyBuy)
  const [rent, setRent] = useState(emptyRent)

  const [emi, setEmi] = useState({ amount: 5000000, rate: 8.5, years: 20 })

  const isAdmin = Boolean(user && ADMIN_EMAILS.includes((user.email || '').toLowerCase()))
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'मेरा खाता'

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3800)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  // लॉगिन स्थिति
  useEffect(() => {
    if (!firebaseConfigured) return undefined
    let active = true
    let unsub = () => {}
    watchAuth((nextUser) => {
      if (!active) return
      setUser(nextUser)
      setAuthReady(true)
    }).then((fn) => {
      if (active) unsub = fn
      else fn?.()
    }).catch(() => {
      if (active) setAuthReady(true)
    })
    return () => { active = false; unsub?.() }
  }, [])

  // सार्वजनिक सूचियाँ और समीक्षाएँ
  useEffect(() => {
    if (!firebaseConfigured) return undefined
    let active = true
    const unsubs = []
    const fail = () => {
      if (!active) return
      setDataState('error')
      setListings((prev) => (prev.length ? prev : seedListings))
      setReviews((prev) => (prev.length ? prev : seedReviews))
    }
    const attach = (promise) => {
      promise.then((fn) => {
        if (active) unsubs.push(fn)
        else fn?.()
      }).catch(fail)
    }
    attach(subscribeApprovedListings((rows) => {
      if (!active) return
      setListings(rows)
      setDataState('ready')
    }, fail))
    attach(subscribeApprovedReviews((rows) => {
      if (!active) return
      setReviews(rows)
    }, fail))
    return () => { active = false; unsubs.forEach((fn) => fn?.()) }
  }, [])

  // मेरी सूचियाँ और समीक्षाएँ
  useEffect(() => {
    if (!user) {
      setMyListings([])
      setMyReviews([])
      return undefined
    }
    let active = true
    const unsubs = []
    const attach = (promise) => {
      promise.then((fn) => {
        if (active) unsubs.push(fn)
        else fn?.()
      }).catch(() => {})
    }
    attach(subscribeMyListings(user.uid, (rows) => { if (active) setMyListings(rows) }, () => {}))
    attach(subscribeMyReviews(user.uid, (rows) => { if (active) setMyReviews(rows) }, () => {}))
    return () => { active = false; unsubs.forEach((fn) => fn?.()) }
  }, [user])

  // व्यवस्थापक डेटा
  useEffect(() => {
    if (!isAdmin) {
      setAdminListings([])
      setAdminReviews([])
      setEnquiries([])
      return undefined
    }
    let active = true
    const unsubs = []
    const attach = (promise) => {
      promise.then((fn) => {
        if (active) unsubs.push(fn)
        else fn?.()
      }).catch(() => {})
    }
    attach(subscribeAllListings((rows) => { if (active) setAdminListings(rows) }, () => {}))
    attach(subscribeAllReviews((rows) => { if (active) setAdminReviews(rows) }, () => {}))
    attach(subscribeAdminEnquiries((rows) => { if (active) setEnquiries(rows) }, () => {}))
    return () => { active = false; unsubs.forEach((fn) => fn?.()) }
  }, [isAdmin])

  const localities = useMemo(() => [...new Set(listings.map((p) => p.locality))].sort(), [listings])

  const categoryCounts = useMemo(() => {
    const counts = Object.fromEntries(categories.map((c) => [c.key, 0]))
    listings.forEach((p) => { if (counts[p.category] !== undefined) counts[p.category] += 1 })
    return counts
  }, [listings])

  const avgRating = reviews.length
    ? reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length
    : 0

  const pendingListings = adminListings.filter((p) => p.status === 'pending')
  const publishedListings = adminListings.filter((p) => p.status === 'approved')
  const pendingReviews = adminReviews.filter((r) => r.status === 'pending')
  const adminPendingCount = pendingListings.length + pendingReviews.length

  function filterList(items, f, budgets) {
    const q = heroQuery.trim().toLowerCase()
    let out = items.filter((p) => {
      if (f.savedOnly && !saved.includes(p.id)) return false
      if (f.kind !== 'All' && p.category !== f.kind) return false
      if (f.locality !== ANY_LOCALITY && p.locality !== f.locality) return false
      if (q) {
        const hay = `${p.title} ${p.locality} ${p.city} ${p.builder} ${p.category} ${categoryLabel[p.category] || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      const b = budgets.find((x) => x.label === f.budget)
      if (b && (p.price < b.min || p.price > b.max)) return false
      if (f.beds && f.beds !== ANY_BEDS) {
        const need = Number(f.beds.charAt(0))
        if (f.beds.startsWith('4+') ? p.beds < 4 : p.beds !== need) return false
      }
      return true
    })
    if (f.sort === sortOptions[1]) out = [...out].sort((a, b) => a.price - b.price)
    if (f.sort === sortOptions[2]) out = [...out].sort((a, b) => b.price - a.price)
    if (f.sort === sortOptions[3]) out = [...out].sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0))
    return out
  }

  const saleItems = useMemo(
    () => filterList(listings.filter((p) => p.purpose === 'sale'), buy, budgetSale),
    [listings, buy, saved, heroQuery]
  )
  const rentItems = useMemo(
    () => filterList(listings.filter((p) => p.purpose === 'rent'), rent, budgetRent),
    [listings, rent, saved, heroQuery]
  )

  const emiResult = useMemo(() => {
    const p = Number(emi.amount), r = Number(emi.rate) / 1200, n = Number(emi.years) * 12
    if (!p || !n) return 0
    return Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1))
  }, [emi])

  const updateBuy = (patch) => setBuy((s) => ({ ...s, ...patch }))
  const updateRent = (patch) => setRent((s) => ({ ...s, ...patch }))
  const closeModal = () => setModal(null)

  function guardedModal(kind) {
    if (!user) {
      setAfterAuth(kind)
      setAuthMode('login')
      setAuthError('')
      setModal({ kind: 'login' })
      return
    }
    setModal({ kind })
  }

  function scrollTo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setMenuOpen(false)
  }

  function resetSection(which) {
    setHeroQuery('')
    if (which === 'buy') setBuy(emptyBuy)
    else setRent(emptyRent)
  }

  function heroSearch(e) {
    e.preventDefault()
    const patch = { kind: heroKind, budget: heroBudget, savedOnly: false }
    if (heroPurpose === 'sale') updateBuy(patch)
    else updateRent(patch)
    scrollTo(heroPurpose === 'sale' ? 'buy' : 'rent')
    setToast(`${heroPurpose === 'sale' ? 'खरीद' : 'किराये'} के परिणाम अपडेट किए गए`)
  }

  function quickSearch(locality) {
    setHeroQuery(locality)
    updateBuy({ savedOnly: false, locality: ANY_LOCALITY })
    scrollTo('buy')
  }

  function toggleSave(id) {
    const on = saved.includes(id)
    setSaved(on ? saved.filter((x) => x !== id) : [...saved, id])
    setToast(on ? 'पसंदीदा से हटाया गया' : 'पसंदीदा में जोड़ा गया')
  }

  async function submitAuth(e) {
    e.preventDefault()
    if (authBusy) return
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email') || '').trim()
    const password = String(f.get('password') || '')
    const name = String(f.get('name') || '').trim()
    setAuthBusy(true)
    setAuthError('')
    try {
      if (authMode === 'signup') await registerWithEmail(name, email, password)
      else await signInWithEmail(email, password)
      const next = afterAuth
      setAfterAuth(null)
      setModal(next ? { kind: next } : null)
      setToast(authMode === 'signup' ? 'खाता बन गया — स्वागत है!' : 'लॉगिन सफल रहा')
    } catch (err) {
      setAuthError(authErrorMessage(err))
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleReset() {
    const email = authEmail.trim()
    if (!email) {
      setAuthError('पहले ईमेल लिखें, फिर रीसेट लिंक भेजें।')
      return
    }
    setAuthBusy(true)
    setAuthError('')
    try {
      await resetPassword(email)
      setToast('पासवर्ड रीसेट लिंक ईमेल पर भेजा गया')
    } catch (err) {
      setAuthError(authErrorMessage(err))
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleLogout() {
    try { await signOutUser() } catch { /* सत्र पहले ही समाप्त */ }
    setModal(null)
    setToast('लॉगआउट हो गया')
  }

  async function submitEnquiry(e) {
    e.preventDefault()
    if (busyAction === 'enquiry') return
    const f = new FormData(e.currentTarget)
    const item = modal?.item
    setBusyAction('enquiry')
    try {
      await createEnquiry(user, {
        propertyId: item?.id || 'general',
        propertyTitle: item?.title || 'सामान्य पूछताछ',
        propertyLocality: item ? `${item.locality}, ${item.city}` : '',
        name: String(f.get('name') || '').trim(),
        phone: String(f.get('phone') || '').trim(),
        message: String(f.get('message') || '').trim(),
        date: new Date().toLocaleDateString('hi-IN')
      })
      closeModal()
      setToast('पूछताछ भेज दी गई — टीम आपसे संपर्क करेगी')
    } catch {
      setToast('पूछताछ नहीं भेजी जा सकी — कनेक्शन जाँचकर फिर कोशिश करें')
    } finally {
      setBusyAction('')
    }
  }

  async function submitListing(e) {
    e.preventDefault()
    if (!user) {
      setAfterAuth('post')
      setAuthMode('login')
      setAuthError('')
      setModal({ kind: 'login' })
      return
    }
    if (busyAction === 'post') return
    const f = new FormData(e.currentTarget)
    const purpose = f.get('purpose')
    const item = {
      title: String(f.get('title') || '').trim(),
      category: f.get('category'),
      purpose,
      price: Number(f.get('price')),
      locality: String(f.get('locality') || '').trim(),
      city: String(f.get('city') || '').trim() || 'पटना',
      beds: Number(f.get('beds') || 0),
      baths: Number(f.get('baths') || 0),
      area: Number(f.get('area')),
      image: String(f.get('image') || '').trim() || img('photo-1600585154340-be6161a56a0c'),
      posted: 'अभी',
      builder: String(f.get('name') || '').trim() || 'मालिक की सूची',
      ownerName: String(f.get('name') || '').trim(),
      description: String(f.get('description') || '').trim() || 'नई सूची — विवरण जल्द जोड़ा जाएगा।',
      amenities: ['नई सूची', 'मालिक द्वारा पोस्ट', 'सत्यापन लंबित'],
      contact: String(f.get('phone') || '').trim()
    }
    setBusyAction('post')
    try {
      await createListing(user, item)
      setHeroQuery('')
      if (purpose === 'rent') setRent({ ...emptyRent, sort: sortOptions[3] })
      else setBuy({ ...emptyBuy, sort: sortOptions[3] })
      setAdminTab('listings')
      closeModal()
      setToast('सूची समीक्षा के लिए भेज दी गई — स्वीकृति के बाद प्रकाशित होगी')
    } catch {
      setToast('सूची सहेजी नहीं जा सकी — कनेक्शन जाँचकर फिर कोशिश करें')
    } finally {
      setBusyAction('')
    }
  }

  async function submitReview(e) {
    e.preventDefault()
    if (!user) {
      setAfterAuth('review')
      setAuthMode('login')
      setAuthError('')
      setModal({ kind: 'login' })
      return
    }
    if (busyAction === 'review') return
    const f = new FormData(e.currentTarget)
    const review = {
      name: String(f.get('name') || '').trim(),
      role: 'समुदाय सदस्य',
      rating: Number(f.get('rating')),
      text: String(f.get('text') || '').trim(),
      date: new Date().toLocaleDateString('hi-IN')
    }
    setBusyAction('review')
    try {
      await createReview(user, review)
      closeModal()
      setToast('समीक्षा भेज दी गई — मॉडरेशन के बाद प्रकाशित होगी')
    } catch {
      setToast('समीक्षा सहेजी नहीं जा सकी — कनेक्शन जाँचकर फिर कोशिश करें')
    } finally {
      setBusyAction('')
    }
  }

  async function changeListingStatus(id, status) {
    setBusyAction(id)
    try {
      await moderateListing(id, status)
      setToast(status === 'approved' ? 'सूची स्वीकृत और प्रकाशित' : 'सूची अस्वीकृत')
    } catch {
      setToast('स्थिति बदली नहीं जा सकी')
    } finally {
      setBusyAction('')
    }
  }

  async function changeReviewStatus(id, status) {
    setBusyAction(id)
    try {
      await moderateReview(id, status)
      setToast(status === 'approved' ? 'समीक्षा स्वीकृत और प्रकाशित' : 'समीक्षा अस्वीकृत')
    } catch {
      setToast('स्थिति बदली नहीं जा सकी')
    } finally {
      setBusyAction('')
    }
  }

  async function removeListing(id) {
    if (!window.confirm('यह सूची हमेशा के लिए हटानी है?')) return
    setBusyAction(id)
    try {
      await deleteListing(id)
      setToast('सूची हटा दी गई')
    } catch {
      setToast('सूची नहीं हटाई जा सकी')
    } finally {
      setBusyAction('')
    }
  }

  async function removeReview(id) {
    if (!window.confirm('यह समीक्षा हमेशा के लिए हटानी है?')) return
    setBusyAction(id)
    try {
      await deleteReview(id)
      setToast('समीक्षा हटा दी गई')
    } catch {
      setToast('समीक्षा नहीं हटाई जा सकी')
    } finally {
      setBusyAction('')
    }
  }

  async function removeEnquiry(id) {
    if (!window.confirm('यह पूछताछ हटानी है?')) return
    setBusyAction(id)
    try {
      await deleteEnquiry(id)
      setToast('पूछताछ हटा दी गई')
    } catch {
      setToast('पूछताछ नहीं हटाई जा सकी')
    } finally {
      setBusyAction('')
    }
  }

  return (
    <div className="site">
      <a className="skip-link" href="#main">मुख्य सामग्री पर जाएँ</a>

      <div className="topbar" id="top">
        <div className="wrap">
          <span><Sparkles size={13} aria-hidden="true" /> बिहार का अपना प्रीमियम प्रॉपर्टी प्लेटफ़ॉर्म</span>
          <span><ShieldCheck size={13} aria-hidden="true" /> सुरक्षित खाता · सत्यापित सूचियाँ</span>
        </div>
      </div>

      <header className="header">
        <div className="wrap header-inner">
          <a className="brand" href="#top" onClick={() => setMenuOpen(false)}>
            <span className="brandmark"><Home size={22} aria-hidden="true" /></span>
            <span>पटना प्रॉपर्टी <b>बाज़ार</b><small>घर खोजें। संभावनाएँ खोजें।</small></span>
          </a>
          <nav id="primary-nav" className={menuOpen ? 'open' : ''} aria-label="मुख्य मेन्यू">
            <a href="#categories" onClick={() => setMenuOpen(false)}>श्रेणियाँ</a>
            <a href="#buy" onClick={() => setMenuOpen(false)}>खरीदें</a>
            <a href="#rent" onClick={() => setMenuOpen(false)}>किराये पर</a>
            <a href="#insights" onClick={() => setMenuOpen(false)}>मूल्य विश्लेषण</a>
            <a href="#reviews" onClick={() => setMenuOpen(false)}>समीक्षाएँ</a>
          </nav>
          <div className="header-actions">
            <button
              type="button"
              className="link-btn"
              aria-label={`पसंदीदा ${saved.length} सहेजी गई संपत्तियाँ`}
              onClick={() => { updateBuy({ savedOnly: true }); scrollTo('buy') }}
            >
              <Heart size={16} aria-hidden="true" /> <span>पसंदीदा</span><i aria-hidden="true" data-count={saved.length} />
            </button>
            {isAdmin && (
              <button
                type="button"
                className="link-btn admin-btn"
                onClick={() => { setAdminTab('listings'); setModal({ kind: 'admin' }) }}
              >
                <ShieldCheck size={16} aria-hidden="true" /> <span>मॉडरेशन</span>
                {adminPendingCount > 0 && <i aria-hidden="true" data-count={adminPendingCount} />}
              </button>
            )}
            {user ? (
              <button type="button" className="link-btn account-btn" title={user.email} onClick={() => setModal({ kind: 'account' })}>
                <User size={16} aria-hidden="true" /> <span>{displayName}</span>
              </button>
            ) : (
              <button
                type="button"
                className="link-btn"
                aria-label="लॉगिन"
                onClick={() => { setAuthMode('login'); setAuthError(''); setModal({ kind: 'login' }) }}
              >
                <User size={16} aria-hidden="true" /> <span>लॉगिन</span>
              </button>
            )}
            <button type="button" className="primary" onClick={() => guardedModal('post')}>
              <PlusCircle size={16} aria-hidden="true" /> संपत्ति जोड़ें
            </button>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="primary-nav"
              aria-label={menuOpen ? 'मेन्यू बंद करें' : 'मेन्यू खोलें'}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <span className="hero-eyebrow"><span /> बिहार का प्रीमियम प्रॉपर्टी गंतव्य</span>
              <h1 id="hero-title">आपका अगला पता,<br /><em>सोच-समझकर चुना गया।</em></h1>
              <p>पटना और पूरे बिहार में अपार्टमेंट, भूखंड, विला और व्यावसायिक स्थान खोजें — सत्यापित, सुव्यवस्थित और आपकी ज़रूरत के अनुसार।</p>
              <div className="hero-proof">
                <span><BadgeCheck size={16} aria-hidden="true" /> सत्यापित संपत्तियाँ</span>
                <span><Camera size={16} aria-hidden="true" /> फ़ोटो गैलरी</span>
                <span><TrendingUp size={16} aria-hidden="true" /> मूल्य विश्लेषण</span>
              </div>
            </div>
            <div className="hero-visual">
              <div className="visual-main">
                <img
                  src={img('photo-1600596542815-ffad4c1539a9', 900)}
                  alt="पटना में प्रीमियम आवासीय परिसर"
                  width="900"
                  height="600"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
              <div className="visual-float">
                <span className="vf-icon"><ShieldCheck size={18} aria-hidden="true" /></span>
                <div><b>भरोसे के साथ खोज</b><small>हर जानकारी, आपके लिए आसान</small></div>
              </div>
              <div className="visual-chip"><Star size={13} fill="currentColor" aria-hidden="true" /> {avgRating ? avgRating.toFixed(1) : '—'}/5 · {reviews.length} समीक्षाएँ</div>
            </div>
          </div>

          <div className="wrap">
            <form className="search-panel" onSubmit={heroSearch} role="search" aria-label="संपत्ति खोजें">
              <div className="search-tabs" role="group" aria-label="खरीद या किराया">
                <button
                  type="button"
                  className={heroPurpose === 'sale' ? 'active' : ''}
                  aria-pressed={heroPurpose === 'sale'}
                  onClick={() => { setHeroPurpose('sale'); setHeroBudget(ANY_BUDGET) }}
                >
                  <Home size={17} aria-hidden="true" /> खरीदें
                </button>
                <button
                  type="button"
                  className={heroPurpose === 'rent' ? 'active' : ''}
                  aria-pressed={heroPurpose === 'rent'}
                  onClick={() => { setHeroPurpose('rent'); setHeroBudget(ANY_BUDGET) }}
                >
                  <KeyRound size={17} aria-hidden="true" /> किराये पर
                </button>
                <span className="search-hint"><SlidersHorizontal size={14} aria-hidden="true" /> स्मार्ट फ़िल्टर नीचे</span>
              </div>
              <div className="search-fields">
                <label>
                  <MapPin size={18} aria-hidden="true" />
                  <span className="sr-only">इलाका, शहर या प्रोजेक्ट</span>
                  <input
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="इलाका, शहर या प्रोजेक्ट खोजें"
                  />
                </label>
                <label>
                  <Building2 size={18} aria-hidden="true" />
                  <span className="sr-only">श्रेणी</span>
                  <select value={heroKind} onChange={(e) => setHeroKind(e.target.value)}>
                    <option value="All">सभी श्रेणियाँ</option>
                    {categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </label>
                <label>
                  <span className="rupee" aria-hidden="true">₹</span>
                  <span className="sr-only">बजट</span>
                  <select value={heroBudget} onChange={(e) => setHeroBudget(e.target.value)}>
                    {(heroPurpose === 'sale' ? budgetSale : budgetRent).map((b) => <option key={b.label} value={b.label}>{b.label}</option>)}
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </label>
                <button className="search-btn" type="submit"><Search size={18} aria-hidden="true" /> संपत्ति खोजें</button>
              </div>
              <div className="quick-chips">
                <span>लोकप्रिय:</span>
                {['दानापुर', 'बेली रोड', 'कंकड़बाग', 'बिहारशरीफ'].map((l) => (
                  <button type="button" key={l} onClick={() => quickSearch(l)}>{l}</button>
                ))}
              </div>
            </form>
          </div>
        </section>

        {heroQuery.trim() && (
          <div className="search-active">
            <div className="wrap">
              <span><Search size={14} aria-hidden="true" /> खोज: “{heroQuery}”</span>
              <span aria-live="polite">{saleItems.length + rentItems.length} परिणाम मिले</span>
              <button type="button" onClick={() => setHeroQuery('')}><X size={14} aria-hidden="true" /> खोज हटाएँ</button>
            </div>
          </div>
        )}

        {dataState === 'error' && (
          <div className="data-banner" role="status">
            <span><ShieldCheck size={15} aria-hidden="true" /> क्लाउड डेटा अभी उपलब्ध नहीं है — नमूना सूचियाँ दिखाई जा रही हैं।</span>
            <button type="button" onClick={() => window.location.reload()}>फिर कोशिश करें</button>
          </div>
        )}

        <section className="trust-strip" aria-label="प्लेटफ़ॉर्म के आँकड़े">
          <div className="wrap trust-grid">
            <Stat icon={BadgeCheck} value={listings.length} label="सक्रिय सूचियाँ" />
            <Stat icon={Building2} value={categories.length} label="संपत्ति श्रेणियाँ" />
            <Stat icon={MapPin} value={localities.length} label="इलाके कवर" />
            <Stat icon={Star} value={`${avgRating ? avgRating.toFixed(1) : '—'} / 5`} label={`${reviews.length} ग्राहक समीक्षाएँ`} />
          </div>
        </section>

        <section className="quote-section" aria-labelledby="quotes-title">
          <div className="wrap">
            <div className="quote-head">
              <span className="eyebrow">बिहार की वाणी</span>
              <h2 id="quotes-title">ज्ञान, शौर्य और संस्कृति की भूमि</h2>
            </div>
            <div className="quote-grid">
              {quotes.map((q) => (
                <figure className="quote-card" key={q.text}>
                  <span className="quote-mark" aria-hidden="true">“</span>
                  <blockquote>{q.text}</blockquote>
                  <p className="quote-meaning">{q.meaning}</p>
                  <figcaption><b>{q.author}</b><small>{q.place}</small></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="section categories" id="categories" aria-labelledby="categories-title">
          <div className="wrap">
            <SectionHead
              eyebrow="श्रेणी के अनुसार देखें"
              title={<span id="categories-title">अपनी कहानी से मेल खाता स्थान खोजें</span>}
              subtitle="हर संपत्ति प्रकार के लिए अलग और केंद्रित अनुभव — 99acres जैसा, पर बिहार के लिए।"
              action={<button type="button" className="ghost" onClick={() => scrollTo('buy')}>सभी देखें <ArrowRight size={16} aria-hidden="true" /></button>}
            />
            <div className="category-grid">
              {categories.map((c) => {
                const Icon = categoryIcons[c.icon] || Home
                return (
                  <button
                    type="button"
                    key={c.key}
                    className={`category-card ${c.tint}`}
                    onClick={() => { updateBuy({ kind: c.key, savedOnly: false }); updateRent({ kind: c.key, savedOnly: false }); scrollTo('buy') }}
                  >
                    <span className="cat-icon"><Icon size={25} aria-hidden="true" /></span>
                    <b>{c.label}</b><small>{c.sub}</small>
                    <span className="cat-foot">{categoryCounts[c.key] || 0} सूचियाँ <ArrowUpRight size={15} aria-hidden="true" /></span>
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        <section className="section listings" id="buy" aria-labelledby="buy-title">
          <div className="wrap">
            <SectionHead
              eyebrow="खरीदें · बिक्री हेतु"
              title={<span id="buy-title">वे घर जहाँ लौटना अच्छा लगे</span>}
              subtitle="सत्यापित, विस्तृत और पारदर्शी सूचियाँ — पसंदीदा बनाएँ, फ़ोटो देखें, फिर संपर्क करें।"
              action={<button type="button" className="ghost" onClick={() => guardedModal('post')}><PlusCircle size={16} aria-hidden="true" /> अपनी संपत्ति बेचें</button>}
            />
            <FilterBar
              id="buy"
              kind={buy.kind} setKind={(v) => updateBuy({ kind: v })}
              budget={buy.budget} setBudget={(v) => updateBuy({ budget: v })}
              beds={buy.beds} setBeds={(v) => updateBuy({ beds: v })}
              locality={buy.locality} setLocality={(v) => updateBuy({ locality: v })}
              sort={buy.sort} setSort={(v) => updateBuy({ sort: v })}
              budgets={budgetSale} localities={localities}
              savedOnly={buy.savedOnly} setSavedOnly={(v) => updateBuy({ savedOnly: v })}
              savedCount={saved.length} resultCount={saleItems.length}
            />
            <ListingGrid
              items={saleItems} saved={saved} onSave={toggleSave}
              onEnquire={(p) => setModal({ kind: 'enquiry', item: p })}
              onPhoto={(p) => setModal({ kind: 'photo', item: p })}
              onDetails={(p) => setModal({ kind: 'details', item: p })}
              emptyText="कोई मिलती बिक्री संपत्ति नहीं मिली"
              onReset={() => resetSection('buy')}
              loading={dataState === 'loading'}
            />
          </div>
        </section>

        <section className="section listings rent-section" id="rent" aria-labelledby="rent-title">
          <div className="wrap">
            <SectionHead
              eyebrow="किराये पर · किरायेदार केंद्रित"
              title={<span id="rent-title">किराये के घर, जो पहले दिन से अपने लगें</span>}
              subtitle="सुसज्जित, अर्ध-सुसज्जित और व्यावसायिक किराये — अलग अनुभाग, स्पष्ट फ़िल्टर, तेज़ निर्णय।"
              action={<button type="button" className="ghost" onClick={() => guardedModal('post')}><PlusCircle size={16} aria-hidden="true" /> किराये पर सूचीबद्ध करें</button>}
            />
            <FilterBar
              id="rent"
              kind={rent.kind} setKind={(v) => updateRent({ kind: v })}
              budget={rent.budget} setBudget={(v) => updateRent({ budget: v })}
              locality={rent.locality} setLocality={(v) => updateRent({ locality: v })}
              sort={rent.sort} setSort={(v) => updateRent({ sort: v })}
              budgets={budgetRent} localities={localities}
              savedOnly={rent.savedOnly} setSavedOnly={(v) => updateRent({ savedOnly: v })}
              savedCount={saved.length} resultCount={rentItems.length}
            />
            <ListingGrid
              items={rentItems} saved={saved} onSave={toggleSave}
              onEnquire={(p) => setModal({ kind: 'enquiry', item: p })}
              onPhoto={(p) => setModal({ kind: 'photo', item: p })}
              onDetails={(p) => setModal({ kind: 'details', item: p })}
              emptyText="कोई मिलती किराये की संपत्ति नहीं मिली"
              onReset={() => resetSection('rent')}
              loading={dataState === 'loading'}
            />
          </div>
        </section>

        <section className="section locality-section" aria-labelledby="locality-title">
          <div className="wrap">
            <SectionHead
              eyebrow="इलाकों को जानें"
              title={<span id="locality-title">बिहार के वे इलाके जहाँ विकास दिखता है</span>}
              subtitle="अपना इलाका चुनें और उसी के अनुसार संपत्तियाँ देखें। दरें प्रदर्शन के लिए नमूना डेटा हैं।"
            />
            <div className="locality-grid">
              {insights.map((x) => (
                <button
                  type="button"
                  key={x.area}
                  className="locality-card"
                  onClick={() => { updateBuy({ locality: x.area, savedOnly: false }); setHeroQuery(''); scrollTo('buy') }}
                >
                  <span><MapPin size={15} aria-hidden="true" /> {x.area}</span>
                  <b>{x.rate}</b>
                  <small><TrendingUp size={13} aria-hidden="true" /> {x.growth} वार्षिक</small>
                  <div className="bar" aria-hidden="true"><i style={{ width: `${x.width}%` }} /></div>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="section insights" id="insights" aria-labelledby="insights-title">
          <div className="wrap insight-grid">
            <div className="insight-copy">
              <span className="eyebrow">स्मार्ट टूल्स · निर्णय में मदद</span>
              <h2 id="insights-title">मूल्य की स्पष्टता से लेकर ईएमआई योजना तक</h2>
              <p>संपत्ति खरीदना केवल खोज नहीं, एक निर्णय है। इसलिए हमने मूल्य रुझान और ऋण कैलकुलेटर जैसे टूल जोड़े हैं — ताकि आप आत्मविश्वास के साथ निर्णय ले सकें।</p>
              <div className="feature-list">
                <div><BadgeCheck size={17} aria-hidden="true" /> सत्यापित बैज और समीक्षा की पारदर्शिता</div>
                <div><Heart size={17} aria-hidden="true" /> पसंदीदा सूची और सहेजी गई खोज</div>
                <div><Camera size={17} aria-hidden="true" /> हर सूची के लिए फ़ोटो व्यूअर</div>
                <div><MessageCircle size={17} aria-hidden="true" /> सुरक्षित पूछताछ और सीधा संपर्क</div>
              </div>
            </div>
            <div className="calculator">
              <div className="calc-head">
                <Calculator size={20} aria-hidden="true" />
                <div><b>गृह ऋण ईएमआई कैलकुलेटर</b><small>आपके अगले घर का त्वरित अनुमान</small></div>
              </div>
              <label>
                ऋण राशि <span>{money(Number(emi.amount))}</span>
                <input type="range" min="500000" max="30000000" step="100000" value={emi.amount}
                  onChange={(e) => setEmi({ ...emi, amount: e.target.value })} />
              </label>
              <label>
                ब्याज दर <span>{emi.rate}%</span>
                <input type="range" min="5" max="14" step="0.1" value={emi.rate}
                  onChange={(e) => setEmi({ ...emi, rate: e.target.value })} />
              </label>
              <label>
                अवधि <span>{emi.years} वर्ष</span>
                <input type="range" min="5" max="30" step="1" value={emi.years}
                  onChange={(e) => setEmi({ ...emi, years: e.target.value })} />
              </label>
              <div className="emi-result" aria-live="polite">
                <small>अनुमानित मासिक ईएमआई</small>
                <b>{money(emiResult)}</b>
                <span>अनुमान मात्र · वास्तविक शर्तें बैंक पर निर्भर करती हैं</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section reviews" id="reviews" aria-labelledby="reviews-title">
          <div className="wrap">
            <SectionHead
              eyebrow="ग्राहकों के अनुभव"
              title={<span id="reviews-title">सच्चे लोग, सच्ची संपत्ति यात्राएँ</span>}
              subtitle="खरीदारों, मालिकों और किरायेदारों की समीक्षाएँ — भरोसा अनुभवों से बनता है।"
              action={<button type="button" className="primary" onClick={() => guardedModal('review')}><Star size={16} aria-hidden="true" /> समीक्षा लिखें</button>}
            />
            <p className="review-summary">
              <Star size={15} fill="currentColor" aria-hidden="true" />
              औसत {avgRating ? avgRating.toFixed(1) : '—'} / 5 · {reviews.length} समीक्षाएँ
            </p>
            <div className="review-grid">
              {reviews.map((r) => (
                <article className="review-card" key={r.id}>
                  <div className="stars" role="img" aria-label={`${r.rating} में से 5 सितारे`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={15} fill={i < r.rating ? 'currentColor' : 'none'} aria-hidden="true" />
                    ))}
                  </div>
                  <p>“{r.text}”</p>
                  <div className="review-author">
                    <span aria-hidden="true">{String(r.name || '?').charAt(0)}</span>
                    <div><b>{r.name}</b><small>{r.role} · {r.date}</small></div>
                    <BadgeCheck size={16} aria-hidden="true" />
                  </div>
                </article>
              ))}
            </div>
            <div className="review-note">
              <ShieldCheck size={17} aria-hidden="true" /> समीक्षाएँ सत्यापित खातों से आती हैं और मॉडरेशन के बाद प्रकाशित होती हैं।
            </div>
          </div>
        </section>

        <section className="post-section" id="post" aria-labelledby="post-title">
          <div className="wrap post-inner">
            <div className="post-copy">
              <span className="eyebrow light">भरोसे के साथ सूचीबद्ध करें</span>
              <h2 id="post-title">आपकी संपत्ति,<br />सही लोगों के सामने।</h2>
              <p>60 सेकंड में सूची पोस्ट करें। खरीदार और किरायेदार दोनों के लिए अलग अनुभाग, पूछताछ और पसंदीदा सुविधाओं के साथ।</p>
              <button type="button" className="light-btn" onClick={() => guardedModal('post')}>अपनी संपत्ति जोड़ें <ArrowRight size={17} aria-hidden="true" /></button>
            </div>
            <div className="post-perks">
              <span><CheckCircle2 size={17} aria-hidden="true" /> निःशुल्क सूची</span>
              <span><CheckCircle2 size={17} aria-hidden="true" /> बिक्री और किराये का अलग प्रवाह</span>
              <span><CheckCircle2 size={17} aria-hidden="true" /> चित्र, मूल्य और इलाके का विवरण</span>
              <span><CheckCircle2 size={17} aria-hidden="true" /> मॉडरेशन के बाद प्रकाशन</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-grid">
          <div>
            <a className="brand inverse" href="#top">
              <span className="brandmark"><Home size={21} aria-hidden="true" /></span>
              <span>पटना प्रॉपर्टी <b>बाज़ार</b><small>घर खोजें। संभावनाएँ खोजें।</small></span>
            </a>
            <p>बिहार के लिए प्रीमियम संपत्ति खोज — स्पष्टता, भरोसे और बेहतर निर्णयों के इर्द-गिर्द।</p>
            <p className="footer-demo">सूचियाँ और समीक्षाएँ मॉडरेशन के बाद प्रकाशित होती हैं।</p>
          </div>
          <div>
            <h3>खोजें</h3>
            <a href="#categories">श्रेणियाँ</a>
            <a href="#buy">संपत्ति खरीदें</a>
            <a href="#rent">किराये पर लें</a>
            <a href="#insights">मूल्य विश्लेषण</a>
          </div>
          <div>
            <h3>कंपनी</h3>
            <a href="#reviews">समीक्षाएँ</a>
            <a href="#post">संपत्ति जोड़ें</a>
            <button type="button" className="text-link" onClick={() => setModal({ kind: 'about' })}>हमारे बारे में</button>
            <button type="button" className="text-link" onClick={() => setModal({ kind: 'contact' })}>संपर्क करें</button>
          </div>
          <div>
            <h3>संपर्क में रहें</h3>
            <p className="contact-line"><MapPin size={14} aria-hidden="true" /> {contact.address}</p>
            <p className="contact-line"><Phone size={14} aria-hidden="true" /> {contact.phone}</p>
            <p className="contact-line"><MessageCircle size={14} aria-hidden="true" /> {contact.email}</p>
            <button type="button" className="text-link" onClick={() => setModal({ kind: 'contact' })}>संपर्क फ़ॉर्म भरें</button>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} पटना प्रॉपर्टी बाज़ार। सर्वाधिकार सुरक्षित।</span>
          <span>{firebaseConfigured ? 'Firebase लाइव डेटा' : 'डेमो मोड'} · {listings.length} सूचियाँ · {reviews.length} समीक्षाएँ</span>
        </div>
      </footer>

      <Modal open={modal?.kind === 'enquiry'} onClose={closeModal} labelledBy="enquiry-title">
        <span className="eyebrow">पूछताछ</span>
        <h2 id="enquiry-title">{modal?.item?.title}</h2>
        <p className="modal-sub">{modal?.item?.locality}, {modal?.item?.city} · {modal?.item ? priceLabel(modal.item) : ''}</p>
        <form onSubmit={submitEnquiry}>
          <label>आपका नाम<input name="name" required autoComplete="name" placeholder="अपना नाम लिखें" /></label>
          <label>फ़ोन नंबर<input name="phone" required type="tel" autoComplete="tel" pattern="[0-9+\-\s]{10,}" placeholder="10 अंकों का मोबाइल नंबर" /></label>
          <label>संदेश<textarea name="message" rows="3" placeholder="मुझे इस संपत्ति के बारे में और जानकारी चाहिए"></textarea></label>
          <button className="primary full" type="submit" disabled={busyAction === 'enquiry'}>
            <Phone size={16} aria-hidden="true" /> {busyAction === 'enquiry' ? 'भेजा जा रहा है…' : 'पूछताछ भेजें'}
          </button>
          <small className="modal-note">आपका संदेश सुरक्षित रूप से टीम तक पहुँचेगा।</small>
        </form>
      </Modal>

      <Modal open={modal?.kind === 'post'} onClose={closeModal} labelledBy="post-title-modal" wide>
        <span className="eyebrow">संपत्ति जोड़ें</span>
        <h2 id="post-title-modal">अपनी संपत्ति सूचीबद्ध करें</h2>
        <p className="modal-sub">सूची मॉडरेशन के बाद प्रकाशित होगी। स्वीकृति तक यह आपके खाते में दिखेगी।</p>
        <form onSubmit={submitListing}>
          <div className="form-grid">
            <label>उद्देश्य<select name="purpose" defaultValue="sale"><option value="sale">बिक्री</option><option value="rent">किराया</option></select></label>
            <label>श्रेणी<select name="category">{categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select></label>
            <label className="span2">शीर्षक<input name="title" required maxLength="80" placeholder="जैसे: दानापुर में प्रीमियम 3 बीएचके" /></label>
            <label>इलाका<input name="locality" required maxLength="60" placeholder="दानापुर" /></label>
            <label>शहर<input name="city" maxLength="60" placeholder="पटना" /></label>
            <label>मूल्य (₹)<input name="price" type="number" inputMode="numeric" min="1" required placeholder="7800000" /></label>
            <label>क्षेत्रफल (वर्गफुट)<input name="area" type="number" inputMode="numeric" min="1" required placeholder="1450" /></label>
            <label>बीएचके<input name="beds" type="number" inputMode="numeric" min="0" max="20" placeholder="3" /></label>
            <label>स्नानघर<input name="baths" type="number" inputMode="numeric" min="0" max="20" placeholder="2" /></label>
            <label className="span2">चित्र लिंक (वैकल्पिक)<input name="image" type="url" placeholder="https://..." /></label>
            <label className="span2">विवरण<textarea name="description" rows="2" maxLength="400" placeholder="संपत्ति के बारे में कुछ लिखें"></textarea></label>
          </div>
          <div className="form-grid owner-grid">
            <label>आपका नाम<input name="name" required autoComplete="name" placeholder="मालिक / एजेंट का नाम" /></label>
            <label>फ़ोन<input name="phone" required type="tel" autoComplete="tel" pattern="[0-9+\-\s]{10,}" placeholder="संपर्क नंबर" /></label>
          </div>
          <button className="primary full" type="submit" disabled={busyAction === 'post'}>
            <PlusCircle size={16} aria-hidden="true" /> {busyAction === 'post' ? 'सहेजा जा रहा है…' : 'सूची समीक्षा के लिए भेजें'}
          </button>
        </form>
      </Modal>

      <Modal open={modal?.kind === 'review'} onClose={closeModal} labelledBy="review-title-modal">
        <span className="eyebrow">ग्राहक समीक्षा</span>
        <h2 id="review-title-modal">अपना अनुभव साझा करें</h2>
        <p className="modal-sub">आपकी समीक्षा मॉडरेशन के बाद प्रकाशित होगी।</p>
        <form onSubmit={submitReview}>
          <label>आपका नाम<input name="name" required autoComplete="name" maxLength="60" placeholder="अपना नाम लिखें" /></label>
          <label>मूल्यांकन
            <select name="rating" defaultValue="5">
              <option value="5">5 सितारे · उत्कृष्ट</option>
              <option value="4">4 सितारे · बहुत अच्छा</option>
              <option value="3">3 सितारे · अच्छा</option>
              <option value="2">2 सितारे · सामान्य</option>
              <option value="1">1 सितारा · कमज़ोर</option>
            </select>
          </label>
          <label>आपकी समीक्षा<textarea name="text" rows="4" required maxLength="500" placeholder="आपका अनुभव कैसा रहा?"></textarea></label>
          <button className="primary full" type="submit" disabled={busyAction === 'review'}>
            <Star size={16} aria-hidden="true" /> {busyAction === 'review' ? 'भेजा जा रहा है…' : 'समीक्षा भेजें'}
          </button>
        </form>
      </Modal>

      <Modal open={modal?.kind === 'details'} onClose={closeModal} labelledBy="details-title" wide>
        {modal?.item && (
          <div className="details">
            <span className="eyebrow">संपत्ति विवरण</span>
            <h2 id="details-title">{modal.item.title}</h2>
            <p className="modal-sub">{modal.item.locality}, {modal.item.city} · {modal.item.posted}</p>
            <div className="detail-media">
              <img src={modal.item.image} alt={`${modal.item.title} — ${modal.item.locality}`} width="900" height="600" loading="lazy" decoding="async" />
            </div>
            <div className="detail-badges">
              {modal.item.verified
                ? <span className="badge verified"><BadgeCheck size={12} aria-hidden="true" /> सत्यापित</span>
                : <span className="badge neutral">नई सूची</span>}
              <span className="badge neutral">{modal.item.purpose === 'sale' ? 'बिक्री हेतु' : 'किराये हेतु'}</span>
              <span className="badge neutral">{categoryLabel[modal.item.category]}</span>
            </div>
            <dl className="detail-grid">
              <div><dt>मूल्य</dt><dd>{priceLabel(modal.item)}</dd></div>
              {modal.item.beds > 0 && <div><dt>बीएचके</dt><dd>{modal.item.beds}</dd></div>}
              {modal.item.baths > 0 && <div><dt>स्नानघर</dt><dd>{modal.item.baths}</dd></div>}
              <div><dt>क्षेत्रफल</dt><dd>{money(modal.item.area)} वर्गफुट</dd></div>
              <div><dt>सूचीकर्ता</dt><dd>{modal.item.builder}</dd></div>
            </dl>
            <p className="detail-desc">{modal.item.description}</p>
            <h3 className="detail-sub">सुविधाएँ</h3>
            <div className="detail-amenities">
              {modal.item.amenities.map((a) => <span key={a}><CheckCircle2 size={13} aria-hidden="true" /> {a}</span>)}
            </div>
            <div className="detail-actions">
              <button type="button" className="primary" onClick={() => setModal({ kind: 'enquiry', item: modal.item })}>
                <Phone size={16} aria-hidden="true" /> पूछताछ भेजें
              </button>
              <button type="button" className="ghost" onClick={() => setModal({ kind: 'photo', item: modal.item })}>
                <Camera size={16} aria-hidden="true" /> फ़ोटो देखें
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={modal?.kind === 'photo'} onClose={closeModal} labelledBy="photo-title" className="photo-modal" wide>
        {modal?.item && (
          <div className="photo-view">
            <h2 id="photo-title">{modal.item.title}</h2>
            <p className="modal-sub">{modal.item.locality}, {modal.item.city}</p>
            <img src={modal.item.image} alt={`${modal.item.title} — ${modal.item.locality}, ${modal.item.city}`} width="1400" height="900" decoding="async" />
            <small className="modal-note">फ़ोटो सूचीकर्ता द्वारा उपलब्ध कराई गई है।</small>
          </div>
        )}
      </Modal>

      <Modal open={modal?.kind === 'contact'} onClose={closeModal} labelledBy="contact-title">
        <span className="eyebrow">संपर्क</span>
        <h2 id="contact-title">हमें संदेश भेजें</h2>
        <p className="modal-sub">सामान्य प्रश्न, सुझाव या साझेदारी के लिए लिखें।</p>
        <form onSubmit={submitEnquiry}>
          <label>आपका नाम<input name="name" required autoComplete="name" placeholder="अपना नाम लिखें" /></label>
          <label>फ़ोन नंबर<input name="phone" required type="tel" autoComplete="tel" pattern="[0-9+\-\s]{10,}" placeholder="10 अंकों का मोबाइल नंबर" /></label>
          <label>संदेश<textarea name="message" rows="3" required placeholder="आप क्या कहना चाहते हैं?"></textarea></label>
          <button className="primary full" type="submit" disabled={busyAction === 'enquiry'}>
            <MessageCircle size={16} aria-hidden="true" /> {busyAction === 'enquiry' ? 'भेजा जा रहा है…' : 'संदेश भेजें'}
          </button>
          <small className="modal-note">आपका संदेश सुरक्षित रूप से टीम तक पहुँचेगा।</small>
        </form>
      </Modal>

      <Modal open={modal?.kind === 'about'} onClose={closeModal} labelledBy="about-title">
        <span className="eyebrow">हमारे बारे में</span>
        <h2 id="about-title">बिहार के लिए बना प्रॉपर्टी प्लेटफ़ॉर्म</h2>
        <p className="about-text">
          पटना प्रॉपर्टी बाज़ार का उद्देश्य बिहार में संपत्ति खोजना आसान, पारदर्शी और भरोसेमंद बनाना है।
          यहाँ अपार्टमेंट, भूखंड, विला, मकान और व्यावसायिक स्थान — सभी अलग श्रेणियों में मिलते हैं, और
          खरीद तथा किराये के अनुभाग पूरी तरह अलग रखे गए हैं।
        </p>
        <p className="about-text">
          हर सूची मॉडरेशन से गुज़रती है, और पूछताछ सुरक्षित Firebase डेटाबेस में सहेजी जाती है।
          खाता बनाकर आप अपनी सूचियाँ और समीक्षाएँ कभी भी देख सकते हैं।
        </p>
        <button type="button" className="primary full" onClick={() => setModal({ kind: 'contact' })}>
          <MessageCircle size={16} aria-hidden="true" /> संपर्क करें
        </button>
      </Modal>

      <Modal open={modal?.kind === 'login'} onClose={closeModal} labelledBy="login-title">
        <span className="eyebrow">खाता</span>
        <h2 id="login-title">{authMode === 'signup' ? 'नया खाता बनाएँ' : 'लॉगिन करें'}</h2>
        <p className="modal-sub">सूची पोस्ट करने और समीक्षा लिखने के लिए खाता आवश्यक है। पसंदीदा बिना लॉगिन भी सहेजे जा सकते हैं।</p>
        <div className="auth-tabs" role="group" aria-label="लॉगिन या नया खाता">
          <button
            type="button"
            className={authMode === 'login' ? 'active' : ''}
            aria-pressed={authMode === 'login'}
            onClick={() => { setAuthMode('login'); setAuthError('') }}
          >
            लॉगिन
          </button>
          <button
            type="button"
            className={authMode === 'signup' ? 'active' : ''}
            aria-pressed={authMode === 'signup'}
            onClick={() => { setAuthMode('signup'); setAuthError('') }}
          >
            नया खाता
          </button>
        </div>
        <form onSubmit={submitAuth}>
          {authMode === 'signup' && (
            <label>आपका नाम<input name="name" required autoComplete="name" maxLength="60" placeholder="पूरा नाम" /></label>
          )}
          <label>ईमेल
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label>पासवर्ड
            <input
              name="password"
              type="password"
              required
              minLength="6"
              autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
              placeholder="कम से कम 6 अक्षर"
            />
          </label>
          {authError && <p className="form-error" role="alert">{authError}</p>}
          <button className="primary full" type="submit" disabled={authBusy}>
            {authBusy ? 'प्रतीक्षा करें…' : authMode === 'signup' ? <><User size={16} aria-hidden="true" /> खाता बनाएँ</> : <><KeyRound size={16} aria-hidden="true" /> लॉगिन करें</>}
          </button>
          {authMode === 'login' && (
            <button type="button" className="text-link reset-link" onClick={handleReset} disabled={authBusy}>
              पासवर्ड भूल गए? रीसेट लिंक भेजें
            </button>
          )}
          <small className="modal-note">आपकी जानकारी सुरक्षित Firebase खाते में रहती है।</small>
        </form>
      </Modal>

      <Modal open={modal?.kind === 'account'} onClose={closeModal} labelledBy="account-title" wide>
        {user && (
          <div className="account">
            <span className="eyebrow">मेरा खाता</span>
            <h2 id="account-title">{displayName}</h2>
            <p className="modal-sub">{user.email} {isAdmin ? '· व्यवस्थापक' : ''}</p>
            <div className="account-stats">
              <span><b>{myListings.length}</b><small>मेरी सूचियाँ</small></span>
              <span><b>{myReviews.length}</b><small>मेरी समीक्षाएँ</small></span>
              <span><b>{saved.length}</b><small>पसंदीदा</small></span>
            </div>
            <h3 className="detail-sub">मेरी सूचियाँ</h3>
            {myListings.length ? (
              <div className="account-list">
                {myListings.map((p) => (
                  <div className="account-item" key={p.id}>
                    <div><b>{p.title}</b><small>{p.locality}, {p.city} · {priceLabel(p)}</small></div>
                    <span className={`badge ${statusBadge[p.status] || 'neutral'}`}>{statusLabel[p.status] || p.status}</span>
                  </div>
                ))}
              </div>
            ) : <p className="admin-empty">अभी कोई सूची नहीं — पहली संपत्ति जोड़ें।</p>}
            <h3 className="detail-sub">मेरी समीक्षाएँ</h3>
            {myReviews.length ? (
              <div className="account-list">
                {myReviews.map((r) => (
                  <div className="account-item" key={r.id}>
                    <div><b>{r.rating} / 5 · {r.date}</b><small>{r.text}</small></div>
                    <span className={`badge ${statusBadge[r.status] || 'neutral'}`}>{statusLabel[r.status] || r.status}</span>
                  </div>
                ))}
              </div>
            ) : <p className="admin-empty">अभी कोई समीक्षा नहीं।</p>}
            <div className="detail-actions">
              <button type="button" className="primary" onClick={() => setModal({ kind: 'post' })}>
                <PlusCircle size={16} aria-hidden="true" /> संपत्ति जोड़ें
              </button>
              {isAdmin && (
                <button type="button" className="ghost" onClick={() => { setAdminTab('listings'); setModal({ kind: 'admin' }) }}>
                  <ShieldCheck size={16} aria-hidden="true" /> मॉडरेशन
                </button>
              )}
              <button type="button" className="ghost" onClick={handleLogout}>
                <LogOut size={16} aria-hidden="true" /> लॉगआउट
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={modal?.kind === 'admin'} onClose={closeModal} labelledBy="admin-title" wide>
        {isAdmin && (
          <div className="admin">
            <span className="eyebrow">व्यवस्थापक</span>
            <h2 id="admin-title">मॉडरेशन कक्ष</h2>
            <p className="modal-sub">नई सूचियाँ और समीक्षाएँ स्वीकृति के बाद सार्वजनिक होती हैं।</p>
            <div className="admin-tabs" role="group" aria-label="मॉडरेशन अनुभाग">
              {[
                ['listings', 'सूचियाँ', pendingListings.length],
                ['reviews', 'समीक्षाएँ', pendingReviews.length],
                ['enquiries', 'पूछताछ', enquiries.length],
                ['published', 'प्रकाशित', publishedListings.length]
              ].map(([key, label, count]) => (
                <button
                  type="button"
                  key={key}
                  className={adminTab === key ? 'active' : ''}
                  aria-pressed={adminTab === key}
                  onClick={() => setAdminTab(key)}
                >
                  {label} <b>{count}</b>
                </button>
              ))}
            </div>

            {adminTab === 'listings' && (
              pendingListings.length ? (
                <div className="admin-list">
                  {pendingListings.map((p) => (
                    <article className="admin-item" key={p.id}>
                      <div className="admin-info">
                        <b>{p.title}</b>
                        <small>{p.locality}, {p.city} · {priceLabel(p)} · {p.ownerName || p.builder}</small>
                        <small>{p.description}</small>
                      </div>
                      <div className="admin-actions">
                        <button type="button" className="primary small" disabled={busyAction === p.id} onClick={() => changeListingStatus(p.id, 'approved')}>
                          <CheckCircle2 size={14} aria-hidden="true" /> स्वीकृत
                        </button>
                        <button type="button" className="ghost small" disabled={busyAction === p.id} onClick={() => changeListingStatus(p.id, 'rejected')}>
                          <X size={14} aria-hidden="true" /> अस्वीकृत
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : <p className="admin-empty">कोई सूची समीक्षा की प्रतीक्षा में नहीं है।</p>
            )}

            {adminTab === 'reviews' && (
              pendingReviews.length ? (
                <div className="admin-list">
                  {pendingReviews.map((r) => (
                    <article className="admin-item" key={r.id}>
                      <div className="admin-info">
                        <b>{r.name} · {r.rating} / 5</b>
                        <small>{r.text}</small>
                      </div>
                      <div className="admin-actions">
                        <button type="button" className="primary small" disabled={busyAction === r.id} onClick={() => changeReviewStatus(r.id, 'approved')}>
                          <CheckCircle2 size={14} aria-hidden="true" /> स्वीकृत
                        </button>
                        <button type="button" className="ghost small" disabled={busyAction === r.id} onClick={() => changeReviewStatus(r.id, 'rejected')}>
                          <X size={14} aria-hidden="true" /> अस्वीकृत
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : <p className="admin-empty">कोई समीक्षा मॉडरेशन की प्रतीक्षा में नहीं है।</p>
            )}

            {adminTab === 'enquiries' && (
              enquiries.length ? (
                <div className="admin-list">
                  {enquiries.map((enq) => (
                    <article className="admin-item" key={enq.id}>
                      <div className="admin-info">
                        <b>{enq.name} · {enq.phone}</b>
                        <small>{enq.propertyTitle} · {enq.date}</small>
                        {enq.message && <small>{enq.message}</small>}
                      </div>
                      <div className="admin-actions">
                        <a className="ghost small" href={`tel:${enq.phone}`}>
                          <Phone size={14} aria-hidden="true" /> कॉल
                        </a>
                        <button type="button" className="ghost small" disabled={busyAction === enq.id} onClick={() => removeEnquiry(enq.id)}>
                          <Trash2 size={14} aria-hidden="true" /> हटाएँ
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : <p className="admin-empty">अभी कोई पूछताछ नहीं आई।</p>
            )}

            {adminTab === 'published' && (
              publishedListings.length ? (
                <div className="admin-list">
                  {publishedListings.map((p) => (
                    <article className="admin-item" key={p.id}>
                      <div className="admin-info">
                        <b>{p.title}</b>
                        <small>{p.locality}, {p.city} · {priceLabel(p)} · {p.ownerName || p.builder}</small>
                      </div>
                      <div className="admin-actions">
                        <button type="button" className="ghost small" disabled={busyAction === p.id} onClick={() => removeListing(p.id)}>
                          <Trash2 size={14} aria-hidden="true" /> हटाएँ
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : <p className="admin-empty">अभी कोई प्रकाशित सूची नहीं।</p>
            )}

            {adminReviews.length > 0 && (
              <p className="admin-note">कुल {adminReviews.length} समीक्षाएँ · {publishedListings.length} प्रकाशित सूचियाँ</p>
            )}
          </div>
        )}
      </Modal>

      {toast && (
        <div className="toast" role="status" aria-live="polite" aria-atomic="true">
          <CheckCircle2 size={17} aria-hidden="true" /> {toast}
        </div>
      )}
    </div>
  )
}
