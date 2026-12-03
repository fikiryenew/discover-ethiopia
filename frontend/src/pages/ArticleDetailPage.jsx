import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, RefreshCw, ArrowRight } from 'lucide-react';
import { apiGet } from '../services/api';
import './ArticleDetailPage.css';

const SAMPLE_ARTICLES = {
  'ethiopian-coffee-ceremony': {
    slug: 'ethiopian-coffee-ceremony',
    title: 'The Buna Ceremony: Hospitality in Three Rounds',
    topic: 'coffee',
    readTime: '4 min read',
    coverImage:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Roasted over glowing charcoal and brewed in a clay jebena across Abol, Tona, and Baraka.',
    paragraphs: [
      'In Ethiopia, coffee (buna) is far more than a daily beverage—it is a slow, welcoming ritual that brings family, neighbors, and guests together around a shared table.',
      'Green beans are rinsed and roasted over small charcoal coals until aromatic and dark, then passed around so guests can take in the fragrance before grinding and brewing in a black clay jebena.',
      'The ceremony traditionally unfolds across three rounds—Abol, Tona, and Baraka—often accompanied by toasted barley or popcorn, frankincense, and unhurried conversation.',
    ],
  },
  'injera-and-cuisine': {
    slug: 'injera-and-cuisine',
    title: 'Injera & Communal Dining Traditions',
    topic: 'food',
    readTime: '5 min read',
    coverImage:
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'Spongy teff flatbread served with doro wat, kitfo, and vegetarian fasting platters.',
    paragraphs: [
      'At the heart of Ethiopian meals is injera, a tangy, porous flatbread traditionally fermented from teff flour and baked on a wide clay griddle called a mitad.',
      'Rather than individual plates, dishes are arranged together on injera so everyone shares from the center—a visual symbol of fellowship and generosity.',
      'From rich berbere-spiced wats and spiced butter preparations to colorful fasting (tsom) platters of lentils, split peas, and greens, regional flavors vary noticeably from town to town.',
    ],
  },
  'geez-script-and-calendar': {
    slug: 'geez-script-and-calendar',
    title: "Ge'ez Script, Time & the Thirteen Months",
    topic: 'history',
    readTime: '6 min read',
    coverImage:
      'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1000&q=80',
    excerpt:
      'How Ethiopia keeps a 13-month solar calendar, twelve-hour daytime/nighttime clocks, and ancient script.',
    paragraphs: [
      'Ethiopia uses a distinctive calendar made up of twelve 30-day months followed by Pagume, a short thirteenth month of five or six days.',
      'Everyday timekeeping also differs from standard Western clocks: the twelve-hour day begins at sunrise (around 6:00 AM local time) and resets again at sunset (around 6:00 PM).',
      'Rooted in Ge’ez abugida script and centuries of manuscript, liturgical, and scholarly tradition, these rhythms remain woven into daily life and festival dates.',
    ],
  },
};

export default function ArticleDetailPage() {
  const { slug } = useParams();
  const [status, setStatus] = useState('loading');
  const [article, setArticle] = useState(null);
  const [usingPreview, setUsingPreview] = useState(false);

  const loadArticle = useCallback(async () => {
    setStatus('loading');
    setUsingPreview(false);

    try {
      const res = await apiGet(`/articles/${slug}`);
      const item = res?.data;
      if (item && item.title) {
        const paragraphs = Array.isArray(item.paragraphs)
          ? item.paragraphs
          : item.body
            ? String(item.body).split(/\n\n+/).filter(Boolean)
            : SAMPLE_ARTICLES[slug]?.paragraphs || [
                item.excerpt || 'Full story content coming soon.',
              ];

        setArticle({
          ...item,
          readTime: item.readTime || SAMPLE_ARTICLES[slug]?.readTime || '4 min read',
          paragraphs,
        });
        setStatus('success');
      } else if (SAMPLE_ARTICLES[slug]) {
        setArticle(SAMPLE_ARTICLES[slug]);
        setUsingPreview(true);
        setStatus('success');
      } else {
        setStatus('not-found');
      }
    } catch {
      if (SAMPLE_ARTICLES[slug]) {
        setArticle(SAMPLE_ARTICLES[slug]);
        setUsingPreview(true);
        setStatus('success');
      } else {
        setStatus('not-found');
      }
    }
  }, [slug]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  return (
    <div className="article-detail-page">
      <Link to="/culture" className="article-back-link">
        <ArrowLeft size={16} /> Back to Culture &amp; Heritage
      </Link>

      {usingPreview && (
        <div className="demo-notice">
          <span>
            Showing starter story preview for <code>{slug}</code> while <code>/api/v1/articles/{slug}</code> is offline.
          </span>
          <button type="button" onClick={loadArticle} className="retry-link-btn">
            <RefreshCw size={14} /> Retry API
          </button>
        </div>
      )}

      {status === 'loading' && (
        <div className="article-detail-state">
          <p className="item-title">Loading culture story...</p>
        </div>
      )}

      {status === 'not-found' && (
        <div className="article-detail-state">
          <h1 className="item-title">Article Not Found</h1>
          <p className="item-meta">
            No culture story matched &ldquo;{slug}&rdquo;.
          </p>
          <Link to="/culture" className="article-next-link" style={{ marginTop: '0.85rem' }}>
            Browse All Culture Stories
          </Link>
        </div>
      )}

      {status === 'success' && article && (
        <article className="article-reader-card">
          {article.coverImage && (
            <img
              src={article.coverImage}
              alt={article.title}
              className="article-cover-img"
            />
          )}

          <div className="article-reader-body">
            <div className="article-meta-row">
              {article.topic && (
                <span className="article-topic-badge">{article.topic}</span>
              )}
              <span className="article-read-meta">
                <BookOpen size={14} />
                {article.readTime}
              </span>
            </div>

            <h1 className="article-detail-title">{article.title}</h1>
            {article.excerpt && (
              <p className="article-detail-lead">{article.excerpt}</p>
            )}

            <div className="article-prose">
              {(article.paragraphs || []).map((para, index) => (
                <p key={index} className="article-paragraph">
                  {para}
                </p>
              ))}
            </div>

            <div className="article-footer-box">
              <Link to="/culture" className="article-back-link">
                <ArrowLeft size={15} /> More Culture Stories
              </Link>
              <Link to="/events" className="article-next-link">
                Explore Festivals <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}