import { depositOf, fmtUSD } from '../data/menu.js';

// The content law: no naked prices. Every dollar figure carries its headcount
// and, when a deposit applies, its split. Render prices ONLY through this.
export default function PriceLine({ amount, serves, deposit = false, unit = null, as: Tag = 'p', className = '' }) {
  if (amount === 'MP') {
    return (
      <Tag className={`price-line ${className}`}>
        <span className="price-line__amount">Market price</span>
        <span className="price-line__meta">{serves ? `· ${serves} ` : ''}· call to quote</span>
      </Tag>
    );
  }
  const meta = [
    unit,
    serves,
    deposit ? `${fmtUSD(depositOf(amount))} today` : null,
  ].filter(Boolean).join(' · ');
  return (
    <Tag className={`price-line ${className}`}>
      <span className="price-line__amount">{fmtUSD(amount)}</span>
      {meta && <span className="price-line__meta">{meta}</span>}
    </Tag>
  );
}
