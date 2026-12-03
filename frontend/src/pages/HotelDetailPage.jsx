import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Star, ExternalLink, RefreshCw, Compass } from 'lucide-react';
import { apiGet } from '../services/api';
import './HotelDetailPage.css';

const SAMPLE_HOTELS = {
  'kuriftu-resort-bahir-dar': {
    slug: 'kuriftu-resort-bahir-dar',
    name: 'Kuriftu Resort & Spa',
    location: 'Bahir Dar · Lake Tana',
    rating: '4.8',
    priceRange: '$$$',
    coverImage:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
    description:
      'Set along the shores of Lake Tana in Bahir Dar, offering relaxing lake views, spa treatments, pool access, and convenient boat trips toward island monasteries.',
    facilities: ['Lakefront View', 'Spa & Wellness', 'Swimming Pool', 'Restaurant', 'Free Wi-Fi'],
    bookingUrl: 'https://www.kurifturesorts.com/',
    stayNote:
      'Ideal base for exploring Lake Tana monasteries, the Blue Nile corridor, and sunset walks by the water.',
  },
  'haile-resort-hawassa': {
    slug: 'haile-resort-hawassa',
    name: 'Haile Resort Hawassa',
    location: 'Hawassa · Rift Valley',
    rating: '4.6',
    priceRange: '$$$',
    coverImage:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',
    description:
      'A spacious lakeside resort in Hawassa featuring landscaped gardens, an outdoor pool, dining options, and easy access to Lake Hawassa.',
    facilities: ['Lakeside Access', 'Outdoor Pool', 'Garden Grounds', 'On-Site Dining', 'Parking'],
    bookingUrl: 'https://www.haileresorts.com/',
    stayNote:
      'Convenient for morning visits to the lakeside fish market, birdwatching, and relaxed Rift Valley weekends.',
  },
  'maribela-hotel-lalibela': {
    slug: 'maribela-hotel-lalibela',
    name: 'Maribela Hotel Lalibela',
    location: 'Lalibela · Amhara Highlands',
    rating: '4.5',
    priceRange: '$$',
    coverImage:
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80',
    description:
      'Perched on the hillside overlooking the Lasta mountain valleys near Lalibela, offering panoramic viewpoints and a welcoming stay for heritage travelers.',
    facilities: ['Valley Viewpoint', 'Restaurant & Bar', 'Airport Transfers', 'Guided Tours'],
    bookingUrl: 'https://www.google.com/search?q=Maribela+Hotel+Lalibela',
    stayNote:
      'Bring a warm sweater for crisp highland evenings and mornings before heading down to the rock-hewn churches.',
  },
  'sheraton-addis': {
    slug: 'sheraton-addis',
    name: 'Sheraton Addis, a Luxury Collection Hotel',
    location: 'Addis Ababa · Central Highlands',
    rating: '4.7',
    priceRange: '$$$$',
    coverImage:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
    description:
      'Landmark hotel in Addis Ababa set on terraced gardens, offering multiple dining venues, spa and fitness facilities, and easy city access.',
    facilities: ['Spa & Wellness', 'Fitness Center', 'Multiple Restaurants', 'Concierge', 'Free Wi-Fi'],
    bookingUrl: 'https://www.marriott.com/',
    stayNote:
      'Well-suited for central city stays, business travel, and exploring museums and cafes in Addis Ababa.',
  },
};

function buildFallbackHotelFromSlug(slug) {
  const formattedName = (slug || 'Selected Hotel')
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

  return {
    slug,
    name: formattedName,
    location: 'Ethiopia',
    rating: '4.5',
    priceRange: '$$$',
    coverImage:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
    description: `Explore amenities, location context, and stay details for ${formattedName} in Ethiopia.`,
    facilities: ['Restaurant', 'Free Wi-Fi', '24-Hour Front Desk', 'Airport Pickup'],
    bookingUrl: `https://www.google.com/search?q=${encodeURIComponent(formattedName + ' Ethiopia')}`,
    stayNote:
      'Confirm room availability, check-in hours, and local transport directly with the property.',
  };
}

