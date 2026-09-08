import { useState } from 'react';
import { SHIPPING_PRODUCTS } from '../../data/menu.js';
import PriceLine from '../PriceLine.jsx';

// Oxtail Softballs pay in full through the existing Stripe payment links.
// They never touch the cart or the deposit flow.
export default function ShipsNationwide() {
  const product = SHIPPING_PRODUCTS[0];
  const [flavor, setFlavor] = useState(product.flavors[0]);

  return (
    <section id="oxtails" className="order-section" aria-labelledby="oxtails-heading">
      <hr className="flag-divider" aria-hidden="true" />
      <h2 id="oxtails-heading">Ships nationwide</h2>
      <h3 className="order-card__name">{product.name}</h3>
      <p>{product.desc}</p>

      <div className="field order-ship__flavor">
        <label className="field__label" htmlFor="oxtail-flavor">Flavor</label>
        <select
          id="oxtail-flavor"
          className="field__select"
          value={flavor}
          onChange={e => setFlavor(e.target.value)}
        >
          {product.flavors.map(f => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      <div className="order-packs">
        {product.packs.map(pack => (
          <div className="card order-pack" key={pack.id}>
            <p className="order-pack__label">{pack.label}</p>
            {pack.tag && (
              <p className="order-pack__tag">
                <span aria-hidden="true">★</span> {pack.tag}
              </p>
            )}
            <PriceLine amount={pack.price} serves={pack.serves} />
            <a
              className="btn btn--primary order-pack__buy"
              href={pack.stripeLink}
              target="_blank"
              rel="noreferrer"
            >
              Buy now · ships frozen
            </a>
          </div>
        ))}
      </div>
      <p className="order-ship__note">Paid in full at checkout. Ships frozen nationwide in an insulated box.</p>
    </section>
  );
}
