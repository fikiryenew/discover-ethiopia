import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Star, ArrowRight, RefreshCw } from 'lucide-react';
import { apiGet } from '../services/api';
import './HotelsPage.css';

const SAMPLE_HOTELS = [
  {
    id: 1,
    slug: 'mountain-view-lalibela',
    name: 'Mountain View Hotel',
    destination: 'Lalibela',
    starClass: 4,
    priceFromUsd: 95,
    ratingAvg: 4.6,
    facilities: ['Free Wi-Fi', 'Mountain Terrace', 'Airport Shuttle'],
    coverImage:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    slug: 'kuriftu-resort-bahir-dar',
    name: 'Kuriftu Resort & Spa',
    destination: 'Bahir Dar',
    starClass: 5,
    priceFromUsd: 160,
    ratingAvg: 4.8,
    facilities: ['Lakefront', 'Spa & Pool', 'Restaurant'],
    coverImage:
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    slug: 'haile-resort-hawassa',
    name: 'Haile Resort Hawassa',
    destination: 'Hawassa',
    starClass: 4,
    priceFromUsd: 110,
    ratingAvg: 4.5,
    facilities: ['Lake View', 'Swimming Pool', 'Free Breakfast'],
    coverImage:
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    slug: 'sheraton-addis',
    name: 'Sheraton Addis',
    destination: 'Addis Ababa',
    starClass: 5,
    priceFromUsd: 240,
    ratingAvg: 4.9,
    facilities: ['Luxury Spa', 'Fine Dining', 'City Center'],
    coverImage:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 5,
    slug: 'gondar-hills-resort',
    name: 'Gondar Hills Resort',
    destination: 'Gondar',
    starClass: 4,
    priceFromUsd: 88,
    ratingAvg: 4.4,
    facilities: ['Panoramic View', 'Wi-Fi', 'Restaurant'],
    coverImage:
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 6,
    slug: 'bale-mountain-lodge',
    name: 'Bale Mountain Lodge',
    destination: 'Bale Mountains',
    starClass: 4,
    priceFromUsd: 185,
    ratingAvg: 4.8,
    facilities: ['Eco-Lodge', 'Guided Treks', 'Full Board'],
    coverImage:
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80',
  },
];

