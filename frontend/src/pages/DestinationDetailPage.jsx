import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, RefreshCw, Compass } from 'lucide-react';
import { apiGet } from '../services/api';
import './DestinationDetailPage.css';

const SAMPLE_DESTINATIONS = {
  'lalibela-rock-hewn-churches': {
    slug: 'lalibela-rock-hewn-churches',
    title: 'Lalibela Rock-Hewn Churches',
    region: 'Amhara Region',
    category: 'heritage',
    bestSeason: 'October to March (dry highlands & Timket)',
    coverImage:
      'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1000&q=80',
    description:
      'Eleven medieval monolithic churches carved directly downward into solid red volcanic tuff in the Lasta highlands, connected by sunken trenches and narrow stone passages.',
    highlights: [
      'Bete Giyorgis (Church of Saint George) carved in a cross-shaped pit',
      'Bete Medhane Alem and interconnected northern and eastern church clusters',
      'Sunrise and early morning visits for quieter courtyards and soft light',
    ],
    visitorTip:
      'Carry comfortable walking shoes with good grip, a light layer for cool highland mornings, and plan to visit across two mornings rather than rushing all churches at once.',
  },
  'simien-mountains': {
    slug: 'simien-mountains',
    title: 'Simien Mountains National Park',
    region: 'Amhara Region',
    category: 'nature',
    bestSeason: 'October to April',
    coverImage:
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1000&q=80',
    description:
      'Towering highland escarpments, deep gorges, and sweeping alpine meadows home to endemic wildlife including gelada baboons and walia ibex.',
    highlights: [
      'Dramatic cliff-edge views along the northern escarpment',
      'Close encounters with gelada monkey troops in open highland grasslands',
      'Flexible day hikes or multi-day lodge-to-lodge trekking routes',
    ],
    visitorTip:
      'Acclimatize gradually to the elevation, pack sun protection and windproof layers, and check trail conditions with local park guides.',
  },
  'hawassa-lake': {
    slug: 'hawassa-lake',
    title: 'Hawassa & Lake Hawassa',
    region: 'Rift Valley',
    category: 'lakes',
    bestSeason: 'November to February',
    coverImage:
      'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1000&q=80',
    description:
      'A lush Rift Valley lakeside city framed by volcanic hills, fig and acacia trees, vibrant morning fish landings, and relaxed waterfront promenades.',
    highlights: [
      'Early morning visits to Amora Gedel lakeside fish market and birdwatching',
      'Sunset walks along the palm- and acacia-lined shoreline',
      'Easy access to nearby Rift Valley lakes and fresh local fruit stalls',
    ],
    visitorTip:
      'Head to the lakeshore early in the morning for cooler air and active birdlife, and bring light breathable clothing for daytime warmth.',
  },
  'addis-ababa': {
    slug: 'addis-ababa',
    title: 'Addis Ababa',
    region: 'Central Highlands',
    category: 'heritage',
    bestSeason: 'Year-round',
    coverImage:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
    description:
      'Ethiopia’s high-altitude capital and diplomatic hub, blending national museums, Entoto forest viewpoints, historic cafes, and live music.',
    highlights: [
      'National Museum of Ethiopia and ethnographic collections',
      'Panoramic highland views from Mount Entoto',
      'Traditional coffee houses, jazz/azmari spots, and neighborhood markets',
    ],
    visitorTip:
      'Because Addis Ababa sits above 2,300 meters, pace your first day, stay hydrated, and allow extra travel time during peak traffic hours.',
  },
};

export default function DestinationDetailPage() {
  const { slug } = useParams();
  const [status, setStatus] = useState('loading');
  const [destination, setDestination] = useState(null);
  const [usingPreview, setUsingPreview] = useState(false);

  const loadDestination = useCallback(async () => {
    setStatus('loading');
    setUsingPreview(false);

    try {
      const res = await apiGet(`/destinations/${slug}`);
      const item = res?.data;
      if (item && (item.title || item.name)) {
        setDestination({
          ...item,
          title: item.title || item.name,
          highlights: Array.isArray(item.highlights)
            ? item.highlights
            : SAMPLE_DESTINATIONS[slug]?.highlights || [
                'Key cultural and natural landmark in the region',
                'Great stop for photography and local guides',
              ],
          visitorTip:
            item.visitorTip ||
            SAMPLE_DESTINATIONS[slug]?.visitorTip ||
            'Plan ahead for local transport and carry cash for small entrance or guide fees.',
        });
        setStatus('success');
      } else if (SAMPLE_DESTINATIONS[slug]) {
        setDestination(SAMPLE_DESTINATIONS[slug]);
        setUsingPreview(true);
        setStatus('success');
      } else {
        setStatus('not-found');
      }
    } catch {
      if (SAMPLE_DESTINATIONS[slug]) {
        setDestination(SAMPLE_DESTINATIONS[slug]);
        setUsingPreview(true);
        setStatus('success');
      } else {
        setStatus('not-found');
      }
    }
  }, [slug]);

  useEffect(() => {
    loadDestination();
  }, [loadDestination]);

  return (
    <div className="dest-detail-page">
      <Link to="/destinations" className="dest-back-link">
        <ArrowLeft size={16} /> Back to Destinations
      </Link>

      {usingPreview && (
        <div className="demo-notice">
          <span>
            Showing starter preview details for <code>{slug}</code> while the backend endpoint is offline.
          </span>
          <button type="button" onClick={loadDestination} className="retry-link-btn">
            <RefreshCw size={14} /> Retry API
          </button>
        </div>
      )}

      {status === 'loading' && (
        <div className="dest-detail-state">
          <p className="item-title">Loading destination details...</p>
        </div>
      )}

      {status === 'not-found' && (
        <div className="dest-detail-state">
          <h1 className="item-title">Destination Not Found</h1>
          <p className="item-meta">
            We couldn&apos;t find a destination matching &ldquo;{slug}&rdquo;.
          </p>
          <div className="dest-actions-row" style={{ justifyContent: 'center' }}>
            <Link to="/destinations" className="dest-primary-btn">
              Browse All Destinations
            </Link>
          </div>
        </div>
      )}

      {status === 'success' && destination && (
        <>
          <article className="dest-hero-card">
            {destination.coverImage && (
              <img
                src={destination.coverImage}
                alt={destination.title}
                className="dest-hero-image"
              />
            )}

            <div className="dest-hero-body">
              <div className="dest-meta-row">
                {destination.region && (
                  <span className="dest-region-badge">
                    <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                    {destination.region}
                  </span>
                )}
                {destination.category && (
                  <span className="dest-category-badge">{destination.category}</span>
                )}
              </div>

              <h1 className="dest-detail-title">{destination.title}</h1>
              <p className="dest-detail-summary">{destination.description}</p>

              <div className="dest-actions-row">
                <Link to="/hotels" className="dest-primary-btn">
                  Find Nearby Stays
                </Link>
                <Link to="/map" className="dest-secondary-btn">
                  <Compass size={15} /> View on Map
                </Link>
              </div>
            </div>
          </article>

          <div className="dest-info-grid">
            <section className="dest-info-card">
              <h2 className="dest-info-heading">Highlights</h2>
              <ul className="dest-highlights-list">
                {(destination.highlights || []).map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </section>

            <section className="dest-info-card">
              <h2 className="dest-info-heading">Visitor Tips & Best Time</h2>
              {destination.bestSeason && (
                <p className="dest-tip-text">
                  <strong>Best Season:</strong> {destination.bestSeason}
                </p>
              )}
              <p className="dest-tip-text">{destination.visitorTip}</p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}