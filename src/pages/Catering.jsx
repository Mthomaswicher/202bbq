import '../styles/catering.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PHONE, PHONE_HREF, PLAN_RULE, TESTIMONIALS } from '../data/menu.js';
import { resolveEndpoint, submitToFormspree } from '../lib/formspree.js';
import { TEMPORARILY_CLOSED } from '../data/status.js';
import ClosedNotice from '../components/ClosedNotice.jsx';

// Radio options mirror the "What we do" cards word for word so nobody has to
// translate between the pitch and the form.
const SERVICES = [
  { value: 'Drop-Off', line: 'We drop trays and set up. You serve.' },
  { value: 'Buffet Setup', line: 'Trays, chafers, and serving gear, set up on-site.' },
  { value: 'Full-Service / On-Site Smoking', line: 'We cook, serve, and clean up.' },
];

const BUDGETS = ['Under $500', '$500–$1,000', '$1,000–$2,500', '$2,500+', 'Not sure yet'];

const FIELD_ORDER = ['date', 'guests', 'venue', 'service', 'fname', 'lname', 'email', 'phone'];

const FIELD_IDS = {
  date: 'catering-date',
  guests: 'catering-guests',
  venue: 'catering-venue',
  service: 'catering-service',
  fname: 'catering-fname',
  lname: 'catering-lname',
  email: 'catering-email',
  phone: 'catering-phone',
};

const EMPTY = {
  date: '', guests: '', venue: '', service: '', budget: '',
  fname: '', lname: '', email: '', phone: '', notes: '',
};

function validateField(name, value, today) {
  const v = value.trim();
  switch (name) {
    case 'date':
      if (!v) return 'Enter your event date.';
      if (v < today) return 'Event date must be today or later.';
      return '';
    case 'guests':
      if (!v) return 'Enter your guest count.';
      if (!/^\d{1,4}$/.test(v) || Number(v) < 1) return 'Enter guests as a number, like 40.';
      return '';
    case 'venue':
      return v ? '' : 'Enter an address, venue name, or neighborhood.';
    case 'service':
      return v ? '' : 'Select a service type.';
    case 'fname':
      return v ? '' : 'Enter your first name.';
    case 'lname':
      return v ? '' : 'Enter your last name.';
    case 'email':
      if (!v) return 'Enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter an email in a format like name@example.com.';
      return '';
    case 'phone':
      if (!v) return 'Enter your phone number.';
      if (!/^[\d\s().+\-]{7,}$/.test(v)) return 'Enter a phone number, like 202-555-0100.';
      return '';
    default:
      return '';
  }
}

// Formspree's failure messages include the phone number as plain text; make it
// tappable wherever it appears.
function withTelLink(text) {
  const i = text.indexOf(PHONE);
  if (i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <a href={PHONE_HREF}>{PHONE}</a>
      {text.slice(i + PHONE.length)}
    </>
  );
}

