import { useEffect, useRef, useState } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { depositOf, fmtUSD, PLAN_RULE, SERVES } from '../../data/menu.js';
import { track } from '../../lib/analytics.js';
import PriceLine from '../PriceLine.jsx';
import Checkout from './Checkout.jsx';

// Sweetgreen web pattern: a persistent right panel with the CTA pinned at the
// top (DoorDash). On mobile the same element becomes a full-screen sheet, so
// the deposit CTA never leaves the viewport once the cart has items.

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const apply = () => setMatches(mq.matches);
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [query]);
  return matches;
}

const sizeNoun = entry =>
  entry.size === 'full' ? 'full tray'
    : entry.size === 'half' ? 'half tray'
      : entry.item?.unit === 'per steak' ? 'steak' : 'each';

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

export default function CartPanel() {
  const {
    cart, cartCount, cartTotal, adjustQty, removeFromCart,
    cartOpen, cartInitialStep, closeCart,
  } = useCart();
  const [mode, setMode] = useState('cart'); // 'cart' | 'checkout'
  const isMobile = useMediaQuery('(max-width: 1020px)');
  const headingRef = useRef(null);
  const panelRef = useRef(null);
  const beganCheckout = useRef(false);
  const wasOpen = useRef(false);

  const entries = Object.entries(cart);
  const empty = cartCount === 0;

  // Mobile sheet behavior: focus, scroll lock, Escape, and a Tab trap so the
  // dialog earns its aria-modal — without it, Tab walks the obscured page
  // behind the sheet. On desktop the panel is already on screen, so an
  // "open cart" just focuses it.
  useEffect(() => {
    if (cartOpen && isMobile) {
      headingRef.current?.focus();
      document.body.style.overflow = 'hidden';
      const onKey = e => {
        if (e.key === 'Escape') { closeCart(); return; }
        if (e.key !== 'Tab') return;
        const root = panelRef.current;
        if (!root) return;
        const focusables = Array.from(root.querySelectorAll(
          'a[href], button, input, select, textarea, [tabindex]'
        )).filter(el => !el.disabled && el.tabIndex !== -1 && el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        const inside = root.contains(active);
        if (e.shiftKey) {
          if (!inside || active === first) { e.preventDefault(); last.focus(); }
        } else if (!inside || active === last) {
          e.preventDefault(); first.focus();
        }
      };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKey);
      };
    }
    if (cartOpen && !isMobile) {
      headingRef.current?.focus();
      closeCart();
    }
    return undefined;
  }, [cartOpen, isMobile, closeCart]);

  // Return focus to the bottom bar when the sheet closes.
  useEffect(() => {
    if (wasOpen.current && !cartOpen && isMobile) {
      document.getElementById('order-bar')?.focus();
    }
    wasOpen.current = cartOpen;
  }, [cartOpen, isMobile]);

  // Header "Cart" can ask for the checkout view directly.
  useEffect(() => {
    if (cartOpen && cartInitialStep === 'checkout' && cartCount > 0) setMode('checkout');
  }, [cartOpen, cartInitialStep, cartCount]);

  // An emptied cart has nothing to check out.
  useEffect(() => {
    if (mode === 'checkout' && cartCount === 0) setMode('cart');
  }, [mode, cartCount]);

  const handleContinue = () => {
    if (empty) return;
    if (!beganCheckout.current) {
      beganCheckout.current = true;
      track('begin_checkout', {
        currency: 'USD',
        value: cartTotal,
        items: entries.map(([, en]) => ({
          item_id: en.item.id,
          item_name: en.item.name,
          item_variant: en.size,
          price: typeof en.price === 'number' ? en.price : 0,
          quantity: en.qty,
        })),
      });
    }
    setMode('checkout');
  };

  const dialog = cartOpen && isMobile;

  return (
    <aside
      ref={panelRef}
      className={`order-panel${cartOpen ? ' order-panel--open' : ''}`}
      aria-label="Your order"
      role={dialog ? 'dialog' : undefined}
      aria-modal={dialog ? 'true' : undefined}
    >
      <div className="order-panel__card card">
        <div className="order-panel__top">
          <h2 ref={headingRef} tabIndex={-1}>Your weekend order</h2>
          <button type="button" className="btn btn--quiet order-panel__close" onClick={closeCart}>
            Close
          </button>
        </div>
        <p className="order-panel__context">Pickup or DMV delivery · Sat–Sun</p>

        {mode === 'cart' && (
          <div className="order-panel__pinned">
            <button
              type="button"
              className="btn btn--primary order-panel__cta"
              aria-disabled={empty}
              aria-describedby={empty ? 'order-empty-hint' : undefined}
              onClick={handleContinue}
            >
              {empty ? 'Continue to checkout' : `Continue · ${fmtUSD(depositOf(cartTotal))} today`}
            </button>
            {empty && (
              <p id="order-empty-hint" className="order-panel__hint">
                Add trays from the menu to continue.
              </p>
            )}
          </div>
        )}

        <div className="order-panel__scroll" hidden={mode !== 'cart'}>
          {empty ? (
            <div className="order-empty">
              <p className="order-empty__lead">No trays yet.</p>
              <a
                href="#beef"
                className="order-empty__browse"
                onClick={() => { if (cartOpen) closeCart(); }}
              >
                Browse the menu
              </a>
              <p className="order-empty__rule">{PLAN_RULE}</p>
            </div>
          ) : (
            <>
              <ul className="order-lines">
                {entries.map(([key, en]) => {
                  const noun = sizeNoun(en);
                  return (
                    <li key={key} className="order-line">
                      <div className="order-line__head">
                        <span className="order-line__name">{en.item.name}</span>
                        <button
                          type="button"
                          className="btn btn--quiet order-line__remove"
                          aria-label={`Remove ${en.item.name} ${noun} from your order`}
                          onClick={() => removeFromCart(key)}
                        >
                          Remove
                        </button>
                      </div>
                      <span className="order-line__size">{cap(noun)}</span>
                      <div className="order-line__row">
                        <div className="order-qty">
                          <button
                            type="button"
                            className="btn btn--secondary order-qty__btn"
                            aria-label={`One fewer ${en.item.name} ${noun}`}
                            onClick={() => adjustQty(key, -1)}
                          >
                            <span aria-hidden="true">−</span>
                          </button>
                          <span className="order-qty__count" aria-live="polite">{en.qty}</span>
                          <button
                            type="button"
                            className="btn btn--secondary order-qty__btn"
                            aria-label={`One more ${en.item.name} ${noun}`}
                            onClick={() => adjustQty(key, 1)}
                          >
                            <span aria-hidden="true">+</span>
                          </button>
                        </div>
                        {typeof en.price === 'number' && (
                          <PriceLine
                            as="span"
                            amount={en.price * en.qty}
                            serves={en.size === 'full' ? SERVES.full : en.size === 'half' ? SERVES.half : en.item.serves}
                            deposit
                          />
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <hr className="flag-divider flag-divider--full order-rule" aria-hidden="true" />
              <div className="order-subtotal">
                <span className="order-subtotal__label">Subtotal</span>
                <PriceLine as="span" amount={cartTotal} deposit />
              </div>
              <p className="order-explainer">
                50% deposit locks in your order. The rest is settled at pickup or delivery.
              </p>
            </>
          )}
        </div>

        <div className="order-panel__scroll" hidden={mode !== 'checkout'}>
          <Checkout active={mode === 'checkout'} onBackToCart={() => setMode('cart')} />
        </div>
      </div>
    </aside>
  );
}
