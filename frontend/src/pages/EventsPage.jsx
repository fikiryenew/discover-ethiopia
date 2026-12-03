import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, ArrowRight, RefreshCw } from 'lucide-react';
import { apiGet } from '../services/api';
import './EventsPage.css';

const CATEGORIES = [
  { key: '', label: 'All Festivals' },
  { key: 'religious', label: 'Religious' },
  { key: 'cultural', label: 'Cultural' },
  { key: 'harvest', label: 'Harvest & New Year' },
];

const MONTHS = [
  { value: '', label: 'All Months' },
  { value: '01', label: 'January (Timket)' },
  { value: '09', label: 'September (Meskel & Enkutatash)' },
  { value: '10', label: 'October (Irreecha)' },
  { value: '12', label: 'December (Gena prep)' },
];

const SAMPLE_EVENTS = [
  {
    id: 1,
    slug: 'timket-epiphany-gondar',
    title: 'Timket (Epiphany) Processions',
    category: 'religious',
    dateLabel: 'January 19 (11 Tir)',
    monthCode: '01',
    location: 'Gondar & Lalibela',
    destinationSlug: 'gondar',
    description:
      'Vibrant processions carrying tabot replicas to water sites, accompanied by liturgical chants, traditional umbrellas, and joyful celebrations.',
    coverImage:
      'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    slug: 'meskel-finding-of-the-true-cross',
    title: 'Meskel & Demera Bonfire',
    category: 'religious',
    dateLabel: 'September 27 (17 Meskerem)',
    monthCode: '09',
    location: 'Addis Ababa & Nationwide',
    destinationSlug: 'addis-ababa',
    description:
      'Evening lighting of the tall Demera pyre adorned with yellow Adey Abeba wildflowers, marking the end of the rainy season.',
    coverImage:
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    slug: 'irreecha-thanksgiving-festival',
    title: 'Irreecha Thanksgiving Festival',
    category: 'harvest',
    dateLabel: 'Early October',
    monthCode: '10',
    location: 'Bishoftu (Hora Harsadi) & Finfinnee',
    destinationSlug: 'bishoftu',
    description:
      'Oromo thanksgiving celebration honoring Waaqa and nature with fresh grass, singing, dancing, and traditional attire by sacred lakes and rivers.',
    coverImage:
      'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    slug: 'enkutatash-ethiopian-new-year',
    title: 'Enkutatash (Ethiopian New Year)',
    category: 'cultural',
    dateLabel: 'September 11 (1 Meskerem)',
    monthCode: '09',
    location: 'Across Ethiopia',
    destinationSlug: 'addis-ababa',
    description:
      'Welcoming the new year with golden highland blooms, family visits, traditional songs, and shared meals.',
    coverImage:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
  },
];

export default function EventsPage() {
  const [status, setStatus] = useState('loading');
  const [events, setEvents] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [usingPreview, setUsingPreview] = useState(false);

  const loadEvents = useCallback(async () => {
    setStatus('loading');
    setUsingPreview(false);

    try {
      const res = await apiGet('/events');
      const list = res?.data || [];
      setEvents(list);
      setStatus(list.length ? 'success' : 'empty');
    } catch {
      setEvents(SAMPLE_EVENTS);
      setUsingPreview(true);
      setStatus('success');
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const visibleEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesCat =
        !selectedCategory ||
        (ev.category && ev.category.toLowerCase() === selectedCategory.toLowerCase());
      const matchesMonth =
        !selectedMonth || ev.monthCode === selectedMonth;
      return matchesCat && matchesMonth;
    });
  }, [events, selectedCategory, selectedMonth]);

  return (
    <div className="events-page">
      <header className="events-header-box">
        <span className="events-eyebrow">Cultural Calendar</span>
        <h1 className="events-heading">Events & Festivals</h1>
        <p className="events-lead">
          Explore major Ethiopian religious celebrations, cultural gatherings, and seasonal festivals across the country.
        </p>
      </header>

      <section className="events-filter-bar" aria-label="Event filters">
        <div className="events-category-pills">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key || 'all'}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                className={`events-pill ${active ? 'events-pill--active' : ''}`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <select
          aria-label="Filter by month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="events-month-select"
        >
          {MONTHS.map((m) => (
            <option key={m.value || 'all'} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </section>

      {usingPreview && (
        <div className="demo-notice">
          <span>
            Showing starter festival listings while <code>/api/v1/events</code> is offline.
          </span>
          <button type="button" onClick={loadEvents} className="retry-link-btn">
            <RefreshCw size={14} /> Retry API
          </button>
        </div>
      )}

      {status === 'loading' && (
        <div className="events-skeleton-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="events-skeleton-card" />
          ))}
        </div>
      )}

      {status === 'error' && (
        <div className="events-state-box events-state-box--error">
          <p className="item-title">Unable to load festivals and events.</p>
          <button
            type="button"
            onClick={loadEvents}
            className="events-btn events-btn--danger"
          >
            Try Again
          </button>
        </div>
      )}

      {status !== 'loading' && status !== 'error' && visibleEvents.length === 0 && (
        <div className="events-state-box">
          <p className="item-title">No events match your selected filters.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              setSelectedMonth('');
            }}
            className="events-btn"
          >
            Reset Filters
          </button>
        </div>
      )}

      {status === 'success' && visibleEvents.length > 0 && (
        <div className="events-grid">
          {visibleEvents.map((ev) => (
            <article key={ev.id} className="event-card">
              <div className="event-card-img">
                <img
                  src={ev.coverImage}
                  alt={ev.title}
                  loading="lazy"
                />
              </div>

              <div className="event-card-body">
                <div>
                  <div className="event-card-top">
                    <span className="event-category-badge">{ev.category}</span>
                    <span className="event-date-pill">
                      <Calendar size={14} />
                      {ev.dateLabel}
                    </span>
                  </div>

                  <h2 className="event-title">{ev.title}</h2>
                  <p className="event-location">
                    <MapPin size={14} />
                    {ev.location}
                  </p>
                  <p className="event-description">{ev.description}</p>
                </div>

                <div className="event-card-footer">
                  <span>Annual Highlight</span>
                  {ev.destinationSlug && (
                    <Link
                      to={`/destinations/${ev.destinationSlug}`}
                      className="event-dest-link"
                    >
                      Explore destination <ArrowRight size={14} />
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}