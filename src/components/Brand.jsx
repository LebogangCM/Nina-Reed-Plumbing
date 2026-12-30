import React from 'react';
import { Link } from 'react-router-dom';

export default function Brand({ light = false, compact = false }) {
  return (
    <Link to="/" className={`brand ${light ? 'brand-light' : ''} ${compact ? 'brand-compact' : ''}`} aria-label="Nina Reed Plumbing and Civils Supplies home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 42 42" fill="none"><path d="M9 32V10h6l12 13V10h6v22h-6L15 19v13H9Z" fill="currentColor"/><path d="M7 7h28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
      </span>
      <span className="brand-type"><strong>NINA REED</strong><small>PLUMBING &amp; CIVILS SUPPLIES</small></span>
    </Link>
  );
}
