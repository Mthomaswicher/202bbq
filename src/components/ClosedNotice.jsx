import { PHONE, PHONE_HREF, INSTAGRAM } from '../data/menu.js';

// Shutter page for /order and /catering while TEMPORARILY_CLOSED is on.
// Pattern: GOV.UK "service unavailable" — say what's happened, then what to
// do instead. No form, no buttons that lead nowhere.
export default function ClosedNotice({ heading, children }) {
  return (
    <section className="section closed-notice">
      <div className="wrap">
        <div className="card closed-notice__card">
          <p className="eyebrow">Temporarily closed</p>
          <h1>{heading}</h1>
          {children}
          <p>
            Follow <a href={INSTAGRAM} target="_blank" rel="noreferrer">@202_bbq on Instagram</a>.
            We&apos;ll post there the day the smoker&apos;s back on.
          </p>
          <p className="closed-notice__phone">
            Already paid a deposit or have a booking with us? Call{' '}
            <a href={PHONE_HREF}>{PHONE}</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
