import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import { useBusiness } from '../App.jsx';
import usePageMeta from '../lib/usePageMeta.js';

export default function CategoriesPage() {
  usePageMeta('Plumbing & Civil Material Categories | Nina Reed Supplies', 'Browse plumbing, drainage, valves, stormwater, sewerage and underground pipe material categories for enquiry with Nina Reed Plumbing & Civils Supplies.');
  const { categories } = useBusiness();
  return (
    <>
      <PageHeader eyebrow="PRODUCT CATEGORIES" title={<>Find the right material<br /><em>category for your project.</em></>}><p>Suggested categories organise the catalogue for discovery. They do not confirm that every product type is currently stocked.</p></PageHeader>
      <section className="section"><div className="container"><div className="notice notice-info">Category listings are for enquiry guidance only. Contact Nina Reed to confirm current inventory, specifications and pricing.</div><div className="category-grid category-grid-page">{categories.map((category, index) => <Link to={`/products?category=${category.id}`} className="category-card" key={category.id}><div className="category-card-image"><img src={category.image} alt={`Illustrative ${category.name}`} loading="lazy" /><span>{String(index + 1).padStart(2, '0')}</span></div><div className="category-card-body"><small>{category.group}</small><h3>{category.name}</h3><p>{category.description}</p><div className="category-card-footer"><span>{category.productCount || 0} catalogue {category.productCount === 1 ? 'entry' : 'entries'}</span><span className="text-link">Explore <ArrowRight size={15} /></span></div></div></Link>)}</div></div></section>
    </>
  );
}
