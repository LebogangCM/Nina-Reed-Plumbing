import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, MessageCircle, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import { useBusiness } from '../App.jsx';
import { phoneHref, whatsappHref } from '../lib/api.js';
import usePageMeta from '../lib/usePageMeta.js';

export default function FaqPage() {
  usePageMeta('Frequently Asked Questions | Nina Reed Plumbing & Civils Supplies', 'Find answers about product enquiries, quotation requests, example catalogue entries, listed hours and the Kya Sand business location.');
  const { faqs, settings } = useBusiness();
  const [open, setOpen] = useState(faqs[0]?.id || null);
  React.useEffect(() => { if (!open && faqs[0]) setOpen(faqs[0].id); }, [faqs]);
  return (
    <>
      <PageHeader eyebrow="FREQUENTLY ASKED QUESTIONS" title={<>A few useful answers<br /><em>before you enquire.</em></>}><p>For current stock, prices or delivery, please contact the business directly.</p></PageHeader>
      <section className="section faq-section"><div className="container faq-layout"><div className="faq-list">{faqs.map((faq) => <div className={`faq-item ${open === faq.id ? 'open' : ''}`} key={faq.id}><h2><button type="button" onClick={() => setOpen(open === faq.id ? null : faq.id)} aria-expanded={open === faq.id} aria-controls={`faq-answer-${faq.id}`}>{faq.question}<ChevronDown size={19} /></button></h2><div id={`faq-answer-${faq.id}`} className="faq-answer" hidden={open !== faq.id}><p>{faq.answer}</p></div></div>)}{faqs.length === 0 && <p>Questions are being prepared. Please contact the business directly.</p>}</div><aside className="faq-sidebar"><MessageCircle size={25} /><h2>Still need help?</h2><p>Send a product enquiry or call the supplied business number.</p><Link className="button button-primary" to="/quote">Request a quote</Link><a className="button button-secondary" href={phoneHref(settings)}><Phone size={16} /> {settings.phoneDisplay}</a><a className="text-link" href={whatsappHref(settings)} target="_blank" rel="noreferrer">WhatsApp enquiry ↗</a></aside></div></section>
    </>
  );
}
