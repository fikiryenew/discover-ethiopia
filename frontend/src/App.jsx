import { useState, useEffect } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { fetchHealthStatus } from './services/api';
import HomePage from './pages/HomePage';
import DestinationsPage from './pages/DestinationsPage';
import CulturePage from './pages/CulturePage';
import HotelsPage from './pages/HotelsPage';
import './index.css';

function SectionPlaceholder({ title, description }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-6 shadow-xs">
      <h2 className="font-serif text-2xl font-bold text-stone-900">{title}</h2>
      <p className="mt-2 text-stone-600">{description}</p>
    </section>
  );
}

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
          <Route
            path="/culture"
            element={
              <SectionPlaceholder
                title="Culture & Heritage"
                description="Articles on Ethiopian history, traditions, coffee ceremony, food, music, and languages."
              />
            }
          />
          <Route
            path="/articles/:slug"
            element={
              <SectionPlaceholder
                title="Culture Article"
                description="Full article view coming next."
              />
            }
          />
          <Route path="/destinations" element={<DestinationsPage />} />
          <Route
            path="/destinations/:slug"
            element={
              <SectionPlaceholder
                title="Destination Details"
                description="Gallery, visitor tips, map pin, and nearby hotels/restaurants."
              />
            }
          />
          <Route
            path="/hotels"
            element={
              <SectionPlaceholder
                title="Hotels"
                description="Browse stays by destination, filter by rating or facilities, and open external booking links."
              />
            }
          />
          <Route
            path="/hotels/:slug"
            element={
              <SectionPlaceholder
                title="Hotel Details"
                description="Facilities, reviews, map, and external booking options."
              />
            }
          />
          <Route
            path="/events"
            element={
              <SectionPlaceholder
                title="Events & Festivals"
                description="Upcoming Ethiopian cultural and religious festivals with dates and locations."
              />
            }
          />
          <Route
            path="/map"
            element={
              <SectionPlaceholder
                title="Interactive Map"
                description="View pins for destinations, hotels, and restaurants."
              />
            }
          />
          <Route
            path="/search"
            element={
              <SectionPlaceholder
                title="Search"
                description="Search across destinations, hotels, restaurants, guides, events, and culture articles."
              />
            }
          />
         <Route path="/culture" element={<CulturePage />} />
<Route path="/hotels" element={<HotelsPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;