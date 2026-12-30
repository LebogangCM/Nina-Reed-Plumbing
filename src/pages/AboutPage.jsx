import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, HardHat, MapPin, Phone, Users } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import { useBusiness } from '../App.jsx';
import { directionsHref, phoneHref } from '../lib/api.js';
import usePageMeta from '../lib/usePageMeta.js';

export default function AboutPage() {
  usePageMeta('About Nina Reed Plumbing & Civils Supplies | Kya Sand', 'Learn about Nina Reed Plumbing & Civils Supplies, a construction material wholesaler based in Kya Sand, Randburg, and the trade customers its website is designed to serve.');
  const { settings } = useBusiness();
  const audiences = ['Plumbing contractors', 'Construction companies', 'Civil engineering contractors', 'Builders & building contractors', 'Property developers', 'Maintenance companies', 'Infrastructure contractors', 'Independent tradespeople', 'Retailers & other trade buyers'];
  return (
    <>
      <PageHeader eyebrow="ABOUT THE BUSINESS" title={<>A wholesaler built around<br /><em>practical material needs.</em></>}><p>{settings.introduction}</p></PageHeader>
      <section className="section"><div className="container about-detail-grid"><div className="about-detail-image"><img src="/images/business-premises.jpg" alt="Premises reference image supplied for the Nina Reed website project" /><span>SUPPLIED PROJECT IMAGE</span></div><div><p className="eyebrow">THE BUSINESS</p><h2>Nina Reed Plumbing &amp; Civils Supplies</h2><p>{settings.about}</p><p>The supplied business category is <strong>construction material wholesaler</strong>. The website does not add unverified claims about years in business, certifications, delivery coverage, warranties or stock levels.</p><div className="info-list"><div><MapPin size={18} /><span><strong>Location</strong>{settings.address}</span></div><div><Phone size={18} /><span><strong>Contact</strong><a href={phoneHref(settings)}>{settings.phoneDisplay}</a></span></div></div><div className="button-row"><a className="button button-primary" href={directionsHref(settings)} target="_blank" rel="noreferrer">Get directions <ArrowRight size={16} /></a><Link className="button button-secondary" to="/contact">Contact us</Link></div></div></div></section>
      <section className="section section-tinted"><div className="container"><div className="section-heading split-heading"><div><p className="eyebrow">WHO THE WEBSITE IS FOR</p><h2>Trade buyers and project teams.</h2></div><p>These are intended audiences for the website, not a claim about confirmed existing customers.</p></div><div className="audience-grid">{audiences.map((audience, index) => <div key={audience}><span>{String(index + 1).padStart(2, '0')}</span>{index % 3 === 0 ? <HardHat size={21} /> : <Users size={21} />}<h3>{audience}</h3></div>)}</div></div></section>
      <section className="section"><div className="container narrow-container"><div className="section-heading"><p className="eyebrow">VERIFIED VS. TO CONFIRM</p><h2>Clear information, clear next steps.</h2></div><div className="verification-grid"><div className="verification-card verified"><CheckCircle2 size={22} /><h3>Supplied &amp; used</h3><ul><li>Business name and category</li><li>Physical address and telephone number</li><li>Listed operating hours, with a disclaimer</li><li>Customer audiences for website planning</li></ul></div><div className="verification-card"><span className="confirm-icon">!</span><h3>Requires owner confirmation</h3><ul><li>Current stock, prices and product specifications</li><li>WhatsApp enablement of the supplied number</li><li>Current accuracy of the supplied premises image</li><li>Delivery areas, payment terms, warranties and registrations</li></ul></div></div><div className="inline-cta"><div><h3>Looking for a material?</h3><p>Explore categories or send the requirement for review.</p></div><Link className="button button-primary" to="/products">Browse products <ArrowRight size={16} /></Link></div></div></section>
    </>
  );
}
