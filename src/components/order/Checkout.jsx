import { useEffect, useMemo, useRef, useState } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import { depositOf, fmtUSD, PHONE, PHONE_HREF } from '../../data/menu.js';
import { resolveEndpoint, submitToFormspree } from '../../lib/formspree.js';
import {
  createDepositSession, newOrderRef, savePendingDeposit,
  readSubmittedOrder, saveSubmittedOrder, upcomingWeekendDates,
} from '../../lib/checkout.js';
import { track } from '../../lib/analytics.js';
import PriceLine from '../PriceLine.jsx';

// GOV.UK register: one topic per step, "Step N of 4" captions, error summary
// with links, check-your-answers review, no disabled submits, guest only.

const WINDOWS = ['Morning (10–12)', 'Midday (12–3)', 'Afternoon (3–6)'];
const STATES = [
  { value: 'DC', label: 'Washington, DC' },
  { value: 'MD', label: 'Maryland' },
  { value: 'VA', label: 'Virginia' },
];

const digitsOf = s => String(s || '').replace(/\D/g, '');

const sizeNoun = entry =>
  entry.size === 'full' ? 'full tray'
    : entry.size === 'half' ? 'half tray'
      : entry.item?.unit === 'per steak' ? 'steak' : 'each';

function validateStep(n, form) {
  const errs = [];
  if (n === 1) {
    if (!form.fulfillment) {
      errs.push({ id: 'co-pickup', field: 'fulfillment', message: 'Select pickup or delivery' });
    }
    if (form.fulfillment === 'delivery') {
      if (!form.street.trim()) errs.push({ id: 'co-street', field: 'street', message: 'Enter your street address' });
      if (!form.city.trim()) errs.push({ id: 'co-city', field: 'city', message: 'Enter your city' });
      if (!form.state) errs.push({ id: 'co-state', field: 'state', message: 'Select DC, Maryland, or Virginia' });
      if (!/^\d{5}(-\d{4})?$/.test(form.zip.trim())) errs.push({ id: 'co-zip', field: 'zip', message: 'Enter a 5-digit ZIP code' });
    }
  }
  if (n === 2) {
    if (!form.day) errs.push({ id: 'co-day-sat', field: 'day', message: 'Select Saturday or Sunday' });
    if (!form.window) errs.push({ id: 'co-window', field: 'window', message: 'Select a time window' });
  }
  if (n === 3) {
    if (!form.firstName.trim()) errs.push({ id: 'co-first', field: 'firstName', message: 'Enter your first name' });
    if (!form.lastName.trim()) errs.push({ id: 'co-last', field: 'lastName', message: 'Enter your last name' });
    const email = form.email.trim();
    if (!email) {
      errs.push({ id: 'co-email', field: 'email', message: 'Enter your email address' });
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.push({ id: 'co-email', field: 'email', message: 'Enter an email address in a format like name@example.com' });
    }
    const phone = digitsOf(form.phone);
    if (!phone) {
      errs.push({ id: 'co-phone', field: 'phone', message: 'Enter your phone number' });
    } else if (phone.length < 10 || phone.length > 11) {
      errs.push({ id: 'co-phone', field: 'phone', message: 'Enter a phone number with 10 digits' });
    }
  }
  return errs;
}

