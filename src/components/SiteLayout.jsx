import React, { useEffect, useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, Clock3, Mail, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react';
import Brand from './Brand.jsx';
import ThemeControl from './ThemeControl.jsx';
import AssistantWidget from './AssistantWidget.jsx';
import { directionsHref, phoneHref, whatsappHref } from '../lib/api.js';
import { useBusiness } from '../App.jsx';
import { fallbackHours } from '../lib/content.js';

const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
  { to: '/categories', label: 'Categories' },
  { to: '/enquiries', label: 'Enquiries' },
  { to: '/contact', label: 'Contact' },
  { to: '/faq', label: 'FAQ' }
];

export default function SiteLayout() {
  const { settings } = useBusiness();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.search]);
  const hours = settings.hours || fallbackHours;
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="topbar">
        <div className="container topbar-inner">
          <span><MapPin size={13} /> {settings.shortAddress || 'Kya Sand, Randburg'}</span>
          <span className="topbar-hours"><Clock3 size={13} /> Listed hours: Mon–Sun, 7:00 AM–5:00 PM*</span>
          <a href={phoneHref(settings)}><Phone size={13} /> {settings.phoneDisplay}</a>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navItems.map((item) => <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => isActive ? 'active' : ''}>{item.label}</NavLink>)}
          </nav>
          <div className="header-actions">
            <ThemeControl />
            <Link className="button button-small button-primary header-quote" to="/quote">Request a quote <ArrowUpRight size={15} /></Link>
            <button className="icon-button mobile-menu-button" type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X /> : <Menu />}</button>
          </div>
        </div>
        {menuOpen && (
          <div className="mobile-navigation" id="mobile-navigation">
            <nav className="container" aria-label="Mobile navigation">
              {navItems.map((item) => <NavLink key={item.to} to={item.to} end={item.end}>{item.label}<ArrowUpRight size={16} /></NavLink>)}
              <NavLink to="/quote">Request a quote<ArrowUpRight size={16} /></NavLink>
              <div className="mobile-navigation-footer"><ThemeControl inMenu /><a href={phoneHref(settings)}><Phone size={16} /> {settings.phoneDisplay}</a></div>
            </nav>
          </div>
        )}
      </header>
      <main id="main-content"><Outlet /></main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Brand light />
            <p>Plumbing and civil construction materials, with clear product and quotation enquiry paths for trade customers.</p>
            <span className="footer-location"><MapPin size={16} /> {settings.shortAddress}</span>
          </div>
          <div className="footer-column">
            <h2>Explore</h2>
            <Link to="/products">Product catalogue</Link>
            <Link to="/categories">Product categories</Link>
            <Link to="/quote">Request a quote</Link>
            <Link to="/enquiries">Product enquiries</Link>
            <Link to="/about">About the business</Link>
          </div>
          <div className="footer-column">
            <h2>Get in touch</h2>
            <a href={phoneHref(settings)}><Phone size={14} /> {settings.phoneDisplay}</a>
            <a href={whatsappHref(settings)} target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp enquiry</a>
            <a href={directionsHref(settings)} target="_blank" rel="noreferrer"><MapPin size={14} /> Get directions</a>
            <span className="footer-fine">WhatsApp availability has not been verified.</span>
          </div>
          <div className="footer-column footer-hours">
            <h2>Listed hours</h2>
            <p>Monday–Sunday<br /><strong>7:00 AM – 5:00 PM</strong></p>
            <p className="footer-fine">*Supplied listing; hours may differ. Call before travelling.</p>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} {settings.businessName}</span>
          <div><Link to="/privacy">Privacy policy</Link><Link to="/terms">Terms &amp; conditions</Link><Link to="/admin">Administrator</Link></div>
        </div>
      </footer>
      <AssistantWidget />
    </div>
  );
}
