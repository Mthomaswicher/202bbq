import { Link } from 'react-router-dom';
import { PHONE, PHONE_HREF, INSTAGRAM } from '../data/menu.js';
import { TEMPORARILY_CLOSED } from '../data/status.js';

// The footer is the committed move made literal: the DC flag's statutory
// 3:2:1:2:2 stack (DC Code §1-151) rendered as layout bands.
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__band site-footer__band--chief">
        <div className="site-footer__cols">
          <div>
            <p className="site-footer__wordmark">202BBQ</p>
            <p className="site-footer__tag">Where the grill meets the Hill. Washington, DC.</p>
          </div>
          <nav aria-label="Footer">
            <Link to="/order">Menu &amp; Ordering</Link>
            <Link to="/catering">Catering</Link>
            <Link to="/events">Events</Link>
          </nav>
          <div>
            <a href={PHONE_HREF}>{PHONE}</a>
            <a href={INSTAGRAM} target="_blank" rel="noreferrer">@202_bbq on Instagram</a>
            <p className="site-footer__hours">
              {TEMPORARILY_CLOSED ? 'Temporarily closed' : <>Order Mon–Thu · Pickup &amp; delivery Fri–Sun</>}
            </p>
          </div>
        </div>
      </div>
      <div className="site-footer__band site-footer__band--red" aria-hidden="true" />
      <div className="site-footer__band site-footer__band--gap" aria-hidden="true" />
      <div className="site-footer__band site-footer__band--red" aria-hidden="true" />
      <div className="site-footer__band site-footer__band--base">
        <p>© {new Date().getFullYear()} 202BBQ LLC · Fully licensed &amp; insured · Smoked in Washington, DC</p>
      </div>
    </footer>
  );
}
