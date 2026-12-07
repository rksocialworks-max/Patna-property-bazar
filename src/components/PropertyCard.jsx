import {
  Bath, BedDouble, BadgeCheck, Camera, CheckCircle2, Heart, MapPin, Maximize2,
  Phone, Sparkles, ArrowUpRight
} from 'lucide-react'
import { categoryLabel, img, money, priceLabel } from '../data'

export default function PropertyCard({ p, saved, onSave, onEnquire, onPhoto, onDetails }) {
  return (
    <article className="property-card">
      <div className="card-media">
        <img
          src={p.image}
          alt={`${p.title} — ${p.locality}, ${p.city}`}
          width="900"
          height="600"
          loading="lazy"
          decoding="async"
          onError={(e) => {
            const el = e.currentTarget
            if (el.dataset.fallback) return
            el.dataset.fallback = '1'
            el.src = img('photo-1600585154340-be6161a56a0c')
          }}
        />
        <div className="card-badges">
          {p.featured && <span className="badge featured"><Sparkles size={12} aria-hidden="true" /> विशेष</span>}
          {p.verified
            ? <span className="badge verified"><BadgeCheck size={12} aria-hidden="true" /> सत्यापित</span>
            : <span className="badge pending">समीक्षा में</span>}
        </div>
        <button
          type="button"
          className={`heart ${saved ? 'on' : ''}`}
          aria-pressed={saved}
          aria-label={saved ? `${p.title} को पसंदीदा से हटाएँ` : `${p.title} को पसंदीदा में जोड़ें`}
          onClick={() => onSave(p.id)}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
        <span className="purpose-pill">{p.purpose === 'sale' ? 'बिक्री हेतु' : 'किराये हेतु'}</span>
      </div>

      <div className="card-body">
        <div className="card-top">
          <span className="category-tag">{categoryLabel[p.category] || p.category}</span>
          <small>{p.posted}</small>
        </div>
        <h3><button type="button" className="card-title" onClick={() => onDetails(p)}>{p.title}</button></h3>
        <p className="location"><MapPin size={14} aria-hidden="true" /> {p.locality}, {p.city}</p>
        <div className="specs">
          {p.beds > 0 && <span><BedDouble size={15} aria-hidden="true" /> {p.beds} बीएचके</span>}
          {p.baths > 0 && <span><Bath size={15} aria-hidden="true" /> {p.baths} स्नानघर</span>}
          <span><Maximize2 size={15} aria-hidden="true" /> {money(p.area)} वर्गफुट</span>
        </div>
        <p className="description">{p.description}</p>
        <div className="amenities">
          {p.amenities.slice(0, 3).map((a) => <span key={a}><CheckCircle2 size={12} aria-hidden="true" /> {a}</span>)}
        </div>
        <div className="card-footer">
          <div><b className="price">{priceLabel(p)}</b><small>{p.builder}</small></div>
          <div className="card-actions">
            <button type="button" className="icon-btn" aria-label={`${p.title} की फ़ोटो देखें`} onClick={() => onPhoto(p)}>
              <Camera size={16} aria-hidden="true" />
            </button>
            <button type="button" className="icon-btn" aria-label={`${p.title} का पूरा विवरण देखें`} onClick={() => onDetails(p)}>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
            <button type="button" className="primary small" onClick={() => onEnquire(p)}>
              <Phone size={14} aria-hidden="true" /> संपर्क करें
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
