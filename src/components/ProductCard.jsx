import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, MessageSquareText } from 'lucide-react';

export default function ProductCard({ product, categoryName }) {
  return (
    <article className="product-card">
      <Link to={`/products/${product.slug}`} className="product-image-link" aria-label={`View ${product.name}`}>
        <img src={product.image} alt={`Illustrative ${product.name}`} loading="lazy" />
        {product.example && <span className="example-badge">Example entry</span>}
      </Link>
      <div className="product-card-body">
        <div className="product-card-kicker">{categoryName || 'Material category'} {product.inventoryConfirmed ? '' : '· Availability to confirm'}</div>
        {product.inventoryConfirmed && product.price !== null && <div className="product-price">R {Number(product.price).toFixed(2)}</div>}
        {product.inventoryConfirmed && product.stock !== null && <div className="product-stock">{product.stock === 0 ? 'Currently out of stock' : `${product.stock} units listed`}</div>}
        <h3><Link to={`/products/${product.slug}`}>{product.name}</Link></h3>
        <p>{product.description}</p>
        <div className="product-card-actions">
          <Link className="text-link" to={`/products/${product.slug}`}>View details <ArrowRight size={15} /></Link>
          <Link className="button button-small button-secondary" to={`/quote?product=${product.slug}`}><FileText size={14} /> Quote</Link>
          <Link className="icon-button product-enquire" to={`/products/${product.slug}?enquire=1`} aria-label={`Enquire about ${product.name}`} title="Product enquiry"><MessageSquareText size={17} /></Link>
        </div>
      </div>
    </article>
  );
}
