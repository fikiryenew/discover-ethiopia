import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Star, ArrowRight, RefreshCw } from 'lucide-react';
import { apiGet } from '../services/api';
import './DestinationsPage.css';

const SAMPLE_DESTINATIONS = [
  {
    id: 1,
    slug: 'lalibela',
    name: 'Lalibela',
    region: 'Amhara',
    category: 'historical',
    bestSeason: 'Oct – Mar',
    summary: '12th-century rock-hewn monolithic churches carved deep into volcanic stone.',
    ratingAvg: 4.9,
    ratingCount: 214,
    coverImage: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    slug: 'simien-mountains',
    name: 'Simien Mountains National Park',
    region: 'Amhara',
    category: 'natural',
    bestSeason: 'Oct – Apr',
    summary: 'Dramatic jagged peaks, deep escarpments, and rare endemic wildlife.',
    ratingAvg: 4.8,
    ratingCount: 162,
    coverImage: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    slug: 'harar-jugol',
    name: 'Harar Jugol',
    region: 'Harari',
    category: 'historical',
    bestSeason: 'Nov – Feb',
    summary: 'Fortified historic walled city known for colorful alleys, markets, and heritage.',
    ratingAvg: 4.7,
    ratingCount: 98,
    coverImage: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    slug: 'aksum',
    name: 'Aksum',
    region: 'Tigray',
    category: 'historical',
    bestSeason: 'Oct – Mar',
    summary: 'Ancient capital of the Aksumite Empire featuring towering granite obelisks.',
    ratingAvg: 4.7,
    ratingCount: 115,
    coverImage: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 5,
    slug: 'bale-mountains',
    name: 'Bale Mountains National Park',
    region: 'Oromia',
    category: 'natural',
    bestSeason: 'Nov – Mar',
    summary: 'Afro-alpine plateau, Harenna Forest, and home to the rare Ethiopian wolf.',
    ratingAvg: 4.8,
    ratingCount: 89,
    coverImage: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 6,
    slug: 'addis-ababa',
    name: 'Addis Ababa',
    region: 'Addis Ababa',
    category: 'city',
    bestSeason: 'Year-round',
    summary: 'Vibrant capital city with the National Museum, Entoto hills, and lively coffee houses.',
    ratingAvg: 4.5,
    ratingCount: 310,
    coverImage: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80',
  },
];

