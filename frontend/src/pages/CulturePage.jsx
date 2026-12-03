import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { apiGet } from '../services/api';
import './CulturePage.css';

const TOPICS = [
  { key: '', label: 'All Topics' },
  { key: 'coffee', label: 'Coffee Ceremony' },
  { key: 'food', label: 'Food & Injera' },
  { key: 'history', label: 'History' },
  { key: 'tradition', label: 'Traditions' },
  { key: 'clothing', label: 'Clothing' },
  { key: 'music', label: 'Music' },
  { key: 'language', label: 'Languages & Script' },
];

const SAMPLE_ARTICLES = [
  {
    id: 1,
    slug: 'ethiopian-coffee-ceremony',
    category: 'coffee',
    title: 'The Buna Ceremony: Hospitality in Three Rounds',
    excerpt:
      'Green coffee beans are washed, roasted over glowing charcoal, ground by hand, and brewed in a clay jebena across Abol, Tona, and Baraka.',
    readTime: '4 min read',
    coverImage:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    slug: 'injera-and-cuisine',
    category: 'food',
    title: 'Injera & Communal Dining Traditions',
    excerpt:
      'Discover injera—a spongy sourdough flatbread made from teff grain—served with rich stews like doro wat and shiro.',
    readTime: '5 min read',
    coverImage:
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    slug: 'geez-script-and-calendar',
    category: 'language',
    title: 'Thirteen Months of Sunshine & Ge’ez Script',
    excerpt:
      'Ethiopia uses a 13-month calendar and the ancient Ge’ez abugida script, which also forms the basis for Amharic and Tigrinya.',
    readTime: '4 min read',
    coverImage:
      'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    slug: 'rock-hewn-heritage-of-ethiopia',
    category: 'history',
    title: 'Ancient Kingdoms & Living Heritage',
    excerpt:
      'From Aksum and Lalibela to Gondar’s castles and Harar’s walls, trace centuries of architecture and scholarship.',
    readTime: '6 min read',
    coverImage:
      'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 5,
    slug: 'woven-habesha-kemis-and-netela',
    category: 'clothing',
    title: 'Handwoven Cotton: Netela, Gabi & Habesha Kemis',
    excerpt:
      'Learn how master weavers craft fine cotton shawls and celebratory garments with vibrant geometric borders.',
    readTime: '3 min read',
    coverImage:
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 6,
    slug: 'azmari-and-ethio-jazz',
    category: 'music',
    title: 'From Azmari Poets to Ethio-Jazz',
    excerpt:
      'Explore pentatonic scales, traditional masinko and krar strings, and how modern Ethiopian music blends global grooves.',
    readTime: '5 min read',
    coverImage:
      'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=800&q=80',
  },
];

export default function CulturePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState('loading');
  const [articles, setArticles] = useState([]);
  const [usingPreview, setUsingPreview] = useState(false);

  const activeCategory = searchParams.get('category') || '';

  const loadArticles = useCallback(async () => {
    setStatus('loading');
    setUsingPreview(false);

    try {
      const qs = activeCategory ? `?category=${encodeURIComponent(activeCategory)}` : '';
      const res = await apiGet(`/articles${qs}`);
      const list = res?.data || [];

      setArticles(list);
      setStatus(list.length ? 'success' : 'empty');
    } catch {
      setArticles(SAMPLE_ARTICLES);
      setUsingPreview(true);
      setStatus('success');
    }
  }, [activeCategory]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const visibleArticles = useMemo(() => {
    if (!activeCategory) return articles;
    return articles.filter(
      (item) => item.category && item.category.toLowerCase() === activeCategory.toLowerCase()
    );
  }, [articles, activeCategory]);

  function selectCategory(categoryKey) {
    const next = new URLSearchParams(searchParams);
    if (categoryKey) {
      next.set('category', categoryKey);
    } else {
      next.delete('category');
    }
    setSearchParams(next);
  }

  return (
    <div className="culture-page">
      <header className="culture-header-box">
        <span className="culture-eyebrow">Living Heritage</span>
        <h1 className="culture-heading">Culture & Traditions</h1>
        <p className="culture-lead">
          Read stories on Ethiopian history, the coffee ceremony, injera and regional food, languages, music, and traditional dress.
        </p>
      </header>

      {/* Topic Filter Pills */}
      <nav className="topic-pills" aria-label="Culture topics">
        {TOPICS.map((topic) => {
          const isSelected = activeCategory === topic.key;
          return (
            <button
              key={topic.key || 'all'}
              type="button"
              onClick={() => selectCategory(topic.key)}
              className={`topic-pill ${isSelected ? 'topic-pill--active' : ''}`}
            >
              {topic.label}
            </button>
          );
        })}
      </nav>

      {usingPreview && (
        <div className="demo-notice">
          <span>
            Showing starter culture stories while <code>/api/v1/articles</code> is offline.
          </span>
          <button type="button" onClick={loadArticles} className="retry-link-btn">
            <RefreshCw size={14} /> Retry API
          </button>
        </div>
      )}

      {/* Loading State */}
      {status === 'loading' && (
        <div className="culture-skeleton-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="culture-skeleton-card" />
          ))}
        </div>
      )}

      {/* Error State */}
      {status === 'error' && (
        <div className="culture-state-box culture-state-box--error">
          <p className="item-title">Unable to load culture articles.</p>
          <button
            type="button"
            onClick={loadArticles}
            className="culture-btn culture-btn--danger"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {status !== 'loading' && status !== 'error' && visibleArticles.length === 0 && (
        <div className="culture-state-box">
          <p className="item-title">No stories found for this topic yet.</p>
          <p className="item-meta">Try another topic pill or view all culture articles.</p>
          {activeCategory && (
            <button
              type="button"
              onClick={() => selectCategory('')}
              className="culture-btn"
            >
              Show All Topics
            </button>
          )}
        </div>
      )}

      {/* Success Grid */}
      {status === 'success' && visibleArticles.length > 0 && (
        <div className="articles-grid">
          {visibleArticles.map((article) => (
            <Link
              key={article.id}
              to={`/articles/${article.slug}`}
              className="article-item-card"
            >
              <div className="article-thumb">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  loading="lazy"
                />
              </div>
              <div className="article-body">
                <div>
                  <span className="article-category-badge">{article.category}</span>
                  <h2 className="article-title">{article.title}</h2>
                  <p className="article-excerpt">{article.excerpt}</p>
                </div>

                <div className="article-footer">
                  <span className="article-read-time">
                    {article.readTime || '4 min read'}
                  </span>
                  <span className="article-link-cta">
                    Read article <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}