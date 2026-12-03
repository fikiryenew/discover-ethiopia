import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, X, ArrowRight, RefreshCw } from 'lucide-react';
import { apiGet } from '../services/api';
import './SearchPage.css';

const RESULT_TYPES = [
  { key: 'all', label: 'All Results' },
  { key: 'destination', label: 'Destinations' },
  { key: 'article', label: 'Culture' },
  { key: 'hotel', label: 'Hotels' },
  { key: 'event', label: 'Events' },
];

const SAMPLE_CATALOG = [
  {
    id: 'dest-1',
    kind: 'destination',
    title: 'Lalibela Rock-Hewn Churches',
    subtitle: 'Amhara Region · Heritage',
    description:
      'Eleven medieval monolithic churches carved directly out of living volcanic rock.',
    to: '/destinations/lalibela-rock-hewn-churches',
  },
  {
    id: 'dest-2',
    kind: 'destination',
    title: 'Simien Mountains National Park',
    subtitle: 'Amhara Region · Nature',
    description:
      'Dramatic highland escarpments, gelada baboons, and sweeping panoramic treks.',
    to: '/destinations/simien-mountains',
  },
  {
    id: 'dest-3',
    kind: 'destination',
    title: 'Hawassa & Lake Hawassa',
    subtitle: 'Sidama / Rift Valley · Lakes & Nature',
    description:
      'Relaxed lakeside city with morning fish market energy, birdlife, and acacia shores.',
    to: '/destinations/hawassa-lake',
  },
  {
    id: 'art-1',
    kind: 'article',
    title: 'The Buna Ceremony: Hospitality in Three Rounds',
    subtitle: 'Culture · Coffee',
    description:
      'Roasted over glowing charcoal and brewed in a clay jebena across Abol, Tona, and Baraka.',
    to: '/articles/ethiopian-coffee-ceremony',
  },
  {
    id: 'art-2',
    kind: 'article',
    title: 'Injera & Communal Dining Traditions',
    subtitle: 'Culture · Food',
    description:
      'Spongy teff flatbread served with doro wat, kitfo, and vegetarian fasting platters.',
    to: '/articles/injera-and-cuisine',
  },
  {
    id: 'hotel-1',
    kind: 'hotel',
    title: 'Kuriftu Resort & Spa',
    subtitle: 'Bahir Dar · 5-Star',
    description:
      'Lakefront resort offering spa relaxation, pool access, and Blue Nile & Lake Tana excursions.',
    to: '/hotels/kuriftu-resort-bahir-dar',
  },
  {
    id: 'hotel-2',
    kind: 'hotel',
    title: 'Haile Resort Hawassa',
    subtitle: 'Hawassa · 4-Star',
    description:
      'Lakeside stay featuring garden grounds, swimming pool, and easy access to Lake Hawassa.',
    to: '/hotels/haile-resort-hawassa',
  },
  {
    id: 'ev-1',
    kind: 'event',
    title: 'Timket (Epiphany) Processions',
    subtitle: 'January · Gondar & Lalibela',
    description:
      'Vibrant celebrations, liturgical chants, traditional umbrellas, and communal gatherings.',
    to: '/events',
  },
  {
    id: 'ev-2',
    kind: 'event',
    title: 'Meskel & Demera Bonfire',
    subtitle: 'September · Addis Ababa & Nationwide',
    description:
      'Evening lighting of the tall Demera bonfire decorated with golden Adey Abeba flowers.',
    to: '/events',
  },
];

