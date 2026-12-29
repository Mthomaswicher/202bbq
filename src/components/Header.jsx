import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { PHONE, PHONE_HREF } from '../data/menu.js';
import { useCart } from '../context/CartContext.jsx';
import { TEMPORARILY_CLOSED } from '../data/status.js';

const NAV = [
  { to: '/order', label: 'Menu & Ordering' },
  { to: '/catering', label: 'Catering' },
  { to: '/events', label: 'Events' },
];

// The header rides the page's polarity: dark on marketing routes, light on ordering.
export default function Header() {
  const { pathname } = useLocation();
  const { cartCount, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const dark = pathname === '/' || pathname.startsWith('/events');

  return (
    <header className={`site-header ${dark ? 'surface-dark site-header--dark' : 'site-header--light'}`}>
      <div className="site-header__inner">
        <Link to="/" className="site-header__brand" onClick={() => setMenuOpen(false)}>
          <img src="/logo.png" alt="" width="40" height="40" />
          <span className="site-header__wordmark">202BBQ</span>
        </Link>

        <nav className={`site-header__nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main">
          {NAV.map(({ to, label }) => (
            <NavLink key={to} to={to} onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `site-header__link ${isActive ? 'is-active' : ''}`}>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="site-header__actions">
          <a className="site-header__phone" href={PHONE_HREF} aria-label={`Call 202BBQ at ${PHONE}`}>
            <span aria-hidden="true">☎</span>
            <span className="site-header__phone-num">{PHONE}</span>
          </a>
          {pathname.startsWith('/order') && !TEMPORARILY_CLOSED && (
            <button type="button" className="btn btn--primary site-header__cart" onClick={openCart}>
              Cart{cartCount > 0 ? ` (${cartCount})` : ''}
            </button>
          )}
          <button
            type="button"
            className="site-header__burger"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen(o => !o)}
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
