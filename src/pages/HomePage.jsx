import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Boxes, CheckCircle2, Clock3, FileText, MapPin, MessageSquareText, Phone, ShieldCheck, Wrench } from 'lucide-react';
import { useBusiness } from '../App.jsx';
import { api, directionsHref, phoneHref, whatsappHref } from '../lib/api.js';
import usePageMeta from '../lib/usePageMeta.js';
import ProductCard from '../components/ProductCard.jsx';

const PipeScene = lazy(() => import('../components/PipeScene.jsx'));

export default function HomePage() {
  usePageMeta('Nina Reed Plumbing & Civils Supplies | Plumbing & Civil Materials, Randburg', 'Explore plumbing and civil construction material categories from Nina Reed Plumbing & Civils Supplies in Kya Sand, Randburg. Request a product enquiry or quotation.');
  const { settings, categories } = useBusiness();
  const [products, setProducts] = useState([]);
  useEffect(() => { api('/api/products').then(setProducts).catch(() => {}); }, []);
  const featured = products.slice(0, 3);
  return (
    <>
      <section className="home-hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> PLUMBING + CIVIL MATERIALS · KYA SAND</p>
            <h1>Materials for the work <em>behind the walls.</em></h1>
            <p className="hero-lead">Nina Reed Plumbing &amp; Civils Supplies brings plumbing and civil construction material categories together for contractors, builders and trade buyers.</p>
            <div className="hero-actions"><Link className="button button-primary" to="/products">Explore product categories <ArrowRight size={17} /></Link><Link className="button button-ghost" to="/quote">Request a quote <ArrowUpRight size={16} /></Link></div>
            <div className="hero-proof"><span><CheckCircle2 size={16} /> Product-specific enquiries</span><span><CheckCircle2 size={16} /> Multiple items per quotation</span><span><CheckCircle2 size={16} /> Kya Sand location</span></div>
          </div>
          <div className="hero-visual">
            <img src="/images/warehouse-materials.jpg" alt="Illustrative construction materials warehouse with pipes and fittings" />
            <div className="hero-image-shade" />
            <div className="hero-visual-label"><span className="label-dot" /> TRADE MATERIAL ENQUIRIES</div>
            <div className="hero-location-card"><MapPin size={20} /><div><strong>Kya Sand, Randburg</strong><span>Plot 5, Sandpark · Unit 6</span></div><a href={directionsHref(settings)} target="_blank" rel="noreferrer" aria-label="Get directions"><ArrowUpRight size={18} /></a></div>
            <div className="hero-caption">Illustrative warehouse imagery · not confirmed business premises</div>
          </div>
        </div>
        <div className="container hero-bottom-line"><span>PLUMBING MATERIALS</span><span>CIVIL CONSTRUCTION</span><span>DRAINAGE &amp; STORMWATER</span><span>TRADE QUOTATIONS</span></div>
      </section>

      <section className="section category-preview-section">
        <div className="container">
          <div className="section-heading split-heading"><div><p className="eyebrow">FIND YOUR MATERIALS</p><h2>Start with the system you’re building.</h2></div><p>Browse practical material categories, then send the exact requirement to the business for confirmation.</p></div>
          <div className="category-grid category-grid-home">
            {categories.slice(0, 4).map((category, index) => <Link to={`/products?category=${category.id}`} className="category-card" key={category.id}><div className="category-card-image"><img src={category.image} alt={`Illustrative ${category.name}`} loading="lazy" /><span>0{index + 1}</span></div><div className="category-card-body"><small>{category.group}</small><h3>{category.name}</h3><p>{category.description}</p><span className="text-link">Explore category <ArrowRight size={15} /></span></div></Link>)}
          </div>
          <div className="center-action"><Link className="text-link" to="/categories">View all product categories <ArrowUpRight size={15} /></Link></div>
        </div>
      </section>

      <section className="section about-preview-section">
        <div className="container about-preview-grid">
          <div className="about-preview-image"><img src="/images/business-premises.jpg" alt="Business premises reference image supplied for this project" loading="lazy" /><span>SUPPLIED PREMISES REFERENCE</span></div>
          <div className="about-preview-copy"><p className="eyebrow">ABOUT NINA REED</p><h2>A local wholesaler with a clear enquiry path.</h2><p>{settings.about}</p><p>The website is designed around the way trade buyers search: by material type, product requirement and project need—not by invented stock levels or online prices.</p><Link className="button button-secondary" to="/about">More about the business <ArrowRight size={16} /></Link><div className="image-disclaimer">Premises image supplied for this project; current accuracy requires owner confirmation.</div></div>
        </div>
      </section>

      <Suspense fallback={<div className="pipe-loading container">Loading the interactive system visual…</div>}><PipeScene /></Suspense>

      <section className="section featured-products-section">
        <div className="container">
          <div className="section-heading split-heading"><div><p className="eyebrow">PRODUCT DISCOVERY</p><h2>Know what you need? Start here.</h2></div><Link className="text-link" to="/products">Open the full catalogue <ArrowUpRight size={15} /></Link></div>
          <div className="notice notice-info"><ShieldCheck size={19} /><span><strong>Catalogue clarity:</strong> initial entries are example product types for enquiry structuring, not confirmed inventory. Stock, specifications and pricing must be confirmed by Nina Reed.</span></div>
          <div className="product-grid">{featured.map((product) => <ProductCard key={product.id} product={product} categoryName={categories.find((category) => category.id === product.categoryId)?.name} />)}</div>
        </div>
      </section>

      <section className="section process-section">
        <div className="container"><div className="section-heading centered-heading"><p className="eyebrow">A SIMPLE ENQUIRY PROCESS</p><h2>From requirement to review.</h2><p>No binding quote is generated with invented pricing.</p></div><div className="process-grid"><div><span className="process-number">01</span><Boxes size={25} /><h3>Choose your materials</h3><p>Browse categories or search the example catalogue to identify the product type you need.</p></div><div><span className="process-number">02</span><FileText size={25} /><h3>Add your requirements</h3><p>Include multiple products, quantities, technical specifications and project notes in one request.</p></div><div><span className="process-number">03</span><MessageSquareText size={25} /><h3>Business review</h3><p>Your reference is saved for the administrator to review. The business confirms stock and prepares any official quotation.</p></div></div></div>
      </section>

      <section className="cta-section">
        <div className="container cta-grid"><div><p className="eyebrow eyebrow-light">READY WHEN YOU ARE</p><h2>Tell us what the project needs.</h2><p>Send a product enquiry or request a quotation. Call before travelling to confirm listed hours.</p></div><div className="cta-actions"><Link className="button button-copper" to="/quote">Request a quote <ArrowRight size={17} /></Link><a className="button button-outline-light" href={phoneHref(settings)}><Phone size={16} /> {settings.phoneDisplay}</a><a className="text-link text-link-light" href={whatsappHref(settings)} target="_blank" rel="noreferrer">WhatsApp enquiry <ArrowUpRight size={14} /></a></div></div>
      </section>

      <section className="section contact-preview-section">
        <div className="container contact-preview-grid"><div><p className="eyebrow">VISIT OR CALL</p><h2>Find us in Kya Sand.</h2><address>{settings.address}</address><div className="contact-preview-actions"><a className="button button-primary" href={directionsHref(settings)} target="_blank" rel="noreferrer"><MapPin size={16} /> Get directions</a><a className="text-link" href={phoneHref(settings)}><Phone size={15} /> Call {settings.phoneDisplay}</a></div></div><div className="listed-hours-card"><div className="listed-hours-heading"><Clock3 size={20} /><h3>Listed operating hours</h3></div>{(settings.hours || []).map((item) => <div key={item.day}><span>{item.day}</span><strong>{item.hours}</strong></div>)}<p>{settings.hoursNote}</p></div></div>
      </section>
    </>
  );
}
