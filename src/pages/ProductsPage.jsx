import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useBusiness } from '../App.jsx';
import { api } from '../lib/api.js';
import usePageMeta from '../lib/usePageMeta.js';

export default function ProductsPage() {
  usePageMeta('Plumbing & Civil Materials Catalogue | Nina Reed Supplies', 'Search plumbing pipes, fittings, valves, drainage, stormwater and civil construction material categories. Product availability and pricing must be confirmed by Nina Reed.');
  const { categories } = useBusiness();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [sort, setSort] = useState('name');
  const category = searchParams.get('category') || '';
  useEffect(() => { api('/api/products').then(setProducts).catch(() => setProducts([])).finally(() => setLoading(false)); }, []);
  useEffect(() => { const timeout = setTimeout(() => { setSearchParams((current) => { const next = new URLSearchParams(current); if (query) next.set('q', query); else next.delete('q'); return next; }, { replace: true }); }, 250); return () => clearTimeout(timeout); }, [query, setSearchParams]);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const result = products.filter((product) => {
      const matchesCategory = !category || product.categoryId === category;
      const matchesQuery = !normalized || `${product.name} ${product.description} ${product.reference}`.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
    return [...result].sort((a, b) => sort === 'category' ? (categories.find((c) => c.id === a.categoryId)?.name || '').localeCompare(categories.find((c) => c.id === b.categoryId)?.name || '') : sort === 'reference' ? a.reference.localeCompare(b.reference) : a.name.localeCompare(b.name));
  }, [products, query, category, sort, categories]);
  function selectCategory(id) { const next = new URLSearchParams(searchParams); if (id) next.set('category', id); else next.delete('category'); setSearchParams(next); }
  return (
    <>
      <PageHeader eyebrow="PRODUCT CATALOGUE" title={<>Materials for plumbing,<br /><em>civils and infrastructure.</em></>}><p>Search by product type, browse a category or add several items to one quotation request.</p></PageHeader>
      <section className="section catalogue-section"><div className="container">
        <div className="notice notice-info"><strong>Important catalogue note:</strong> the initial entries are example product types for enquiry structuring. They are not confirmed inventory. Current stock, specifications and prices must be confirmed by Nina Reed.</div>
        <div className="catalogue-toolbar"><div className="search-field"><Search size={18} /><label className="sr-only" htmlFor="product-search">Search products</label><input id="product-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pipes, valves, drainage…" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button>}</div><div className="sort-field"><SlidersHorizontal size={17} /><label htmlFor="product-sort">Sort by</label><select id="product-sort" value={sort} onChange={(event) => setSort(event.target.value)}><option value="name">Name A–Z</option><option value="category">Category</option><option value="reference">Reference</option></select></div></div>
        <div className="filter-row" aria-label="Filter by category"><button className={!category ? 'active' : ''} onClick={() => selectCategory('')}>All categories <span>{products.length}</span></button>{categories.map((item) => <button key={item.id} className={category === item.id ? 'active' : ''} onClick={() => selectCategory(item.id)}>{item.name}<span>{products.filter((product) => product.categoryId === item.id).length}</span></button>)}</div>
        <div className="catalogue-results-heading"><p>{loading ? 'Loading catalogue…' : `${filtered.length} ${filtered.length === 1 ? 'entry' : 'entries'} to explore`}</p>{category && <button className="text-link" onClick={() => selectCategory('')}>Clear category filter <X size={14} /></button>}</div>
        {!loading && filtered.length > 0 ? <div className="product-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} categoryName={categories.find((item) => item.id === product.categoryId)?.name} />)}</div> : !loading && <div className="empty-state"><Search size={28} /><h2>No matching catalogue entries</h2><p>Try a broader search or clear the category filter. You can also describe your requirement in a quotation request.</p><div className="button-row"><button className="button button-secondary" onClick={() => { setQuery(''); selectCategory(''); }}>Clear filters</button><Link className="button button-primary" to="/quote">Request a quote</Link></div></div>}
      </div></section>
    </>
  );
}
