import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageSquareText, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { useBusiness } from '../App.jsx';
import { api, phoneHref } from '../lib/api.js';
import usePageMeta from '../lib/usePageMeta.js';

export default function EnquiriesPage() {
  usePageMeta('Product Enquiries | Nina Reed Plumbing & Civils Supplies', 'Send a product-specific plumbing or civil materials enquiry to Nina Reed Plumbing & Civils Supplies for availability, specification and pricing confirmation.');
  const { settings } = useBusiness();
  const [products, setProducts] = useState([]);
  useEffect(() => { api('/api/products').then(setProducts).catch(() => {}); }, []);
  return (
    <>
      <PageHeader eyebrow="PRODUCT ENQUIRIES" title={<>Tell us exactly<br /><em>what you need.</em></>}><p>Choose a catalogue item or describe a general material requirement. The business will confirm availability, specifications and pricing.</p></PageHeader>
      <section className="section quote-section"><div className="container quote-layout"><div><EnquiryForm mode="product" products={products} /></div><aside className="quote-sidebar"><div className="sidebar-card"><MessageSquareText size={24} /><h2>A clear enquiry helps.</h2><ol><li><span>1</span><p>Select a product type or add several items.</p></li><li><span>2</span><p>Include quantity and technical details where known.</p></li><li><span>3</span><p>Receive a reference for the business to review.</p></li></ol></div><div className="sidebar-card sidebar-card-dark"><h3>Prefer to call?</h3><p>Speak to the business about your material requirement.</p><a href={phoneHref(settings)}><Phone size={16} /> {settings.phoneDisplay}</a><Link to="/quote">Need a quotation? <span>→</span></Link></div><div className="sidebar-note"><CheckCircle2 size={17} /><p>This is an enquiry, not a binding order or confirmed stock reservation.</p></div></aside></div></section>
    </>
  );
}
