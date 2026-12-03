import { useState, useEffect } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { fetchHealthStatus } from './services/api';
import HomePage from './pages/HomePage';
import DestinationsPage from './pages/DestinationsPage';
import DestinationDetailPage from './pages/DestinationDetailPage';
import CulturePage from './pages/CulturePage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import HotelsPage from './pages/HotelsPage';
import HotelDetailPage from './pages/HotelDetailPage';
import EventsPage from './pages/EventsPage';
import SearchPage from './pages/SearchPage';
import MapPage from './pages/MapPage';
import './index.css';

function App() {
  const [apiStatus, setApiStatus] = useState('Checking API...');

  useEffect(() => {
    let isMounted = true;

    fetchHealthStatus()
      .then((res) => {
        if (isMounted && res?.success) {
          setApiStatus(`Connected (${res.data.environment})`);
        }
      })
      .catch(() => {
        if (isMounted) {
          setApiStatus('API Offline');
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const links = [
    { to: '/', label: 'Home' },
    { to: '/culture', label: 'Culture' },
    { to: '/destinations', label: 'Destinations' },
    { to: '/hotels', label: 'Hotels' },
    { to: '/events', label: 'Events' },
    { to: '/map', label: 'Map' },
    { to: '/search', label: 'Search' },
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <NavLink to="/" className="font-serif text-xl font-bold text-emerald-900">
            Discover Ethiopia
          </NavLink>

          <nav className="flex flex-wrap items-center gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-emerald-900 text-white'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            API: {apiStatus}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/culture" element={<CulturePage />} />
          <Route path="/articles/:slug" element={<ArticleDetailPage />} />
          <Route path="/destinations" element={<DestinationsPage />} />
          <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
          <Route path="/hotels" element={<HotelsPage />} />
          <Route path="/hotels/:slug" element={<HotelDetailPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/search" element={<SearchPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;