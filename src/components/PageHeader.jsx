import React from 'react';

export default function PageHeader({ eyebrow, title, children, className = '' }) {
  return (
    <section className={`page-header ${className}`}>
      <div className="container page-header-inner">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
        </div>
        {children && <div className="page-header-copy">{children}</div>}
      </div>
    </section>
  );
}
