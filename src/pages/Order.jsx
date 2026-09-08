import '../styles/order.css';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MENU, MENU_CATEGORIES, PLAN_RULE, PHONE, PHONE_HREF } from '../data/menu.js';
import { useCart } from '../context/CartContext.jsx';
import PriceLine from '../components/PriceLine.jsx';
import CategoryTabs from '../components/order/CategoryTabs.jsx';
import MenuCard from '../components/order/MenuCard.jsx';
import ShipsNationwide from '../components/order/ShipsNationwide.jsx';
import CartPanel from '../components/order/CartPanel.jsx';
import {
  createDepositSession, readPendingDeposit, clearPendingDeposit, savePendingDeposit,
} from '../lib/checkout.js';

const CART_KEY = '202bbq.cart';

// Truthful and calm: the window is a fact of the smoker schedule, not urgency.
function statusChip() {
  const day = new Intl.DateTimeFormat('en-US', {
    weekday: 'short', timeZone: 'America/New_York',
  }).format(new Date());
  const open = day === 'Mon' || day === 'Tue' || day === 'Wed' || day === 'Thu';
  return open ? 'Orders open · closes Thursday night' : 'Orders open for next weekend';
}

export default function Order() {
  const { cart, cartCount, cartTotal, addToCart, clearCart, openCart, cartOpen } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const [banner, setBanner] = useState(null); // 'success' | 'cancel'
  const [retryStatus, setRetryStatus] = useState('');
  const bannerRef = useRef(null);
  const booted = useRef(false);
  const retryBusy = useRef(false);

  // Handle the Stripe round trip first, then rehydrate the cart from
  // sessionStorage so the redirect didn't eat it.
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    const flag = searchParams.get('deposit');
    if (flag === 'success') {
      clearCart();
      clearPendingDeposit();
      try { sessionStorage.removeItem(CART_KEY); } catch { /* private mode */ }
      setBanner('success');
    } else {
      try {
        const raw = sessionStorage.getItem(CART_KEY);
        if (raw && cartCount === 0) {
          const saved = JSON.parse(raw);
          for (const en of Object.values(saved || {})) {
            if (en && en.item && en.size && en.qty > 0) {
              addToCart(en.item, en.size, {
                qty: en.qty, type: en.type, flavor: en.flavor,
                stripeLink: en.stripeLink, price: en.price,
              });
            }
          }
        }
      } catch { /* corrupted saved cart; start clean */ }
      if (flag === 'cancel') setBanner('cancel');
    }
    if (flag) setSearchParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!booted.current) return;
    try { sessionStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* private mode */ }
  }, [cart]);

  useEffect(() => {
    if (banner) bannerRef.current?.focus();
  }, [banner]);

  async function retryDeposit() {
    if (retryBusy.current) return;
    retryBusy.current = true;
    setRetryStatus('Opening secure payment…');
    const pending = readPendingDeposit();
    const subtotal = pending?.subtotal ?? cartTotal;
    if (!subtotal) {
      setRetryStatus(
        <>We couldn't find that order here. Call <a href={PHONE_HREF}>{PHONE}</a> and we'll sort it out.</>
      );
      retryBusy.current = false;
      return;
    }
    const session = await createDepositSession({
      subtotal,
      orderRef: pending?.orderRef ?? undefined,
      email: pending?.email ?? '',
    });
    if (session.url) {
      savePendingDeposit({ subtotal, email: pending?.email ?? '', orderRef: session.orderRef });
      window.location.assign(session.url);
      return;
    }
    setRetryStatus(
      <>We can't take card payments right now. Call <a href={PHONE_HREF}>{PHONE}</a> and we'll take the deposit over the phone.</>
    );
    retryBusy.current = false;
  }

  return (
    <div className="order-page">
      {banner === 'success' && (
        <div className="order-banner order-banner--success" role="status" tabIndex={-1} ref={bannerRef}>
          <div className="wrap">
            <p className="order-banner__title">
              <span className="order-banner__star" aria-hidden="true">★</span> Deposit received.
            </p>
            <p className="order-banner__body">
              You're on the smoker for this weekend. We'll call to confirm your window.
            </p>
          </div>
        </div>
      )}
      {banner === 'cancel' && (
        <div className="order-banner order-banner--warn" role="alert" tabIndex={-1} ref={bannerRef}>
          <div className="wrap">
            <p className="order-banner__title">Deposit not completed. Your order isn't locked in yet.</p>
            <p className="order-banner__body">Your trays are still in the cart. Pay the deposit to lock them in.</p>
            <button type="button" className="btn btn--primary" onClick={retryDeposit}>
              Pay deposit
            </button>
            <p className="order-status" role="status">{retryStatus}</p>
          </div>
        </div>
      )}

      <header className="order-head wrap">
        <div className="order-head__row">
          <h1>Order for the weekend</h1>
          <p className="order-chip">{statusChip()}</p>
        </div>
        <p className="order-head__line">
          Order Monday–Thursday. Pickup or DMV delivery Saturday &amp; Sunday. {PLAN_RULE}{' '}
          Or call <a href={PHONE_HREF}>{PHONE}</a> and we'll take your order.
        </p>
      </header>

      <CategoryTabs />

      <div className="wrap order-layout">
        <div className="order-menu">
          {MENU_CATEGORIES.map(cat => (
            <section key={cat.key} id={cat.key} className="order-section" aria-labelledby={`${cat.key}-heading`}>
              <hr className="flag-divider" aria-hidden="true" />
              <h2 id={`${cat.key}-heading`}>{cat.label}</h2>
              <div className="order-grid">
                {MENU[cat.key].map(item => (
                  <MenuCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}
          <ShipsNationwide />
        </div>
        <CartPanel />
      </div>

      {cartCount > 0 && !cartOpen && (
        <button type="button" id="order-bar" className="order-bar" onClick={openCart}>
          <span>Cart · {cartCount} {cartCount === 1 ? 'item' : 'items'}</span>
          <PriceLine as="span" amount={cartTotal} deposit />
        </button>
      )}
    </div>
  );
}
