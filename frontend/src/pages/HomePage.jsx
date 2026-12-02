import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Star, Calendar, ArrowRight, RefreshCw } from 'lucide-react';
import { apiGet } from '../services/api';
import './HomePage.css';

const FALLBACK_HOME_DATA = {
  destinations: [
    {
      id: 1,
      slug: 'lalibela',
      name: 'Lalibela',
      region: 'Amhara',
      category: 'Historical',
      summary: '12th-century rock-hewn monolithic churches carved deep into volcanic stone.',
      ratingAvg: 4.9,
      image: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 2,
      slug: 'simien-mountains',
      name: 'Simien Mountains',
      region: 'Amhara',
      category: 'Natural',
      summary: 'Dramatic jagged peaks, deep valleys, and rare wildlife including Gelada baboons.',
      ratingAvg: 4.8,
      image: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 3,
      slug: 'harar-jugol',
      name: 'Harar Jugol',
      region: 'Harari',
      category: 'Cultural',
      summary: 'Historic fortified walled city with 82 mosques, vibrant markets, and centuries-old alleys.',
      ratingAvg: 4.7,
      image: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80',
    },
  ],
  culture: [
    {
      id: 1,
      slug: 'ethiopian-coffee-ceremony',
      category: 'Coffee Ceremony',
      title: 'The Buna Ceremony: Hospitality in Three Rounds',
      excerpt: 'From roasting green beans over charcoal to Abol, Tona, and Baraka—discover Ethiopia’s daily ritual.',
    },
    {
      id: 2,
      slug: 'injera-and-cuisine',
      category: 'Food',
      title: 'Injera & Communal Dining Traditions',
      excerpt: 'Learn about teff, sourdough injera, spicy berbere stews, and the tradition of gursha.',
    },
    {
      id: 3,
      slug: 'geez-script-and-calendar',
      category: 'History',
      title: 'Thirteen Months of Sunshine & Ancient Script',
      excerpt: 'Explore Ethiopia’s unique 13-month calendar and the ancient Ge’ez writing system.',
    },
  ],
  events: [
    {
      id: 1,
      title: 'Timkat (Ethiopian Epiphany)',
      date: 'January 19',
      location: 'Gondar & Lalibela',
    },
    {
      id: 2,
      title: 'Enkutatash (Ethiopian New Year)',
      date: 'September 11',
      location: 'Nationwide',
    },
    {
      id: 3,
      title: 'Irreechaa Thanksgiving Festival',
      date: 'Late September / Early October',
      location: 'Bishoftu & Addis Ababa',
    },
  ],
  hotels: [
    {
      id: 1,
      slug: 'mountain-view-lalibela',
      name: 'Mountain View Hotel',
      destination: 'Lalibela',
      starClass: 4,
      priceFromUsd: 95,
      ratingAvg: 4.6,
    },
    {
      id: 2,
      slug: 'kuriftu-resort-bahir-dar',
      name: 'Kuriftu Resort & Spa',
      destination: 'Bahir Dar',
      starClass: 5,
      priceFromUsd: 160,
      ratingAvg: 4.8,
    },
    {
      id: 3,
      slug: 'haile-resort-hawassa',
      name: 'Haile Resort Hawassa',
      destination: 'Hawassa',
      starClass: 4,
      priceFromUsd: 110,
      ratingAvg: 4.5,
    },
  ],
};

