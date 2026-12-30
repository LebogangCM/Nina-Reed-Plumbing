import React, { createContext, lazy, Suspense, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './lib/api.js';
import { defaultCategories, fallbackHours, fallbackSettings } from './lib/content.js';
import SiteLayout from './components/SiteLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import CategoriesPage from './pages/CategoriesPage.jsx';
import QuotePage from './pages/QuotePage.jsx';
import EnquiriesPage from './pages/EnquiriesPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import FaqPage from './pages/FaqPage.jsx';
import LegalPage from './pages/LegalPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));

const BusinessContext = createContext(null);
const ThemeContext = createContext(null);
export function useBusiness() { return useContext(BusinessContext); }
export function useTheme() { return useContext(ThemeContext); }

function BusinessProvider({ children }) {
  const [settings, setSettings] = useState({ ...fallbackSettings, hours: fallbackHours });
  const [categories, setCategories] = useState(defaultCategories);
  const [faqs, setFaqs] = useState([]);
  useEffect(() => {
    let active = true;
    Promise.all([api('/api/settings'), api('/api/categories'), api('/api/faqs')])
      .then(([nextSettings, nextCategories, nextFaqs]) => {
        if (!active) return;
        setSettings((current) => ({ ...current, ...nextSettings }));
        setCategories(nextCategories);
        setFaqs(nextFaqs);
      })
      .catch(() => { /* Verified fallback content remains available if the API is offline. */ });
    return () => { active = false; };
  }, []);
  const value = useMemo(() => ({
    settings, categories, faqs,
    refresh: async () => {
      const [nextSettings, nextCategories, nextFaqs] = await Promise.all([api('/api/settings'), api('/api/categories'), api('/api/faqs')]);
      setSettings((current) => ({ ...current, ...nextSettings }));
      setCategories(nextCategories);
      setFaqs(nextFaqs);
    }
  }), [settings, categories, faqs]);
  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>;
}

function ThemeProvider({ children }) {
  const [preference, setPreferenceState] = useState(() => {
    try { return localStorage.getItem('nr-theme-preference') || 'light'; } catch { return 'light'; }
  });
  const [systemDark, setSystemDark] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches || false);
  const resolved = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return undefined;
    const update = (event) => setSystemDark(event.matches);
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themePreference = preference;
    document.documentElement.style.colorScheme = resolved;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#0d1719' : '#f5f4ef');
    try { localStorage.setItem('nr-theme-preference', preference); } catch { /* Storage can be unavailable in private contexts. */ }
  }, [preference, resolved]);
  const value = useMemo(() => ({ preference, resolved, setPreference: setPreferenceState }), [preference, resolved]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function ScrollAndMeta() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

function SiteRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/quote" element={<QuotePage />} />
        <Route path="/enquiries" element={<EnquiriesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/privacy" element={<LegalPage type="privacy" />} />
        <Route path="/terms" element={<LegalPage type="terms" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="/admin" element={<Suspense fallback={<div className="page-loading">Loading control panel…</div>}><AdminPage /></Suspense>} />
      <Route path="/admin/login" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BusinessProvider>
      <ThemeProvider>
        <ScrollAndMeta />
        <SiteRoutes />
      </ThemeProvider>
    </BusinessProvider>
  );
}
