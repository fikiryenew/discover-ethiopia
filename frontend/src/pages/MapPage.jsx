import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight, Compass } from 'lucide-react';
import './MapPage.css';

const MAP_SPOTS = [
  {
    id: 'spot-lalibela',
    kind: 'destination',
    name: 'Lalibela Rock-Hewn Churches',
    region: 'Amhara Region',
    coords: '12.0319° N, 39.0476° E',
    x: 56,
    y: 28,
    summary:
      'Medieval monolithic rock-cut churches and pilgrimage heritage in the Lasta highlands.',
    to: '/destinations/lalibela-rock-hewn-churches',
  },
  {
    id: 'spot-simien',
    kind: 'destination',
    name: 'Simien Mountains National Park',
    region: 'Amhara Region',
    coords: '13.1833° N, 38.0667° E',
    x: 41,
    y: 18,
    summary:
      'Highland cliffs, dramatic valleys, gelada monkeys, and multi-day trekking trails.',
    to: '/destinations/simien-mountains',
  },
  {
    id: 'spot-bahirdar',
    kind: 'hotel',
    name: 'Kuriftu Resort & Spa (Bahir Dar)',
    region: 'Lake Tana & Blue Nile',
    coords: '11.5936° N, 37.3908° E',
    x: 34,
    y: 36,
    summary:
      'Lakeside resort near Lake Tana monasteries and the Blue Nile river corridor.',
    to: '/hotels/kuriftu-resort-bahir-dar',
  },
  {
    id: 'spot-addis',
    kind: 'destination',
    name: 'Addis Ababa',
    region: 'Central Highlands',
    coords: '9.0300° N, 38.7400° E',
    x: 52,
    y: 57,
    summary:
      'High-altitude capital city with museums, Entoto hills, coffee culture, and live music.',
    to: '/destinations/addis-ababa',
  },
  {
    id: 'spot-bishoftu',
    kind: 'event',
    name: 'Irreecha Thanksgiving Grounds',
    region: 'Oromia · Bishoftu',
    coords: '8.7522° N, 38.9785° E',
    x: 56,
    y: 65,
    summary:
      'Celebrated beside sacred waters with music, traditional dress, and community thanksgiving.',
    to: '/events',
  },
  {
    id: 'spot-hawassa',
    kind: 'hotel',
    name: 'Haile Resort Hawassa',
    region: 'Rift Valley · Hawassa',
    coords: '7.0504° N, 38.4955° E',
    x: 49,
    y: 79,
    summary:
      'Lakeside stay along Lake Hawassa known for birdlife, gardens, and Rift Valley breezes.',
    to: '/hotels/haile-resort-hawassa',
  },
];

const FILTERS = [
  { key: 'all', label: 'All Pins' },
  { key: 'destination', label: 'Destinations' },
  { key: 'hotel', label: 'Hotels' },
  { key: 'event', label: 'Festivals' },
];

export default function MapPage() {
  const [selectedKind, setSelectedKind] = useState('all');
  const [selectedId, setSelectedId] = useState(MAP_SPOTS[0].id);

  const visibleSpots = useMemo(() => {
    if (selectedKind === 'all') return MAP_SPOTS;
    return MAP_SPOTS.filter((spot) => spot.kind === selectedKind);
  }, [selectedKind]);

  const activeSpot = useMemo(() => {
    return (
      visibleSpots.find((spot) => spot.id === selectedId) ||
      visibleSpots[0] ||
      MAP_SPOTS[0]
    );
  }, [visibleSpots, selectedId]);

  function handleFilterChange(nextKind) {
    setSelectedKind(nextKind);
    const nextList =
      nextKind === 'all'
        ? MAP_SPOTS
        : MAP_SPOTS.filter((spot) => spot.kind === nextKind);
    if (nextList.length > 0 && !nextList.some((s) => s.id === selectedId)) {
      setSelectedId(nextList[0].id);
    }
  }

  return (
    <div className="map-page">
      <header className="map-header-box">
        <span className="map-eyebrow">Spatial Overview</span>
        <h1 className="map-heading">Interactive Ethiopia Map</h1>
        <p className="map-lead">
          Click pins on the map or items in the directory to explore key destinations, stays, and cultural landmarks across Ethiopia.
        </p>
      </header>

      <section className="map-filter-bar" aria-label="Map layer filters">
        <div className="map-filter-pills">
          {FILTERS.map((f) => {
            const active = selectedKind === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => handleFilterChange(f.key)}
                className={`map-pill ${active ? 'map-pill--active' : ''}`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="map-legend">
          <span className="map-legend-item">
            <span className="map-dot map-dot--destination" /> Destination
          </span>
          <span className="map-legend-item">
            <span className="map-dot map-dot--hotel" /> Hotel
          </span>
          <span className="map-legend-item">
            <span className="map-dot map-dot--event" /> Festival
          </span>
        </div>
      </section>

      <div className="map-workspace">
        <div className="map-canvas-panel">
          <div className="map-canvas-top">
            <span className="map-canvas-title">
              <Compass size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: '-2px' }} />
              Ethiopia Highlights Map
            </span>
            <span className="map-canvas-hint">Select a pin to preview</span>
          </div>

          <div className="map-stage" role="region" aria-label="Interactive pin map">
            <div className="map-grid-lines" />
            <span className="map-region-water-badge">Highlands & Rift Valley</span>

            {visibleSpots.map((spot) => {
              const isSelected = activeSpot?.id === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelectedId(spot.id)}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className={`map-pin-btn map-pin-btn--${spot.kind} ${
                    isSelected ? 'map-pin-btn--selected' : ''
                  }`}
                >
                  <MapPin size={13} />
                  <span>{spot.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>

          {activeSpot && (
            <div className="map-selected-card">
              <div className="map-selected-top">
                <span className="map-selected-kind">{activeSpot.kind}</span>
                <span className="map-coords">{activeSpot.coords}</span>
              </div>

              <h2 className="map-selected-title">{activeSpot.name}</h2>
              <p className="map-selected-region">{activeSpot.region}</p>
              <p className="map-selected-desc">{activeSpot.summary}</p>

              <div className="map-selected-actions">
                <Link to={activeSpot.to} className="map-open-link">
                  Open {activeSpot.kind} <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          )}
        </div>

        <aside className="map-directory-panel" aria-label="Mapped locations directory">
          <h2 className="map-directory-title">
            Locations ({visibleSpots.length})
          </h2>

          <div className="map-directory-list">
            {visibleSpots.map((spot) => {
              const isSelected = activeSpot?.id === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelectedId(spot.id)}
                  className={`map-list-item ${isSelected ? 'map-list-item--active' : ''}`}
                >
                  <div className="map-list-item-top">
                    <span>{spot.kind}</span>
                    <span>{spot.coords}</span>
                  </div>
                  <div className="map-list-item-name">{spot.name}</div>
                  <div className="map-list-item-sub">{spot.region}</div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}