export default function HotelDetailPage() {
  const { slug } = useParams();
  const [status, setStatus] = useState('loading');
  const [hotel, setHotel] = useState(null);
  const [usingPreview, setUsingPreview] = useState(false);

  const loadHotel = useCallback(async () => {
    setStatus('loading');
    setUsingPreview(false);

    try {
      const res = await apiGet(`/hotels/${slug}`);
      const item = res?.data;
      if (item && (item.name || item.title)) {
        const fallback = SAMPLE_HOTELS[slug] || buildFallbackHotelFromSlug(slug);
        setHotel({
          ...item,
          name: item.name || item.title,
          facilities: Array.isArray(item.facilities)
            ? item.facilities
            : fallback.facilities,
          bookingUrl: item.bookingUrl || item.website || fallback.bookingUrl,
          stayNote: item.stayNote || fallback.stayNote,
        });
        setStatus('success');
      } else {
        setHotel(SAMPLE_HOTELS[slug] || buildFallbackHotelFromSlug(slug));
        setUsingPreview(true);
        setStatus('success');
      }
    } catch {
      setHotel(SAMPLE_HOTELS[slug] || buildFallbackHotelFromSlug(slug));
      setUsingPreview(true);
      setStatus('success');
    }
  }, [slug]);

  useEffect(() => {
    loadHotel();
  }, [loadHotel]);

  return (
    <div className="hotel-detail-page">
      <Link to="/hotels" className="hotel-back-link">
        <ArrowLeft size={16} /> Back to Hotels
      </Link>

      {usingPreview && (
        <div className="demo-notice">
          <span>
            Showing starter stay details for <code>{slug}</code> while <code>/api/v1/hotels/{slug}</code> is offline.
          </span>
          <button type="button" onClick={loadHotel} className="retry-link-btn">
            <RefreshCw size={14} /> Retry API
          </button>
        </div>
      )}

      {status === 'loading' && (
        <div className="hotel-detail-state">
          <p className="item-title">Loading hotel details...</p>
        </div>
      )}

      {status === 'not-found' && (
        <div className="hotel-detail-state">
          <h1 className="item-title">Hotel Not Found</h1>
          <p className="item-meta">
            We couldn&apos;t find a stay matching &ldquo;{slug}&rdquo;.
          </p>
          <div className="hotel-actions-row" style={{ justifyContent: 'center' }}>
            <Link to="/hotels" className="hotel-book-btn">
              Browse All Hotels
            </Link>
          </div>
        </div>
      )}

      {status === 'success' && hotel && (
        <>
          <article className="hotel-hero-card">
            {hotel.coverImage && (
              <img
                src={hotel.coverImage}
                alt={hotel.name}
                className="hotel-hero-img"
              />
            )}

            <div className="hotel-hero-body">
              <div className="hotel-meta-row">
                {hotel.location && (
                  <span className="hotel-location-badge">
                    <MapPin size={12} />
                    {hotel.location}
                  </span>
                )}
                {hotel.rating && (
                  <span className="hotel-rating-badge">
                    <Star size={12} />
                    {hotel.rating} Rating
                  </span>
                )}
                {hotel.priceRange && (
                  <span className="hotel-rating-badge">{hotel.priceRange}</span>
                )}
              </div>

              <h1 className="hotel-detail-title">{hotel.name}</h1>
              <p className="hotel-detail-desc">{hotel.description}</p>

              <div className="hotel-actions-row">
                {hotel.bookingUrl && (
                  <a
                    href={hotel.bookingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hotel-book-btn"
                  >
                    Booking &amp; Property Site <ExternalLink size={15} />
                  </a>
                )}
                <Link to="/map" className="hotel-map-btn">
                  <Compass size={15} /> View on Map
                </Link>
              </div>
            </div>
          </article>

          <div className="hotel-info-grid">
            <section className="hotel-info-card">
              <h2 className="hotel-info-heading">Facilities &amp; Amenities</h2>
              <ul className="hotel-facilities-list">
                {(hotel.facilities || []).map((fac, idx) => (
                  <li key={idx} className="hotel-facility-chip">
                    {fac}
                  </li>
                ))}
              </ul>
            </section>

            <section className="hotel-info-card">
              <h2 className="hotel-info-heading">Good to Know</h2>
              <p className="hotel-note-text">{hotel.stayNote}</p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}