import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import usePageMeta from '../lib/usePageMeta.js';

export default function NotFoundPage() {
  usePageMeta('Page not found | Nina Reed Supplies', 'The requested page could not be found. Return to Nina Reed Plumbing & Civils Supplies.');
  return <section className="section not-found"><div className="container"><span>404</span><h1>That page could not be found.</h1><p>The link may be outdated or the page may have moved.</p><Link className="button button-primary" to="/"><ArrowLeft size={16} /> Back to home</Link></div></section>;
}