function TextField({
  id, label, hint, error, type = 'text', value, onChange, onBlur,
  autoComplete, inputMode, min, maxLength, narrow, className = '',
}) {
  const hintId = hint ? `${id}-hint` : null;
  const errId = error ? `${id}-error` : null;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field${narrow ? ' field--narrow' : ''}${error ? ' field--error' : ''} ${className}`.trim()}>
      <label className="field__label" htmlFor={id}>{label}</label>
      {hint && <p className="field__hint" id={hintId}>{hint}</p>}
      {error && <p className="field__error" id={errId}>{error}</p>}
      <input
        className="field__input"
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onBlur}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        autoComplete={autoComplete}
        inputMode={inputMode}
        min={min}
        maxLength={maxLength}
      />
    </div>
  );
}

export default function Catering() {
  if (TEMPORARILY_CLOSED) {
    return (
      <ClosedNotice heading="Catering requests are paused">
        <p>
          We&apos;re temporarily closed and aren&apos;t booking catering for now.
          The quote form will come back when we reopen.
        </p>
      </ClosedNotice>
    );
  }
  return <CateringOpen />;
}

function CateringOpen() {
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [status, setStatus] = useState('');

  const summaryRef = useRef(null);
  const successRef = useRef(null);
  const [focusTarget, setFocusTarget] = useState('');

  // Focus after React commits the new DOM — a requestAnimationFrame at submit
  // time can run before the summary exists.
  useEffect(() => {
    if (!focusTarget) return;
    const el = focusTarget === 'success' ? successRef.current : summaryRef.current;
    el?.focus();
    setFocusTarget('');
  }, [focusTarget]);

  const today = useMemo(() => {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }, []);

  const quote = TESTIMONIALS[0];

  const setField = (name, val) => {
    setFields(f => ({ ...f, [name]: val }));
    if (touched[name] || attempted) {
      setErrors(e => ({ ...e, [name]: validateField(name, val, today) }));
    }
  };

  const blur = name => {
    setTouched(t => ({ ...t, [name]: true }));
    setErrors(e => ({ ...e, [name]: validateField(name, fields[name], today) }));
  };

  const summaryItems = FIELD_ORDER
    .filter(n => errors[n])
    .map(n => ({ id: FIELD_IDS[n], message: errors[n] }));

  const focusField = (ev, id) => {
    ev.preventDefault();
    document.getElementById(id)?.focus();
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (submitting) return;

    const newErrors = {};
    let bad = false;
    for (const n of FIELD_ORDER) {
      const err = validateField(n, fields[n], today);
      if (err) { newErrors[n] = err; bad = true; }
    }
    setErrors(newErrors);
    setAttempted(true);
    if (bad) {
      setSubmitError('');
      setFocusTarget('summary');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setStatus('Sending your request.');

    const payload = {
      _subject: `Catering request: ${fields.fname} ${fields.lname}, ${fields.guests} guests, ${fields.date}`,
      _replyto: fields.email,
      '--- EVENT ---': '---',
      'Event date': fields.date,
      Guests: fields.guests,
      'Venue / location': fields.venue,
      'Service type': fields.service,
      'Estimated budget': fields.budget || 'Not given',
      '--- CONTACT ---': '---',
      Name: `${fields.fname} ${fields.lname}`,
      Email: fields.email,
      Phone: fields.phone,
      '--- NOTES ---': '---',
      Notes: fields.notes.trim() || 'None',
      '--- META ---': '---',
      Submitted: new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }),
    };

    const endpoint = resolveEndpoint(
      import.meta.env.VITE_FORMSPREE_CATERING,
      import.meta.env.VITE_FORMSPREE_CONTACT,
      import.meta.env.VITE_FORMSPREE_ORDERS,
    );

    const result = await submitToFormspree(endpoint, payload);
    setSubmitting(false);

    if (!result.ok) {
      setStatus('There is a problem sending your request.');
      setSubmitError(result.error);
      setFocusTarget('summary');
      return;
    }

    setStatus("Request received. We'll get back to you within a day.");
    setSubmitted(true);
    setFocusTarget('success');
  };

  return (
    <>
      {/* ---- Header block ---- */}
      <section className="section">
        <div className="wrap catering-hero">
          <div>
            <p className="eyebrow">Washington, DC</p>
            <h1>Catering, from backyard to black tie</h1>
            <p className="catering-hero__sub">
              Full-service DC catering: drop-off trays, buffet setup, or on-site
              smoking, sized to your guest list.
            </p>
            <p className="catering-hero__phone">
              Rather talk it through? Call <a href={PHONE_HREF}>{PHONE}</a>. Same-day answers.
            </p>
          </div>
          <figure className="card catering-quote">
            <p className="catering-quote__stars" aria-hidden="true">{'★'.repeat(quote.stars)}</p>
            <p className="visually-hidden">Rated {quote.stars} out of 5 stars</p>
            <blockquote>
              <p>{quote.quote}</p>
            </blockquote>
            <figcaption>{quote.author} · {quote.location}</figcaption>
          </figure>
        </div>
      </section>

      <div className="wrap"><div className="flag-divider" aria-hidden="true" /></div>

      {/* ---- What we do ---- */}
      <section className="section section--tight">
        <div className="wrap">
          <p className="eyebrow">What we do</p>
          <h2>Pick how much we handle</h2>
          <div className="catering-services">
            <article className="card catering-service-card">
              <h3>Drop-Off</h3>
              <p>Hot trays dropped at your venue and set where you want them. You handle the serving.</p>
            </article>
            <article className="card catering-service-card catering-service-card--lead">
              <span className="catering-service-card__star" aria-hidden="true">★</span>
              <h3>Buffet Setup</h3>
              <p>We build the buffet line with trays, chafers, and serving gear, ready before your first guest arrives.</p>
            </article>
            <article className="card catering-service-card">
              <h3>Full-Service / On-Site Smoking</h3>
              <p>The smoker comes to you. We cook and serve on-site, then clean up before we leave.</p>
            </article>
          </div>
        </div>
      </section>

      <div className="wrap"><div className="flag-divider" aria-hidden="true" /></div>

      {/* ---- The form ---- */}
      <section className="section section--tight">
        <div className="wrap">
          <p className="eyebrow">Request a quote</p>
          <h2>Tell us about your event</h2>
          <p className="catering-form-intro">
            Give us the date and the headcount and we'll come back with a menu
            and a number, usually within a day.
          </p>

          <p className="visually-hidden" role="status" aria-live="polite">{status}</p>

          {submitted ? (
            <div className="card catering-success" ref={successRef} tabIndex={-1}>
              <h2>Request received</h2>
              <p>We'll get back to you within a day. For weekend events, sooner.</p>
              <p>Need an answer today? Call <a href={PHONE_HREF}>{PHONE}</a>.</p>
            </div>
          ) : (
            <form className="catering-form" onSubmit={handleSubmit} noValidate>
              {(submitError || summaryItems.length > 0) && (
                <div className="error-summary" ref={summaryRef} tabIndex={-1}>
                  <div role="alert">
                    <h2>There is a problem</h2>
                    {submitError ? (
                      <>
                        <p>{withTelLink(submitError)}</p>
                        {!submitError.includes(PHONE) && (
                          <p>Or call <a href={PHONE_HREF}>{PHONE}</a> and we'll take the details over the phone.</p>
                        )}
                      </>
                    ) : (
                      <ul className="star-list">
                        {summaryItems.map(({ id, message }) => (
                          <li key={id}>
                            <a href={`#${id}`} onClick={ev => focusField(ev, id)}>{message}</a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              <TextField
                id={FIELD_IDS.date}
                className="catering-field--date"
                label="Event date"
                hint="We book up 2–3 weeks out for weekends."
                type="date"
                min={today}
                value={fields.date}
                onChange={v => setField('date', v)}
                onBlur={() => blur('date')}
                error={errors.date}
              />

              <TextField
                id={FIELD_IDS.guests}
                label="Number of guests"
                hint={PLAN_RULE}
                inputMode="numeric"
                narrow
                value={fields.guests}
                onChange={v => setField('guests', v)}
                onBlur={() => blur('guests')}
                error={errors.guests}
              />

              <TextField
                id={FIELD_IDS.venue}
                label="Venue / location"
                hint="Address, venue name, or neighborhood is fine."
                autoComplete="street-address"
                value={fields.venue}
                onChange={v => setField('venue', v)}
                onBlur={() => blur('venue')}
                error={errors.venue}
              />

              <fieldset
                className={`catering-fieldset${errors.service ? ' catering-fieldset--error' : ''}`}
                aria-describedby={errors.service ? 'catering-service-error' : undefined}
              >
                <legend>Service type</legend>
                {errors.service && (
                  <p className="field__error" id="catering-service-error">{errors.service}</p>
                )}
                <div className="catering-choices">
                  {SERVICES.map(({ value, line }, i) => (
                    <label className="choice" key={value}>
                      <input
                        type="radio"
                        name="catering-service"
                        id={i === 0 ? FIELD_IDS.service : undefined}
                        value={value}
                        checked={fields.service === value}
                        onChange={() => setField('service', value)}
                      />
                      <span>
                        <span className="catering-choice__name">{value}</span>
                        <span className="catering-choice__hint">{line}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="field catering-field--budget">
                <label className="field__label" htmlFor="catering-budget">Estimated budget (optional)</label>
                <select
                  className="field__select"
                  id="catering-budget"
                  name="catering-budget"
                  value={fields.budget}
                  onChange={e => setField('budget', e.target.value)}
                >
                  <option value="">Choose a range</option>
                  {BUDGETS.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              <div className="catering-form__row">
                <TextField
                  id={FIELD_IDS.fname}
                  label="First name"
                  autoComplete="given-name"
                  value={fields.fname}
                  onChange={v => setField('fname', v)}
                  onBlur={() => blur('fname')}
                  error={errors.fname}
                />
                <TextField
                  id={FIELD_IDS.lname}
                  label="Last name"
                  autoComplete="family-name"
                  value={fields.lname}
                  onChange={v => setField('lname', v)}
                  onBlur={() => blur('lname')}
                  error={errors.lname}
                />
              </div>

              <TextField
                id={FIELD_IDS.email}
                label="Email"
                hint="We'll send your quote here."
                type="email"
                inputMode="email"
                autoComplete="email"
                value={fields.email}
                onChange={v => setField('email', v)}
                onBlur={() => blur('email')}
                error={errors.email}
              />

              <TextField
                id={FIELD_IDS.phone}
                label="Phone"
                hint="We'll call or text to confirm details."
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={fields.phone}
                onChange={v => setField('phone', v)}
                onBlur={() => blur('phone')}
                error={errors.phone}
              />

              <div className="field">
                <label className="field__label" htmlFor="catering-notes">
                  Menu ideas, dietary needs, timing, anything else? (optional)
                </label>
                <textarea
                  className="field__textarea"
                  id="catering-notes"
                  name="catering-notes"
                  maxLength={800}
                  value={fields.notes}
                  onChange={e => setField('notes', e.target.value)}
                />
              </div>

              <div className="catering-submit-row">
                <button type="submit" className="btn btn--primary">Send quote request</button>
                {submitting && <p className="catering-sending">Sending your request.</p>}
              </div>
            </form>
          )}
        </div>
      </section>

      {/* ---- Closing strip ---- */}
      <section className="surface-dark section--tight catering-close">
        <div className="wrap catering-close__inner">
          <h2>Feeding a crowd this weekend instead?</h2>
          <Link className="btn btn--primary" to="/order">Order trays</Link>
        </div>
      </section>
    </>
  );
}
