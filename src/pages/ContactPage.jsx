import React from 'react';
import { Clock3, MapPin, MessageCircle, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { useBusiness } from '../App.jsx';
import { directionsHref, phoneHref, whatsappHref } from '../lib/api.js';
import usePageMeta from '../lib/usePageMeta.js';

export default function ContactPage() {
  usePageMeta('Contact Nina Reed Plumbing & Civils Supplies | Kya Sand, Randburg', 'Call 072 073 8578 or send an enquiry to Nina Reed Plumbing & Civils Supplies at Plot 5, Sandpark, Unit 6 Kya Sand Rd, Kya Sand, Randburg, 1748, South Africa.');
  const { settings } = useBusiness();
  const hours = settings.hours || [];
  return (
    <>
      <PageHeader eyebrow="CONTACT & LOCATION" title={<>Let’s talk about<br /><em>your materials.</em></>}><p>Call the supplied business number, send an enquiry, or use the directions link for the supplied address.</p></PageHeader>
      <section className="section contact-section"><div className="container contact-layout"><div className="contact-details"><div className="contact-method"><span><Phone size={21} /></span><div><small>CALL THE BUSINESS</small><h2><a href={phoneHref(settings)}>{settings.phoneDisplay}</a></h2><p>Click to call on a compatible device.</p></div></div><div className="contact-method"><span><MessageCircle size={21} /></span><div><small>WHATSAPP ENQUIRY</small><h2><a href={whatsappHref(settings)} target="_blank" rel="noreferrer">Start a WhatsApp message</a></h2><p>WhatsApp enablement has not been verified. Please call if you are unsure.</p></div></div><div className="contact-method"><span><MapPin size={21} /></span><div><small>PHYSICAL ADDRESS</small><h2>Find the business</h2><address>{settings.address}</address><a className="text-link" href={directionsHref(settings)} target="_blank" rel="noreferrer">Open directions <span>↗</span></a></div></div></div><div className="contact-form-wrap"><div className="section-heading"><p className="eyebrow">SEND AN ENQUIRY</p><h2>How can we help?</h2><p>For a specific material or multiple items, use the <a href="/quote">quotation request</a>.</p></div><EnquiryForm mode="contact" compact /></div></div></section>
      <section className="section section-tinted location-section"><div className="container location-grid"><div className="location-map"><iframe title="Approximate map of Kya Sand Road, Randburg" src="https://www.openstreetmap.org/export/embed.html?bbox=27.9537%2C-26.0215%2C27.9769%2C-26.0095&amp;layer=mapnik&amp;marker=-26.0155055%2C27.9652963" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><div className="map-caption"><MapPin size={16} /><span><strong>Kya Sand Road map preview</strong><small>Approximate road location; the supplied plot address was not geocoded. Use directions for the exact destination.</small></span><a href={directionsHref(settings)} target="_blank" rel="noreferrer">Directions ↗</a></div></div><div className="hours-panel"><p className="eyebrow">LISTED OPERATING HOURS</p><h2>Plan your visit.</h2><div className="hours-table">{hours.map((item) => <div key={item.day}><span>{item.day}</span><strong>{item.hours}</strong></div>)}</div><p className="hours-disclaimer">{settings.hoursNote}</p><a className="button button-primary" href={phoneHref(settings)}><Phone size={16} /> Call before travelling</a></div></div></section>
    </>
  );
}
