import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { SERVES, PHONE_HREF } from '../../data/menu.js';
import PriceLine from '../PriceLine.jsx';

// Menu card, Porter Road framing: name / descriptor / price with headcount.
// Photo variant when we have the shot; otherwise the deliberate typographic
// treatment — name set large in the display face over a single flag star.
export default function MenuCard({ item }) {
  const { cart, addToCart } = useCart();
  const { addToast } = useToast();
  const isMp = item.full === 'MP';

  const sizes = [];
  if (!isMp) {
    if (item.unit) {
      sizes.push({
        size: 'each', amount: item.full, unit: item.unit, serves: item.serves,
        verb: 'Add a steak', noun: 'steak',
      });
    } else {
      if (typeof item.full === 'number') {
        sizes.push({ size: 'full', amount: item.full, serves: SERVES.full, verb: 'Add full tray', noun: 'full tray' });
      }
      if (typeof item.half === 'number') {
        sizes.push({ size: 'half', amount: item.half, serves: SERVES.half, verb: 'Add half tray', noun: 'half tray' });
      }
    }
  }

  const add = s => {
    addToCart(item, s.size);
    addToast(`Added ${item.name} · ${s.noun}`);
  };

  return (
    <article className="card order-card">
      {item.photo ? (
        <img className="order-card__photo" src={item.photo} alt="" loading="lazy" decoding="async" />
      ) : (
        <div className="order-card__type">
          <span className="order-card__typestar" aria-hidden="true">★</span>
          <h3 className="order-card__name order-card__name--poster">{item.name}</h3>
        </div>
      )}
      <div className="order-card__body">
        {item.photo && <h3 className="order-card__name">{item.name}</h3>}
        <p className="order-card__desc">{item.desc}</p>
        <div className="order-card__sizes">
          {isMp ? (
            <div className="order-card__size">
              <PriceLine amount="MP" />
              <a className="btn btn--secondary order-card__add" href={PHONE_HREF}>Call to quote</a>
            </div>
          ) : (
            sizes.map(s => {
              const inCart = cart[`${item.id}::${s.size}`]?.qty || 0;
              return (
                <div className="order-card__size" key={s.size}>
                  <PriceLine amount={s.amount} serves={s.serves} unit={s.unit} deposit />
                  <button
                    type="button"
                    className="btn btn--secondary order-card__add"
                    onClick={() => add(s)}
                  >
                    {inCart > 0 ? `Add another · ${inCart} in cart` : s.verb}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </article>
  );
}
