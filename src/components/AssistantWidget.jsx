import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageCircle, Send, X } from 'lucide-react';
import { api } from '../lib/api.js';

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([{ from: 'assistant', text: 'Hello. I can help with product categories, quotation requests, contact details or finding the Kya Sand location.' }]);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  useEffect(() => { if (open) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [messages, open]);
  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus();
    const onKeyDown = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);
  async function send(event) {
    event?.preventDefault();
    const message = input.trim();
    if (!message || loading) return;
    setMessages((current) => [...current, { from: 'user', text: message }]);
    setInput('');
    setLoading(true);
    try {
      const result = await api('/api/assistant', { method: 'POST', body: { message } });
      setMessages((current) => [...current, { from: 'assistant', text: result.reply, link: result.link }]);
    } catch (error) {
      setMessages((current) => [...current, { from: 'assistant', text: error.message || 'Please try again or call the business.' }]);
    } finally { setLoading(false); }
  }
  return (
    <div className={`assistant ${open ? 'assistant-open' : ''}`}>
      {open && (
        <section className="assistant-panel" role="dialog" aria-label="NR guided website assistant">
          <div className="assistant-heading"><div><span className="assistant-avatar">NR</span><div><strong>NR Assistant</strong><small>Guided website help</small></div></div><button className="icon-button" onClick={() => setOpen(false)} aria-label="Close assistant"><X size={18} /></button></div>
          <div className="assistant-note">Stock, prices and delivery are confirmed by the business.</div>
          <div className="assistant-messages" aria-live="polite">
            {messages.map((message, index) => <div key={index} className={`message message-${message.from}`}>{message.text}{message.link && <Link to={message.link} onClick={() => setOpen(false)}>Open related page <ArrowUpRight size={13} /></Link>}</div>)}
            {loading && <div className="message message-assistant message-loading">Checking the website guide…</div>}
            <div ref={endRef} />
          </div>
          <div className="assistant-quick"><button onClick={() => setInput('How do I request a quote?')}>Request a quote</button><button onClick={() => setInput('Where are you located?')}>Find the business</button></div>
          <form className="assistant-form" onSubmit={send}><label className="sr-only" htmlFor="assistant-message">Your question</label><input ref={inputRef} id="assistant-message" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about materials or contact…" maxLength={500} /><button className="icon-button" type="submit" aria-label="Send question" disabled={loading || !input.trim()}><Send size={17} /></button></form>
        </section>
      )}
      <button className="assistant-trigger" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close NR Assistant' : 'Open NR Assistant'}>{open ? <X size={21} /> : <MessageCircle size={21} />}<span>NR Assistant</span></button>
    </div>
  );
}