export default function HotelsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState('loading');
  const [hotels, setHotels] = useState([]);
  const [usingPreview, setUsingPreview] = useState(false);

  const selectedDestination = searchParams.get('destination') || '';
  const selectedStars = searchParams.get('starClass') || '';
  const sortBy = searchParams.get('sort') || 'rating_desc';
  const queryText = searchParams.get('q') || '';

  const loadHotels = useCallback(async () => {
    setStatus('loading');
    setUsingPreview(false);

    try {
      const params = new URLSearchParams();
      if (selectedDestination) params.set('destination', selectedDestination);
      if (selectedStars) params.set('starClass', selectedStars);
      if (sortBy) params.set('sort', sortBy);
      if (queryText.trim()) params.set('q', queryText.trim());

      const qs = params.toString();
      const res = await apiGet(`/hotels${qs ? `?${qs}` : ''}`);
      const list = res?.data || [];

      setHotels(list);
      setStatus(list.length ? 'success' : 'empty');
    } catch {
      setHotels(SAMPLE_HOTELS);
      setUsingPreview(true);
      setStatus('success');
    }
  }, [selectedDestination, selectedStars, sortBy, queryText]);

  useEffect(() => {
    loadHotels();
  }, [loadHotels]);

  const visibleHotels = useMemo(() => {
    const filtered = hotels.filter((hotel) => {
      const destName =
        typeof hotel.destination === 'object' ? hotel.destination?.name : hotel.destination;
      const matchesDest =
        !selectedDestination ||
        (destName && destName.toLowerCase() === selectedDestination.toLowerCase());
      const matchesStars =
        !selectedStars || Number(hotel.starClass) === Number(selectedStars);
      const matchesQuery =
        !queryText.trim() ||
        hotel.name.toLowerCase().includes(queryText.trim().toLowerCase()) ||
        (destName && destName.toLowerCase().includes(queryText.trim().toLowerCase()));

      return matchesDest && matchesStars && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price_asc') return (a.priceFromUsd || 0) - (b.priceFromUsd || 0);
      if (sortBy === 'price_desc') return (b.priceFromUsd || 0) - (a.priceFromUsd || 0);
      return (b.ratingAvg || 0) - (a.ratingAvg || 0);
    });
  }, [hotels, selectedDestination, selectedStars, queryText, sortBy]);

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

  const hasActiveFilters = Boolean(selectedDestination || selectedStars || queryText.trim());

  return (
    <div className="hotels-page">
      <header className="hotels-header-box">
        <span className="hotels-eyebrow">Where to Stay</span>
        <h1 className="hotels-heading">Hotels, Lodges & Resorts</h1>
        <p className="hotels-lead">
          Compare top-rated hotels, lakeside resorts, and eco-lodges across Ethiopia by destination, star class, and guest rating.
        </p>
      </header>

      {/* Filter Bar */}
      <section className="hotels-filter-bar" aria-label="Hotel filters">
        <div className="hotels-filter-group">
          <label htmlFor="hotel-search" className="hotels-filter-label">
            Search Hotel
          </label>
          <input
            id="hotel-search"
            type="text"
            value={queryText}
            onChange={(e) => updateFilter('q', e.target.value)}
            placeholder="e.g. Kuriftu, Lalibela..."
            className="hotels-filter-input"
          />
        </div>

        <div className="hotels-filter-group">
          <label htmlFor="hotel-dest" className="hotels-filter-label">
            Destination
          </label>
          <select
            id="hotel-dest"
            value={selectedDestination}
            onChange={(e) => updateFilter('destination', e.target.value)}
            className="hotels-filter-select"
          >
            <option value="">All Destinations</option>
            <option value="Addis Ababa">Addis Ababa</option>
            <option value="Bahir Dar">Bahir Dar</option>
            <option value="Bale Mountains">Bale Mountains</option>
            <option value="Gondar">Gondar</option>
            <option value="Hawassa">Hawassa</option>
            <option value="Lalibela">Lalibela</option>
          </select>
        </div>

        <div className="hotels-filter-group">
          <label htmlFor="hotel-stars" className="hotels-filter-label">
            Star Class
          </label>
          <select
            id="hotel-stars"
            value={selectedStars}
            onChange={(e) => updateFilter('starClass', e.target.value)}
            className="hotels-filter-select"
          >
            <option value="">Any Star Rating</option>
            <option value="5">5-Star</option>
            <option value="4">4-Star</option>
            <option value="3">3-Star</option>
          </select>
        </div>

        <div className="hotels-filter-group">
          <label htmlFor="hotel-sort" className="hotels-filter-label">
            Sort By
          </label>
          <select
            id="hotel-sort"
            value={sortBy}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="hotels-filter-select"
          >
            <option value="rating_desc">Highest Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button type="button" onClick={clearFilters} className="hotels-clear-btn">
            Clear Filters
          </button>
        )}
      </section>

      {usingPreview && (
        <div className="demo-notice">
          <span>
            Showing starter hotel listings while <code>/api/v1/hotels</code> is offline.
          </span>
          <button type="button" onClick={loadHotels} className="retry-link-btn">
            <RefreshCw size={14} /> Retry API
          </button>
        </div>
      )}

      {/* Loading State */}
      {status === 'loading' && (
        <div className="hotels-skeleton-grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="hotels-skeleton-card" />
          ))}
        </div>
      )}

      {/* Error State */}
      {status === 'error' && (
        <div className="hotels-state-box hotels-state-box--error">
          <p className="item-title">Unable to load hotels.</p>
          <button
            type="button"
            onClick={loadHotels}
            className="hotels-action-btn hotels-action-btn--danger"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {status !== 'loading' && status !== 'error' && visibleHotels.length === 0 && (
        <div className="hotels-state-box">
          <p className="item-title">No hotels match your filters.</p>
          <p className="item-meta">Try selecting a different destination or star class.</p>
          {hasActiveFilters && (
            <button type="button" onClick={clearFilters} className="hotels-action-btn">
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Success Grid */}
      {status === 'success' && visibleHotels.length > 0 && (
        <>
          <div className="hotels-results-meta">
            Showing <strong>{visibleHotels.length}</strong> stay
            {visibleHotels.length === 1 ? '' : 's'}
          </div>

          <div className="hotels-grid">
            {visibleHotels.map((hotel) => {
              const destLabel =
                typeof hotel.destination === 'object'
                  ? hotel.destination?.name
                  : hotel.destination;

              return (
                <Link
                  key={hotel.id}
                  to={`/hotels/${hotel.slug}`}
                  className="hotel-card"
                >
                  <div className="hotel-card-thumb">
                    <img
                      src={hotel.coverImage || hotel.image}
                      alt={hotel.name}
                      loading="lazy"
                    />
                  </div>

                  <div className="hotel-card-body">
                    <div>
                      <div className="hotel-card-top">
                        <span className="hotel-dest-tag">
                          <MapPin size={14} />
                          {destLabel}
                        </span>
                        <span className="hotel-rating-badge">
                          <Star size={14} fill="#fbbf24" color="#fbbf24" />
                          {hotel.ratingAvg}
                        </span>
                      </div>

                      <h2 className="hotel-name">{hotel.name}</h2>
                      <p className="hotel-stars-label">{hotel.starClass}-Star Property</p>

                      {Array.isArray(hotel.facilities) && hotel.facilities.length > 0 && (
                        <div className="hotel-facilities">
                          {hotel.facilities.slice(0, 3).map((facility) => (
                            <span key={facility} className="facility-pill">
                              {facility}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="hotel-card-footer">
                      <span className="hotel-price-tag">
                        From ${hotel.priceFromUsd}{' '}
                        <span className="hotel-price-unit">/ night</span>
                      </span>
                      <span className="hotel-view-cta">
                        Details <ArrowRight size={14} />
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