function ErrorSummary({ errors, refEl }) {
  if (!errors.length) return null;
  return (
    <div className="error-summary" role="alert" tabIndex={-1} ref={refEl}>
      <h3 className="order-summary-title">There is a problem</h3>
      <ul className="order-errors">
        {errors.map(e => (
          <li key={e.id + e.message}>
            <a
              href={`#${e.id}`}
              onClick={ev => { ev.preventDefault(); document.getElementById(e.id)?.focus(); }}
            >
              {e.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TextField({ id, label, hint, error, value, onChange, type = 'text', autoComplete, inputMode, narrow = false, maxLength }) {
  const hintId = hint ? `${id}-hint` : null;
  const errId = error ? `${id}-error` : null;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field${narrow ? ' field--narrow' : ''}${error ? ' field--error' : ''}`}>
      <label className="field__label" htmlFor={id}>{label}</label>
      {hint && <p className="field__hint" id={hintId}>{hint}</p>}
      {error && <p className="field__error" id={errId}>{error}</p>}
      <input
        className="field__input"
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
      />
    </div>
  );
}

function SelectField({ id, label, hint, error, value, onChange, autoComplete, children }) {
  const hintId = hint ? `${id}-hint` : null;
  const errId = error ? `${id}-error` : null;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label className="field__label" htmlFor={id}>{label}</label>
      {hint && <p className="field__hint" id={hintId}>{hint}</p>}
      {error && <p className="field__error" id={errId}>{error}</p>}
      <select
        className="field__select"
        id={id}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
      >
        {children}
      </select>
    </div>
  );
}

function ReviewGroup({ title, changeLabel, onChange, children }) {
  return (
    <section className="order-review__group">
      <div className="order-review__head">
        <h4>{title}</h4>
        <button type="button" className="btn btn--quiet order-review__change" onClick={onChange}>
          Change<span className="visually-hidden"> {changeLabel}</span>
        </button>
      </div>
      {children}
    </section>
  );
}

export default function Checkout({ active, onBackToCart }) {
  const { cart, cartTotal } = useCart();
  const entries = Object.values(cart);

  const [step, setStep] = useState(1);
  const [phase, setPhase] = useState('form'); // 'form' | 'deposit'
  const [form, setForm] = useState({
    fulfillment: '', street: '', apt: '', city: '', state: '', zip: '',
    day: '', window: '',
    firstName: '', lastName: '', email: '', phone: '', notes: '',
  });
  const [errors, setErrors] = useState({});
  const [errorList, setErrorList] = useState([]);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [session, setSession] = useState(null);
  // The orderRef already POSTed to Formspree, if any. Survives a reload so a
  // second Confirm never sends the same order request twice.
  const [submittedRef, setSubmittedRef] = useState(() => readSubmittedOrder());

  const weekend = useMemo(() => upcomingWeekendDates(), []);

  const headingRef = useRef(null);
  const summaryRef = useRef(null);
  const sendErrorRef = useRef(null);
  const sendingRef = useRef(false);
  const fromReview = useRef(false);

  const setF = (key, value) => setForm(f => ({ ...f, [key]: value }));
  const bind = key => e => setF(key, e.target.value);

  useEffect(() => {
    if (active) headingRef.current?.focus();
  }, [active, step, phase]);

  useEffect(() => {
    if (errorList.length) summaryRef.current?.focus();
  }, [errorList]);

  useEffect(() => {
    if (sendError) sendErrorRef.current?.focus();
  }, [sendError]);

  const applyErrors = errs => {
    setErrors(Object.fromEntries(errs.map(e => [e.field, e.message])));
    setErrorList(errs);
  };

  const clearErrors = () => { setErrors({}); setErrorList([]); };

  const next = e => {
    e.preventDefault();
    const errs = validateStep(step, form);
    if (errs.length) { applyErrors(errs); return; }
    clearErrors();
    // A "Change" jump from the review step goes straight back to review once
    // the changed step validates — no re-walk of the steps in between.
    if (fromReview.current) { fromReview.current = false; setStep(4); return; }
    setStep(s => s + 1);
  };

  const back = () => {
    clearErrors();
    fromReview.current = false;
    if (step === 1) onBackToCart();
    else setStep(s => s - 1);
  };

  const goTo = n => { clearErrors(); fromReview.current = step === 4; setStep(n); };

  const gaItems = () => entries.map(en => ({
    item_id: en.item.id,
    item_name: en.item.name,
    item_variant: en.size,
    price: typeof en.price === 'number' ? en.price : 0,
    quantity: en.qty,
  }));

  const buildPayload = orderRef => {
    const lines = entries.map(en => `${en.qty} × ${en.item.name} (${sizeNoun(en)}) · ${fmtUSD(en.price * en.qty)}`);
    const submitted = new Date().toLocaleString('en-US', {
      timeZone: 'America/New_York', dateStyle: 'full', timeStyle: 'short',
    });
    const payload = {
      _subject: `Weekend order ${orderRef} — ${form.firstName.trim()} ${form.lastName.trim()}`,
      _replyto: form.email.trim(),
      'Order ref': orderRef,
      'Items': lines.join('\n'),
      'Fulfillment': form.fulfillment === 'delivery' ? 'DMV delivery' : 'Pickup in DC',
      'Day': form.day,
      'Date': form.day && weekend[form.day]
        ? `${form.day}, ${weekend[form.day].date}, ${weekend[form.day].year}`
        : '',
      'Time window': form.window,
      'First name': form.firstName.trim(),
      'Last name': form.lastName.trim(),
      'Email': form.email.trim(),
      'Phone': digitsOf(form.phone),
      'Subtotal': fmtUSD(cartTotal),
      'Deposit due (50%)': fmtUSD(depositOf(cartTotal)),
      '--- META ---': '',
      'Submitted': `${submitted} (America/New_York)`,
    };
    if (form.fulfillment === 'delivery') {
      payload['Delivery address'] = [
        form.street.trim(),
        form.apt.trim(),
        `${form.city.trim()}, ${form.state} ${form.zip.trim()}`,
      ].filter(Boolean).join(', ');
    }
    if (form.notes.trim()) payload['Notes'] = form.notes.trim();
    return payload;
  };

  const handleConfirm = async e => {
    e.preventDefault();
    if (sendingRef.current) return;
    for (const n of [1, 2, 3]) {
      const errs = validateStep(n, form);
      if (errs.length) { setStep(n); applyErrors(errs); return; }
    }
    clearErrors();
    setSendError('');

    // This order request already reached the inbox. Don't POST it again;
    // go straight to the deposit.
    if (submittedRef) {
      setPhase('deposit');
      return;
    }

    sendingRef.current = true;
    setSending(true);

    const orderRef = newOrderRef();
    const endpoint = resolveEndpoint(
      import.meta.env.VITE_FORMSPREE_ORDERS,
      import.meta.env.VITE_FORMSPREE_CONTACT
    );
    const result = await submitToFormspree(endpoint, buildPayload(orderRef));
    sendingRef.current = false;
    setSending(false);

    if (!result.ok) {
      setSendError(result.error);
      return;
    }

    track('purchase_intent', {
      currency: 'USD',
      value: depositOf(cartTotal),
      subtotal: cartTotal,
      order_ref: orderRef,
      items: gaItems(),
    });
    saveSubmittedOrder(orderRef);
    setSubmittedRef(orderRef);
    setPhase('deposit');
  };

  // Create the Stripe session whenever the deposit screen shows without one.
  // "Back to your order" clears the session, so cart edits made there reprice
  // the deposit at the live subtotal on the way back in.
  useEffect(() => {
    if (!active || phase !== 'deposit' || session || !submittedRef) return;
    let stale = false;
    const email = form.email.trim();
    savePendingDeposit({ subtotal: cartTotal, email, orderRef: submittedRef });
    createDepositSession({ subtotal: cartTotal, orderRef: submittedRef, email })
      .then(s => { if (!stale) setSession(s); });
    return () => { stale = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, phase, session, submittedRef]);

  const leaveDeposit = () => {
    setSession(null);
    onBackToCart();
  };

  if (phase === 'deposit') {
    const legacy = session?.mode === 'legacy';
    return (
      <div className="order-deposit" role="alert">
        <p className="eyebrow">Action required</p>
        <h3 className="order-step__title" ref={headingRef} tabIndex={-1}>One more step</h3>
        <p>Your order isn't locked in until the deposit is paid.</p>
        {legacy ? (
          <p className="order-deposit__legacy">
            Deposit: {fmtUSD(depositOf(cartTotal))}. Pay the $20 hold now and we'll collect
            the rest when we confirm.
          </p>
        ) : (
          <p className="order-due">{fmtUSD(depositOf(cartTotal))} due today</p>
        )}
        {!session && <p className="order-status" role="status">Setting up secure payment…</p>}
        {session?.mode === 'none' && (
          <p>
            We can't take card payments right now. Call <a href={PHONE_HREF}>{PHONE}</a> and
            we'll take the deposit over the phone. Your order request has already reached us.
          </p>
        )}
        <p className="order-deposit__note">You'll finish on a secure Stripe payment page.</p>
        <p className="order-deposit__note">
          Your order request is in. Changed something? Call <a href={PHONE_HREF}>{PHONE}</a>.
        </p>
        <button type="button" className="btn btn--quiet order-deposit__back" onClick={leaveDeposit}>
          Back to your order
        </button>
        {session && session.mode !== 'none' && (
          <div className="order-paybar">
            <p className="order-paybar__due">
              {legacy
                ? `Deposit ${fmtUSD(depositOf(cartTotal))} · $20 hold today`
                : `${fmtUSD(depositOf(cartTotal))} due today`}
            </p>
            <button
              type="button"
              className="btn btn--primary order-panel__cta"
              onClick={() => window.location.assign(session.url)}
            >
              {legacy ? 'Pay the $20 hold' : 'Pay the deposit'}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="order-checkout">
      <button type="button" className="btn btn--quiet order-back" onClick={back}>Back</button>
      <p className="eyebrow">Step {step} of 4</p>
      <ErrorSummary errors={errorList} refEl={summaryRef} />

      {step === 1 && (
        <form onSubmit={next} noValidate>
          <fieldset className="order-fieldset">
            <legend className="order-legend">
              <h3 className="order-step__title" ref={headingRef} tabIndex={-1}>Pickup or delivery</h3>
            </legend>
            {errors.fulfillment && (
              <p className="field__error" id="co-fulfillment-error">{errors.fulfillment}</p>
            )}
            <label className="choice order-choice" htmlFor="co-pickup">
              <input
                type="radio"
                id="co-pickup"
                name="co-fulfillment"
                checked={form.fulfillment === 'pickup'}
                onChange={() => setF('fulfillment', 'pickup')}
                aria-describedby={errors.fulfillment ? 'co-fulfillment-error' : undefined}
              />
              <span>
                <span className="order-choice__title">Pickup</span>
                <span className="order-choice__desc">Pickup in DC. We confirm the address after you order.</span>
              </span>
            </label>
            <label className="choice order-choice" htmlFor="co-delivery">
              <input
                type="radio"
                id="co-delivery"
                name="co-fulfillment"
                checked={form.fulfillment === 'delivery'}
                onChange={() => setF('fulfillment', 'delivery')}
              />
              <span>
                <span className="order-choice__title">DMV delivery</span>
                <span className="order-choice__desc">DC, Maryland &amp; Virginia. Fee based on your location. We confirm before the weekend.</span>
              </span>
            </label>
            {form.fulfillment === 'delivery' && (
              <div className="order-reveal">
                <TextField id="co-street" label="Street address" autoComplete="street-address"
                  value={form.street} onChange={bind('street')} error={errors.street} />
                <TextField id="co-apt" label="Apartment or suite (optional)" autoComplete="address-line2"
                  value={form.apt} onChange={bind('apt')} />
                <TextField id="co-city" label="City" autoComplete="address-level2"
                  value={form.city} onChange={bind('city')} error={errors.city} />
                <SelectField id="co-state" label="State" autoComplete="address-level1"
                  value={form.state} onChange={bind('state')} error={errors.state}>
                  <option value="">Choose a state</option>
                  {STATES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </SelectField>
                <TextField id="co-zip" label="ZIP code" autoComplete="postal-code" inputMode="numeric"
                  narrow value={form.zip} onChange={bind('zip')} error={errors.zip} />
              </div>
            )}
          </fieldset>
          <button type="submit" className="btn btn--primary order-step__continue">Continue</button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={next} noValidate>
          <fieldset className="order-fieldset">
            <legend className="order-legend">
              <h3 className="order-step__title" ref={headingRef} tabIndex={-1}>When</h3>
            </legend>
            {errors.day && <p className="field__error" id="co-day-error">{errors.day}</p>}
            <label className="choice order-choice" htmlFor="co-day-sat">
              <input
                type="radio"
                id="co-day-sat"
                name="co-day"
                checked={form.day === 'Saturday'}
                onChange={() => setF('day', 'Saturday')}
                aria-describedby={errors.day ? 'co-day-error' : undefined}
              />
              <span><span className="order-choice__title">Saturday, {weekend.Saturday.date}</span></span>
            </label>
            <label className="choice order-choice" htmlFor="co-day-sun">
              <input
                type="radio"
                id="co-day-sun"
                name="co-day"
                checked={form.day === 'Sunday'}
                onChange={() => setF('day', 'Sunday')}
              />
              <span><span className="order-choice__title">Sunday, {weekend.Sunday.date}</span></span>
            </label>
          </fieldset>
          <SelectField id="co-window" label="Time window"
            value={form.window} onChange={bind('window')} error={errors.window}>
            <option value="">Choose a time window</option>
            {WINDOWS.map(w => <option key={w} value={w}>{w}</option>)}
          </SelectField>
          <button type="submit" className="btn btn--primary order-step__continue">Continue</button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={next} noValidate>
          <h3 className="order-step__title" ref={headingRef} tabIndex={-1}>Your details</h3>
          <TextField id="co-first" label="First name" autoComplete="given-name"
            value={form.firstName} onChange={bind('firstName')} error={errors.firstName} />
          <TextField id="co-last" label="Last name" autoComplete="family-name"
            value={form.lastName} onChange={bind('lastName')} error={errors.lastName} />
          <TextField id="co-email" label="Email address" type="email" autoComplete="email"
            hint="Your confirmation goes here."
            value={form.email} onChange={bind('email')} error={errors.email} />
          <TextField id="co-phone" label="Phone number" type="tel" autoComplete="tel" inputMode="numeric"
            hint="We'll call or text to confirm your window."
            value={form.phone} onChange={bind('phone')} error={errors.phone} />
          <div className="field">
            <label className="field__label" htmlFor="co-notes">Anything we should know? (optional)</label>
            <p className="field__hint" id="co-notes-hint">Dietary needs, gate codes, event details.</p>
            <textarea
              className="field__textarea"
              id="co-notes"
              value={form.notes}
              onChange={bind('notes')}
              maxLength={500}
              aria-describedby="co-notes-hint"
            />
          </div>
          <button type="submit" className="btn btn--primary order-step__continue">Continue</button>
        </form>
      )}

      {step === 4 && (
        <form onSubmit={handleConfirm} noValidate>
          <h3 className="order-step__title" ref={headingRef} tabIndex={-1}>Check your order</h3>

          <ReviewGroup title="Items" changeLabel="items" onChange={onBackToCart}>
            <ul className="order-review__list">
              {entries.map((en, i) => (
                <li key={i}>{en.qty} × {en.item.name} · {sizeNoun(en)}</li>
              ))}
            </ul>
          </ReviewGroup>

          <ReviewGroup title="Fulfillment" changeLabel="pickup or delivery" onChange={() => goTo(1)}>
            {form.fulfillment === 'delivery' ? (
              <>
                <p>DMV delivery. Fee based on your location; we confirm before the weekend.</p>
                <p>
                  {form.street.trim()}{form.apt.trim() ? `, ${form.apt.trim()}` : ''}<br />
                  {form.city.trim()}, {form.state} {form.zip.trim()}
                </p>
              </>
            ) : (
              <p>Pickup in DC. We confirm the address after you order.</p>
            )}
          </ReviewGroup>

          <ReviewGroup title="When" changeLabel="day and time" onChange={() => goTo(2)}>
            <p>{form.day}{weekend[form.day] ? `, ${weekend[form.day].date}` : ''} · {form.window}</p>
          </ReviewGroup>

          <ReviewGroup title="Your details" changeLabel="your details" onChange={() => goTo(3)}>
            <p>{form.firstName.trim()} {form.lastName.trim()}</p>
            <p>{form.email.trim()}</p>
            <p>{form.phone.trim()}</p>
            {form.notes.trim() && <p>{form.notes.trim()}</p>}
          </ReviewGroup>

          <hr className="flag-divider flag-divider--full order-rule" aria-hidden="true" />
          <div className="order-subtotal">
            <span className="order-subtotal__label">Subtotal</span>
            <PriceLine as="span" amount={cartTotal} deposit />
          </div>
          <p className="order-due">{fmtUSD(depositOf(cartTotal))} due today</p>
          <p className="order-explainer">The rest is settled at pickup or delivery.</p>

          {sendError && (
            <div className="error-summary" role="alert" tabIndex={-1} ref={sendErrorRef}>
              <h3 className="order-summary-title">There is a problem</h3>
              <p>{sendError}</p>
            </div>
          )}

          <p className="order-status" role="status">{sending ? 'Sending your order…' : ''}</p>
          <div className="order-paybar">
            <p className="order-paybar__due">{fmtUSD(depositOf(cartTotal))} due today</p>
            <button type="submit" className="btn btn--primary order-panel__cta">
              Confirm &amp; pay deposit
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
