import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { api, phoneHref, whatsappHref } from '../lib/api.js';
import { useBusiness } from '../App.jsx';

const emptyItem = (product) => ({ productId: product?.id || '', reference: product?.reference || '', name: product?.name || '', quantity: '', specifications: '' });

export default function EnquiryForm({ mode = 'quote', products = [], initialProduct = null, compact = false }) {
  const { settings } = useBusiness();
  const [items, setItems] = useState(initialProduct ? [emptyItem(initialProduct)] : []);
  const [picker, setPicker] = useState('');
  const [fields, setFields] = useState({ name: '', company: '', phone: '', email: '', message: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  useEffect(() => { if (initialProduct && !items.some((item) => item.productId === initialProduct.id)) setItems((current) => [...current, emptyItem(initialProduct)]); }, [initialProduct?.id]);
  const selectedProduct = useMemo(() => products.find((product) => product.id === picker), [products, picker]);
  function addItem() {
    if (!selectedProduct || items.some((item) => item.productId === selectedProduct.id)) return;
    setItems((current) => [...current, emptyItem(selectedProduct)]);
    setPicker('');
  }
  function updateItem(index, key, value) { setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item)); }
  function updateField(key, value) { setFields((current) => ({ ...current, [key]: value })); }
  async function submit(event) {
    event.preventDefault();
    setStatus({ type: '', message: '' });
    setSubmitting(true);
    try {
      const result = await api('/api/enquiries', { method: 'POST', body: { ...fields, type: mode, items: mode === 'contact' ? [] : items } });
      setConfirmation(result);
      setStatus({ type: 'success', message: result.message });
    } catch (error) { setStatus({ type: 'error', message: error.message }); }
    finally { setSubmitting(false); }
  }
  if (confirmation) return (
    <div className="form-confirmation" role="status">
      <CheckCircle2 size={32} />
      <p className="eyebrow">Enquiry received</p>
      <h3>Thank you, {fields.name.split(' ')[0]}.</h3>
      <p>{confirmation.message}</p>
      <div className="reference-box"><span>Your reference</span><strong>{confirmation.reference}</strong></div>
      <p className="form-fine">Keep this reference for your records. No binding quotation has been generated.</p>
      <div className="button-row"><a className="button button-primary" href={phoneHref(settings)}>Call the business</a><a className="button button-secondary" href={whatsappHref(settings, `Hello, I submitted enquiry ${confirmation.reference}.`)} target="_blank" rel="noreferrer">WhatsApp enquiry</a></div>
      <button className="text-link button-reset" onClick={() => { setConfirmation(null); setItems(initialProduct ? [emptyItem(initialProduct)] : []); setFields({ name: '', company: '', phone: '', email: '', message: '' }); }}>Send another enquiry</button>
    </div>
  );
  return (
    <form className={`enquiry-form ${compact ? 'enquiry-form-compact' : ''}`} onSubmit={submit}>
      {mode !== 'contact' && (
        <div className="form-section">
          <div className="form-section-heading"><span>01</span><div><h3>Materials &amp; requirements</h3><p>Add one or more products. Quantities and specifications can be approximate at this stage.</p></div></div>
          {initialProduct && mode === 'product' ? <div className="selected-product-fixed"><strong>{initialProduct.name}</strong><span>{initialProduct.reference} · {initialProduct.example ? 'Example catalogue entry' : 'Product enquiry'}</span></div> : (
            <div className="product-picker-row"><label className="sr-only" htmlFor={`product-picker-${mode}`}>Choose a product</label><select id={`product-picker-${mode}`} value={picker} onChange={(event) => setPicker(event.target.value)}><option value="">Choose a product or material type…</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name}{product.example ? ' (example)' : ''}</option>)}</select><button className="button button-secondary" type="button" onClick={addItem} disabled={!selectedProduct || items.some((item) => item.productId === selectedProduct.id)}><Plus size={16} /> Add</button></div>
          )}
          {items.length > 0 && <div className="selected-items">{items.map((item, index) => <div className="selected-item" key={`${item.productId}-${index}`}><div className="selected-item-heading"><strong>{item.name || 'Selected material'}</strong><button type="button" className="icon-button" onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${item.name}`}><Trash2 size={16} /></button></div><div className="form-grid form-grid-two"><label>Required quantity<input value={item.quantity} onChange={(event) => updateItem(index, 'quantity', event.target.value)} placeholder="e.g. 20 lengths" maxLength={80} /></label><label>Product reference<input value={item.reference} readOnly aria-readonly="true" /></label></div><label>Technical specifications or notes<textarea value={item.specifications} onChange={(event) => updateItem(index, 'specifications', event.target.value)} placeholder="Diameter, material, length, standard or other details" rows={2} maxLength={1200} /></label></div>)}</div>}
          {mode === 'quote' && items.length === 0 && <p className="form-fine">You can also describe a general material requirement in the project notes below.</p>}
        </div>
      )}
      <div className="form-section">
        <div className="form-section-heading"><span>{mode === 'contact' ? '01' : '02'}</span><div><h3>{mode === 'contact' ? 'How can we help?' : 'Your details'}</h3><p>Only the information needed to respond to your enquiry is requested.</p></div></div>
        <div className="form-grid form-grid-two">
          <label>Your name <span aria-hidden="true">*</span><input required value={fields.name} onChange={(event) => updateField('name', event.target.value)} autoComplete="name" maxLength={120} /></label>
          <label>Company or business<input value={fields.company} onChange={(event) => updateField('company', event.target.value)} autoComplete="organization" maxLength={160} /></label>
          <label>Phone number<input type="tel" value={fields.phone} onChange={(event) => updateField('phone', event.target.value)} autoComplete="tel" maxLength={60} placeholder="So we can call you" /></label>
          <label>Email address<input type="email" value={fields.email} onChange={(event) => updateField('email', event.target.value)} autoComplete="email" maxLength={160} placeholder="So we can email you" /></label>
        </div>
        <p className="form-fine">Please provide a phone number or an email address. Do not submit sensitive financial information.</p>
        <label>{mode === 'contact' ? 'Your message' : 'Project or requirement notes'}<textarea required={mode === 'contact'} value={fields.message} onChange={(event) => updateField('message', event.target.value)} rows={compact ? 3 : 4} maxLength={3000} placeholder={mode === 'contact' ? 'Tell us how we can help…' : 'Tell us about the project, required specifications or any other details…'} /></label>
      </div>
      {status.message && <div className={`form-alert form-alert-${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>{status.message}</div>}
      <div className="form-submit-row"><button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Sending enquiry…' : mode === 'quote' ? 'Submit quotation request' : mode === 'contact' ? 'Send message' : 'Submit product enquiry'}</button><span>By submitting, you agree to our <Link to="/privacy">privacy policy</Link>.</span></div>
    </form>
  );
}