export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [status, setStatus] = useState('loading');
  const [data, setData] = useState(null);
  const [usingDemoData, setUsingDemoData] = useState(false);

  const loadHomeData = useCallback(async () => {
    setStatus('loading');
    setUsingDemoData(false);

    try {
      const [destRes, artRes, eventRes, hotelRes] = await Promise.all([
        apiGet('/destinations?featured=true&limit=3'),
        apiGet('/articles?limit=3'),
        apiGet('/events?limit=3'),
        apiGet('/hotels?sort=rating_desc&limit=3'),
      ]);

      const combined = {
        destinations: destRes?.data || [],
        culture: artRes?.data || [],
        events: eventRes?.data || [],
        hotels: hotelRes?.data || [],
      };

      const isCompletelyEmpty =
        !combined.destinations.length &&
        !combined.culture.length &&
        !combined.events.length &&
        !combined.hotels.length;

      setData(combined);
      setStatus(isCompletelyEmpty ? 'empty' : 'success');
    } catch {
      setData(FALLBACK_HOME_DATA);
      setUsingDemoData(true);
      setStatus('success');
    }
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  }

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-badge">Land of Origins</span>
          <h1 className="hero-title">
            Discover Ethiopia’s Living History & Wild Landscapes
          </h1>
          <p className="hero-subtitle">
            Explore ancient rock-hewn churches, vibrant coffee traditions, local guides, and places to stay across Ethiopia.
          </p>

          <form onSubmit={handleSearchSubmit} className="hero-search-form">
            <div className="hero-search-input-wrap">
              <Search className="hero-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Lalibela, coffee ceremony, Gondar hotels..."
                aria-label="Search Ethiopia"
                className="hero-search-input"
              />
            </div>
            <button type="submit" className="hero-search-btn">
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Preview Notice */}
      {usingDemoData && (
        <div className="demo-notice">
          <span>Showing starter preview content while the backend API is offline.</span>
          <button type="button" onClick={loadHomeData} className="retry-link-btn">
            <RefreshCw size={14} />
            Retry Live API
          </button>
        </div>
      )}

      {/* Loading State */}
      {status === 'loading' && (
        <div className="skeleton-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton-card" />
          ))}
        </div>
      )}

      {/* Empty State */}
      {status === 'empty' && (
        <div className="state-box">
          <p className="item-title">No published content yet.</p>
          <p className="item-meta">
            Add destinations, articles, and hotels from the admin dashboard to feature them here.
          </p>
        </div>
      )}

      {/* Error State */}
      {status === 'error' && (
        <div className="state-box state-box--error">
          <p className="item-title">Could not load home page highlights.</p>
          <button type="button" onClick={loadHomeData} className="error-retry-btn">
            Try Again
          </button>
        </div>
      )}

      {/* Success Content */}
      {status === 'success' && data && (
        <>
          {/* Featured Destinations */}
          <section>
            <div className="section-header">
              <div>
                <h2 className="section-title">Featured Destinations</h2>
                <p className="section-subtitle">
                  Iconic historical cities and natural wonders to start your journey.
                </p>
              </div>
              <Link to="/destinations" className="section-link">
                All destinations <ArrowRight size={16} />
              </Link>
            </div>

            <div className="cards-grid">
              {data.destinations.map((dest) => (
                <Link
                  key={dest.id}
                  to={`/destinations/${dest.slug}`}
                  className="destination-card"
                >
                  <div className="destination-card-media">
                    <img
                      src={dest.image || dest.coverImage}
                      alt={dest.name}
                      loading="lazy"
                      className="destination-card-img"
                    />
                  </div>
                  <div className="destination-card-body">
                    <div className="destination-card-meta">
                      <span className="destination-location">
                        <MapPin size={14} />
                        {dest.region} · {dest.category}
                      </span>
                      <span className="rating-badge">
                        <Star size={14} fill="#fbbf24" color="#fbbf24" />
                        {dest.ratingAvg}
                      </span>
                    </div>
                    <h3 className="card-title">{dest.name}</h3>
                    <p className="card-excerpt">{dest.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Culture Highlights */}
          <section>
            <div className="section-header">
              <div>
                <h2 className="section-title">Culture & Heritage</h2>
                <p className="section-subtitle">
                  Stories behind Ethiopia’s music, cuisine, languages, and traditions.
                </p>
              </div>
              <Link to="/culture" className="section-link">
                Explore culture <ArrowRight size={16} />
              </Link>
            </div>

            <div className="cards-grid">
              {data.culture.map((article) => (
                <Link
                  key={article.id}
                  to={`/articles/${article.slug}`}
                  className="culture-card"
                >
                  <div>
                    <span className="category-tag">{article.category}</span>
                    <h3 className="card-title">{article.title}</h3>
                    <p className="card-excerpt">{article.excerpt}</p>
                  </div>
                  <span className="read-more-label">
                    Read story <ArrowRight size={14} />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Upcoming Events & Top Hotels */}
          <div className="two-col-grid">
            <section className="panel-card">
              <div className="panel-header">
                <h2 className="panel-title">Upcoming Festivals & Events</h2>
                <Link to="/events" className="section-link">
                  View all
                </Link>
              </div>

              <ul className="panel-list">
                {data.events.map((event) => (
                  <li key={event.id} className="panel-list-item">
                    <div className="event-row">
                      <span className="event-icon-box">
                        <Calendar size={16} />
                      </span>
                      <div>
                        <p className="item-title">{event.title}</p>
                        <p className="item-meta">
                          {event.date} · {event.location}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel-card">
              <div className="panel-header">
                <h2 className="panel-title">Top-Rated Stays</h2>
                <Link to="/hotels" className="section-link">
                  Browse hotels
                </Link>
              </div>

              <ul className="panel-list">
                {data.hotels.map((hotel) => (
                  <li key={hotel.id} className="panel-list-item">
                    <Link to={`/hotels/${hotel.slug}`} className="hotel-row">
                      <div>
                        <p className="item-title">{hotel.name}</p>
                        <p className="item-meta">
                          {hotel.destination} · {hotel.starClass}-Star
                        </p>
                      </div>
                      <div className="hotel-price-col">
                        <p className="hotel-price">From ${hotel.priceFromUsd}</p>
                        <p className="rating-badge">
                          <Star size={12} fill="#fbbf24" color="#fbbf24" />
                          {hotel.ratingAvg}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}