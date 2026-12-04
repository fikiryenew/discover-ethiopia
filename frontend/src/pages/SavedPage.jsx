import { Link } from 'react-router-dom';
import { useSaved } from '../context/SavedContext';
import './SavedPage.css';

const getDetailPath = (item) => {
  if (item.type === 'destination') return `/destinations/${item.slug}`;
  if (item.type === 'hotel') return `/hotels/${item.slug}`;
  if (item.type === 'article') return `/articles/${item.slug}`;
  return '/events';
};

export const SavedPage = () => {
  const { savedItems, removeSaved, clearSaved } = useSaved();

  return (
    <section className="saved-page">
      <div className="saved-header">
        <div>
          <h1 className="saved-title">My Saved Trip</h1>
          <p className="saved-subtitle">
            {savedItems.length} {savedItems.length === 1 ? 'place' : 'places'} bookmarked for your Ethiopia itinerary
          </p>
        </div>

        {savedItems.length > 0 && (
          <button type="button" className="btn-clear-saved" onClick={clearSaved}>
            Clear All
          </button>
        )}
      </div>

      {savedItems.length === 0 ? (
        <div className="saved-empty">
          <p>You have not saved any destinations, hotels, or events yet.</p>
          <Link to="/destinations" className="btn-explore">
            Explore Destinations
          </Link>
        </div>
      ) : (
        <div className="saved-grid">
          {savedItems.map((item) => (
            <article key={`${item.type}-${item.slug}`} className="saved-card">
              {item.coverImage && (
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="saved-card-img"
                />
              )}
              <div className="saved-card-body">
                <span className="saved-badge">{item.type}</span>
                <h2 className="saved-card-title">{item.title}</h2>
                {item.subtitle && (
                  <p className="saved-card-meta">{item.subtitle}</p>
                )}

                <div className="saved-card-actions">
                  <Link to={getDetailPath(item)} className="saved-view-link">
                    View Details
                  </Link>
                  <button
                    type="button"
                    className="saved-remove-btn"
                    onClick={() => removeSaved(item.type, item.slug)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};