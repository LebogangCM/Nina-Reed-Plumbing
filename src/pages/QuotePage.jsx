import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileText, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { useBusiness } from '../App.jsx';
import { api, phoneHref } from '../lib/api.js';
import usePageMeta from '../lib/usePageMeta.js';

export default function QuotePage() {
  usePageMeta('Request a Plumbing & Civil Materials Quote | Nina Reed Supplies', 'Send one or more plumbing or civil material requirements, quantities and specifications for review by Nina Reed Plumbing & Civils Supplies.');
  const { settings } = useBusiness();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  useEffect(() => { api('/api/products').then(setProducts).catch(() => {}); }, []);
  const initialProduct = products.find((product) => product.slug === searchParams.get('product')) || null;
  return (
    <>
      <PageHeader eyebrow="QUOTATION REQUEST" title={<>One request.<br /><em>All the details.</em></>}><p>Add multiple products, quantities and technical notes. The business reviews the request and prepares any official quotation.</p></PageHeader>
      <section className="section quote-section"><div className="container quote-layout"><div><EnquiryForm mode="quote" products={products} initialProduct={initialProduct} /></div><aside className="quote-sidebar"><div className="sidebar-card"><FileText size={24} /><h2>What happens next?</h2><ol><li><span>1</span><p>Your request is saved with a reference number.</p></li><li><span>2</span><p>The administrator can review the submitted details.</p></li><li><span>3</span><p>Nina Reed confirms availability, specifications and pricing.</p></li></ol></div><div className="sidebar-card sidebar-card-dark"><h3>Need to speak to someone?</h3><p>Call the business or use the contact page for location and listed hours.</p><a href={phoneHref(settings)}><Phone size={16} /> {settings.phoneDisplay}</a><Link to="/contact">Contact &amp; directions <span>→</span></Link></div><div className="sidebar-note"><CheckCircle2 size={17} /><p>No prices or stock quantities are invented. Submitting a request does not create a binding quotation.</p></div></aside></div></section>
    </>
  );
}
