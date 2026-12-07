import { ChevronDown, Heart } from 'lucide-react'
import { ANY_BEDS, ANY_LOCALITY, categoryLabel, categories, sortOptions } from '../data'

export default function FilterBar({
  id, kind, setKind, budget, setBudget, beds, setBeds, locality, setLocality,
  sort, setSort, budgets, localities, savedOnly, setSavedOnly, savedCount, resultCount
}) {
  return (
    <div className="filterbar" role="group" aria-label={id === 'buy' ? 'बिक्री संपत्ति फ़िल्टर' : 'किराये की संपत्ति फ़िल्टर'}>
      <div className="filter-row">
        <div className="chips" role="group" aria-label="संपत्ति श्रेणी">
          {['All', ...categories.map((c) => c.key)].map((k) => (
            <button
              key={k}
              type="button"
              className={kind === k ? 'chosen' : ''}
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
            >
              {k === 'All' ? 'सभी प्रकार' : categoryLabel[k]}
            </button>
          ))}
        </div>

        <div className="selects">
          <label>
            <select aria-label="बजट" value={budget} onChange={(e) => setBudget(e.target.value)}>
              {budgets.map((b) => <option key={b.label} value={b.label}>{b.label}</option>)}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>

          {setBeds && (
            <label>
              <select aria-label="बीएचके" value={beds} onChange={(e) => setBeds(e.target.value)}>
                <option>{ANY_BEDS}</option>
                <option>1 बीएचके</option>
                <option>2 बीएचके</option>
                <option>3 बीएचके</option>
                <option>4+ बीएचके</option>
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </label>
          )}

          <label>
            <select aria-label="इलाका" value={locality} onChange={(e) => setLocality(e.target.value)}>
              <option>{ANY_LOCALITY}</option>
              {localities.map((l) => <option key={l}>{l}</option>)}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>

          <label>
            <select aria-label="क्रमबद्धता" value={sort} onChange={(e) => setSort(e.target.value)}>
              {sortOptions.map((s) => <option key={s}>{s}</option>)}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
        </div>
      </div>

      <div className="filter-meta">
        <span className="result-count" aria-live="polite">{resultCount} परिणाम</span>
        <button
          type="button"
          className={`saved-toggle ${savedOnly ? 'on' : ''}`}
          aria-pressed={savedOnly}
          onClick={() => setSavedOnly(!savedOnly)}
        >
          <Heart size={14} fill={savedOnly ? 'currentColor' : 'none'} aria-hidden="true" /> पसंदीदा ({savedCount})
        </button>
      </div>
    </div>
  )
}