export default function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState('loading');
  const [items, setItems] = useState([]);
  const [usingPreview, setUsingPreview] = useState(false);

  const selectedRegion = searchParams.get('region') || '';
  const selectedCategory = searchParams.get('category') || '';
  const queryText = searchParams.get('q') || '';

  const loadDestinations = useCallback(async () => {
    setStatus('loading');
    setUsingPreview(false);

    try {
      const params = new URLSearchParams();
      if (selectedRegion) params.set('region', selectedRegion);
      if (selectedCategory) params.set('category', selectedCategory);
      if (queryText.trim()) params.set('q', queryText.trim());

      const qs = params.toString();
      const res = await apiGet(`/destinations${qs ? `?${qs}` : ''}`);
      const list = res?.data || [];

      setItems(list);
      setStatus(list.length ? 'success' : 'empty');
    } catch {
      setItems(SAMPLE_DESTINATIONS);
      setUsingPreview(true);
      setStatus('success');
    }
  }, [selectedRegion, selectedCategory, queryText]);

  useEffect(() => {
    loadDestinations();
  }, [loadDestinations]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const regionName = typeof item.region === 'object' ? item.region?.name : item.region;
      const matchesRegion =
        !selectedRegion ||
        (regionName && regionName.toLowerCase() === selectedRegion.toLowerCase());
      const matchesCategory =
        !selectedCategory ||
        (item.category && item.category.toLowerCase() === selectedCategory.toLowerCase());
      const matchesQuery =
        !queryText.trim() ||
        item.name.toLowerCase().includes(queryText.trim().toLowerCase()) ||
        (item.summary && item.summary.toLowerCase().includes(queryText.trim().toLowerCase()));

      return matchesRegion && matchesCategory && matchesQuery;
    });
  }, [items, selectedRegion, selectedCategory, queryText]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  }

  function clearFilters() {
    setSearchParams({});
  }

  const hasActiveFilters = Boolean(selectedRegion || selectedCategory || queryText.trim());

  return (
    <div className="destinations-page">
      <header className="page-header-box">
        <span className="page-eyebrow">Explore Ethiopia</span>
        <h1 className="page-heading">Destinations</h1>
        <p className="page-lead">
          Browse ancient rock-hewn churches, walled cities, highland national parks, and cultural hubs across Ethiopia’s regions.
        </p>
      </header>

      {/* Filter Bar */}
      <section className="filter-bar" aria-label="Destination filters">
        <div className="filter-group">
          <label htmlFor="dest-search" className="filter-label">
            Search Place
          </label>
          <input
            id="dest-search"
            type="text"
            value={queryText}
            onChange={(e) => updateFilter('q', e.target.value)}
            placeholder="e.g. Lalibela, Simien..."
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label htmlFor="dest-region" className="filter-label">
            Region
          </label>
          <select
            id="dest-region"
            value={selectedRegion}
            onChange={(e) => updateFilter('region', e.target.value)}
            className="filter-select"
          >
            <option value="">All Regions</option>
            <option value="Addis Ababa">Addis Ababa</option>
            <option value="Amhara">Amhara</option>
            <option value="Harari">Harari</option>
            <option value="Oromia">Oromia</option>
            <option value="Tigray">Tigray</option>
            <option value="Sidama">Sidama</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="dest-category" className="filter-label">
            Category
          </label>
          <select
            id="dest-category"
            value={selectedCategory}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="filter-select"
          >
            <option value="">All Categories</option>
            <option value="historical">Historical</option>
            <option value="natural">Natural</option>
            <option value="city">City</option>
            <option value="religious">Religious</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button type="button" onClick={clearFilters} className="clear-filters-btn">
            Clear Filters
          </button>
        )}
      </section>

      {usingPreview && (
        <div className="demo-notice">
          <span>
            Showing starter destination preview data while <code>/api/v1/destinations</code> is unavailable.
          </span>
          <button type="button" onClick={loadDestinations} className="retry-link-btn">
            <RefreshCw size={14} /> Retry API
          </button>
        </div>
      )}

      {/* Loading State */}
      {status === 'loading' && (
        <div className="dest-skeleton-grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="dest-skeleton-card" />
          ))}
        </div>
      )}

      {/* Error State */}
      {status === 'error' && (
        <div className="dest-state-box dest-state-box--error">
          <p className="item-title">Unable to load destinations.</p>
          <button
            type="button"
            onClick={loadDestinations}
            className="dest-action-btn dest-action-btn--danger"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {status !== 'loading' && status !== 'error' && filteredItems.length === 0 && (
        <div className="dest-state-box">
          <p className="item-title">No destinations match your filters.</p>
          <p className="item-meta">Try clearing a region or category filter to see more places.</p>
          {hasActiveFilters && (
            <button type="button" onClick={clearFilters} className="dest-action-btn">
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Success Grid */}
      {status === 'success' && filteredItems.length > 0 && (
        <>
          <div className="results-meta">
            <span>
              Showing <strong>{filteredItems.length}</strong> destination
              {filteredItems.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="dest-grid">
            {filteredItems.map((dest) => {
              const regionLabel =
                typeof dest.region === 'object' ? dest.region?.name : dest.region;

              return (
                <Link
                  key={dest.id}
                  to={`/destinations/${dest.slug}`}
                  className="dest-card"
                >
                  <div className="dest-card-thumb">
                    <img
                      src={dest.coverImage || dest.image}
                      alt={dest.name}
                      loading="lazy"
                    />
                  </div>
                  <div className="dest-card-content">
                    <div>
                      <div className="dest-card-top">
                        <span className="dest-region-tag">
                          <MapPin size={14} />
                          {regionLabel} · {dest.category}
                        </span>
                        <span className="dest-rating">
                          <Star size={14} fill="#fbbf24" color="#fbbf24" />
                          {dest.ratingAvg}
                        </span>
                      </div>
                      <h2 className="dest-name">{dest.name}</h2>
                      <p className="dest-summary">{dest.summary}</p>
                    </div>

                    <div className="dest-card-footer">
                      <span className="dest-season">
                        Best: {dest.bestSeason || 'Oct – Mar'}
                      </span>
                      <span className="dest-explore-cta">
                        View guide <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}