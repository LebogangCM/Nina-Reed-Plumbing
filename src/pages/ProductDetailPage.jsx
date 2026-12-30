import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, MessageSquareText, Phone } from 'lucide-react';
import { useBusiness } from '../App.jsx';
import { api, phoneHref, whatsappHref } from '../lib/api.js';
import usePageMeta from '../lib/usePageMeta.js';
import EnquiryForm from '../components/EnquiryForm.jsx';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const { categories, settings } = useBusiness();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  useEffect(() => { setLoading(true); api(`/api/products/${slug}`).then(setProduct).catch(() => setNotFound(true)).finally(() => setLoading(false)); }, [slug]);
  usePageMeta(product ? `${product.name} | Nina Reed Supplies` : 'Product details | Nina Reed Supplies', product ? `${product.description} Contact Nina Reed Plumbing & Civils Supplies to confirm availability and pricing.` : 'Product details from Nina Reed Plumbing & Civils Supplies.');
  useEffect(() => {
    if (product && searchParams.get('enquire') === '1') {
      const timeout = setTimeout(() => document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [product, searchParams]);
  if (loading) return <div className="page-loading">Loading product details…</div>;
  if (notFound || !product) return <section className="section not-found"><div className="container"><span>404</span><h1>Product not found</h1><p>This catalogue entry may have been removed or is not published.</p><Link className="button button-primary" to="/products"><ArrowLeft size={16} /> Back to products</Link></div></section>;
  const category = categories.find((item) => item.id === product.categoryId);
  const hasConfirmedPrice = product.inventoryConfirmed && product.price !== null;
  const hasConfirmedStock = product.inventoryConfirmed && product.stock !== null;
  return (
    <>
      <section className="product-detail-hero"><div className="container"><Link className="back-link" to="/products"><ArrowLeft size={15} /> Back to catalogue</Link><div className="product-detail-grid"><div className="product-detail-image"><img src={product.image} alt={`Illustrative ${product.name}`} />{product.example && <span className="example-badge">Example catalogue entry</span>}<p>Illustrative imagery · not confirmed stock photography</p></div><div className="product-detail-copy"><p className="eyebrow">{category?.name || 'Material category'}</p><h1>{product.name}</h1><p className="product-description">{product.description}</p><div className="product-reference">Catalogue reference <strong>{product.reference}</strong></div>{product.example && <div className="notice notice-warning">This is an example entry for enquiry structuring, not confirmed inventory. Do not treat it as a stock listing.</div>}<div className="price-message"><span>Pricing &amp; availability</span><strong>{hasConfirmedPrice ? `R ${Number(product.price).toFixed(2)}` : 'Contact us for pricing'}</strong><p>{hasConfirmedStock ? (product.stock === 0 ? 'Currently out of stock according to the confirmed catalogue information.' : `${product.stock} units listed in the confirmed catalogue information.`) : 'Current stock, specifications and price are not published. The business can review your requirement.'}</p></div><div className="button-row"><Link className="button button-primary" to={`/quote?product=${product.slug}`}><FileText size={16} /> Request a quote</Link><a className="button button-secondary" href={phoneHref(settings)}><Phone size={16} /> {settings.phoneDisplay}</a><a className="icon-button bordered" href={whatsappHref(settings, `Hello, I would like to enquire about ${product.name}.`)} target="_blank" rel="noreferrer" aria-label="WhatsApp product enquiry"><MessageSquareText size={18} /></a></div></div></div></div></section>
      <section className="section product-spec-section"><div className="container product-spec-grid"><div><p className="eyebrow">SPECIFICATION CHECKLIST</p><h2>Details to confirm before ordering.</h2><p>Use the enquiry form to share what you know. Missing details can be confirmed by the business.</p></div><div className="spec-list">{(product.specifications.length ? product.specifications : ['Product type and material', 'Size and dimensions', 'Required quantity']).map((spec, index) => <div key={spec}><CheckCircle2 size={18} /><span><small>0{index + 1}</small>{spec}</span></div>)}{product.variants.map((variant) => <div key={variant}><CheckCircle2 size={18} /><span><small>Variant</small>{variant}</span></div>)}</div></div></section>
      <section className="section section-tinted" id="enquire"><div className="container narrow-container"><div className="section-heading"><p className="eyebrow">PRODUCT ENQUIRY</p><h2>Tell us what you need.</h2><p>Your enquiry will be saved for administrator review. No binding quotation is generated.</p></div><EnquiryForm mode="product" products={[product]} initialProduct={product} /></div></section>
      {searchParams.get('enquire') === '1' && <div className="enquiry-anchor-note">Product enquiry form ready below.</div>}
    </>
  );
}