function normalizeSearchResult(item, index) {
  const kind = item.kind || item.type || 'destination';
  const slug = item.slug || '';

  let to = item.to;
  if (!to) {
    if (kind === 'destination') to = `/destinations/${slug}`;
    else if (kind === 'article') to = `/articles/${slug}`;
    else if (kind === 'hotel') to = `/hotels/${slug}`;
    else to = '/events';
  }

  return {
    id: item.id ?? `${kind}-${index}`,
    kind,
    title: item.title || item.name || 'Untitled',
    subtitle: item.subtitle || item.region || item.category || item.location || '',
    description: item.description || item.excerpt || item.summary || '',
    to,
  };
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [inputValue, setInputValue] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [selectedKind, setSelectedKind] = useState('all');
  const [status, setStatus] = useState('loading');
  const [results, setResults] = useState([]);
  const [usingPreview, setUsingPreview] = useState(false);

  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    setInputValue(paramQ);
    setActiveQuery(paramQ);
  }, [searchParams]);

  const runSearch = useCallback(async () => {
    setStatus('loading');
    setUsingPreview(false);

    try {
      const qs = activeQuery.trim()
        ? `?q=${encodeURIComponent(activeQuery.trim())}`
        : '';
      const res = await apiGet(`/search${qs}`);
      const rawList = Array.isArray(res?.data)
        ? res.data
        : [
            ...(res?.data?.destinations || []).map((d) => ({ ...d, kind: 'destination' })),
            ...(res?.data?.articles || []).map((a) => ({ ...a, kind: 'article' })),
            ...(res?.data?.hotels || []).map((h) => ({ ...h, kind: 'hotel' })),
            ...(res?.data?.events || []).map((e) => ({ ...e, kind: 'event' })),
          ];

      const normalized = rawList.map(normalizeSearchResult);
      setResults(normalized);
      setStatus(normalized.length ? 'success' : 'empty');
    } catch {
      setResults(SAMPLE_CATALOG);
      setUsingPreview(true);
      setStatus('success');
    }
  }, [activeQuery]);

  useEffect(() => {
    runSearch();
  }, [runSearch]);

  const filteredResults = useMemo(() => {
    const q = activeQuery.trim().toLowerCase();

    return results.filter((item) => {
      const matchesKind = selectedKind === 'all' || item.kind === selectedKind;
      if (!matchesKind) return false;
      if (!q) return true;

      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.kind.toLowerCase().includes(q)
      );
    });
  }, [results, activeQuery, selectedKind]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = inputValue.trim();
    setActiveQuery(trimmed);
    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  }

  function handleClear() {
    setInputValue('');
    setActiveQuery('');
    setSelectedKind('all');
    setSearchParams({});
  }

  return (
    <div className="search-page">
      <header className="search-header-box">
        <span className="search-eyebrow">Explore Everything</span>
        <h1 className="search-heading">Search Discover Ethiopia</h1>
        <p className="search-lead">
          Look up destinations, culture stories, hotels and resorts, and festivals across Ethiopia.
        </p>
      </header>

      <section className="search-controls-card" aria-label="Search controls">
        <form onSubmit={handleSubmit} className="search-form-row">
          <div className="search-input-wrap">
            <SearchIcon size={18} className="search-input-icon" />
            <input
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search Lalibela, coffee ceremony, Hawassa, Timket..."
              aria-label="Search query"
              className="search-main-input"
            />
            {inputValue && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search"
                className="search-clear-icon-btn"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button type="submit" className="search-submit-btn">
            Search
          </button>
        </form>

        <div className="search-type-pills" role="group" aria-label="Filter by type">
          {RESULT_TYPES.map((type) => {
            const active = selectedKind === type.key;
            return (
              <button
                key={type.key}
                type="button"
                onClick={() => setSelectedKind(type.key)}
                className={`search-type-pill ${active ? 'search-type-pill--active' : ''}`}
              >
                {type.label}
              </button>
            );
          })}
        </div>
      </section>

      {usingPreview && (
        <div className="demo-notice">
          <span>
            Showing starter search items while <code>/api/v1/search</code> is offline.
          </span>
          <button type="button" onClick={runSearch} className="retry-link-btn">
            <RefreshCw size={14} /> Retry API
          </button>
        </div>
      )}

      {status === 'loading' && (
        <div className="search-state-box">
          <p className="item-title">Searching across Discover Ethiopia...</p>
        </div>
      )}

      {status === 'error' && (
        <div className="search-state-box search-state-box--error">
          <p className="item-title">Search could not be completed.</p>
          <button type="button" onClick={runSearch} className="search-reset-btn">
            Try Again
          </button>
        </div>
      )}

      {status !== 'loading' && status !== 'error' && filteredResults.length === 0 && (
        <div className="search-state-box">
          <p className="item-title">No matching results found.</p>
          <p className="item-meta">Try another keyword or clear your active filter.</p>
          <button type="button" onClick={handleClear} className="search-reset-btn">
            Reset Search
          </button>
        </div>
      )}

      {status === 'success' && filteredResults.length > 0 && (
        <>
          <div className="search-results-summary">
            Showing <strong>{filteredResults.length}</strong> result
            {filteredResults.length === 1 ? '' : 's'}
            {activeQuery ? ` for "${activeQuery}"` : ''}
          </div>

          <div className="search-results-grid">
            {filteredResults.map((item) => (
              <Link key={item.id} to={item.to} className="search-result-card">
                <div>
                  <div className="search-result-top">
                    <span className="search-kind-badge">{item.kind}</span>
                    {item.subtitle && (
                      <span className="search-sub-label">{item.subtitle}</span>
                    )}
                  </div>

                  <h2 className="search-result-title">{item.title}</h2>
                  {item.description && (
                    <p className="search-result-desc">{item.description}</p>
                  )}
                </div>

                <div className="search-result-footer">
                  <span className="search-result-cta">
                    Open <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}