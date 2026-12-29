import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/home.css';
import {
  MENU, SERVES, SHIPPING_PRODUCTS, TESTIMONIALS, FAQS,
  PHONE, PHONE_HREF, INSTAGRAM, partitionEvents,
} from '../data/menu.js';
import PriceLine from '../components/PriceLine.jsx';
import VideoBlock from '../components/VideoBlock.jsx';
import { resolveEndpoint, submitToFormspree } from '../lib/formspree.js';
import CherryBlossoms from '../components/CherryBlossoms.jsx';
import { TEMPORARILY_CLOSED } from '../data/status.js';

const PREVIEW_IDS = ['brisket', 'ox-tails', 'pork-ribs', 'pulled-pork'];
const ALL_ITEMS = Object.values(MENU).flat();
const PREVIEW_ITEMS = PREVIEW_IDS.map(id => ALL_ITEMS.find(i => i.id === id)).filter(Boolean);

const REVIEW_COUNT = TESTIMONIALS.length;
const REVIEW_AVG = (TESTIMONIALS.reduce((s, t) => s + t.stars, 0) / REVIEW_COUNT).toFixed(1);
const REVIEW_CARDS = TESTIMONIALS.filter(t => t.author !== 'Beau W.').slice(0, 3);

const OXTAILS = SHIPPING_PRODUCTS[0];

function ReviewForm() {
  const [fields, setFields] = useState({ name: '', location: '', stars: '', review: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const summaryRef = useRef(null);

  const set = key => e => setFields(f => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const next = {};
    if (!fields.name.trim()) next.name = 'Enter your name';
    if (!fields.stars) next.stars = 'Choose a rating';
    if (!fields.review.trim()) next.review = 'Enter your review';
    setErrors(next);
    setResult(null);

    if (Object.keys(next).length > 0) {
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }

    setSubmitting(true);
    const stars = Number(fields.stars);
    const payload = {
      _subject: `New review from ${fields.name.trim()} (${stars}/5)`,
      Name: fields.name.trim(),
      Location: fields.location.trim() || 'Not given',
      Rating: `${'★'.repeat(stars)}${'☆'.repeat(5 - stars)} (${stars}/5)`,
      Review: fields.review.trim(),
      '--- META ---': '---',
      Page: 'Home',
      Submitted: new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }),
    };
    const endpoint = resolveEndpoint(
      import.meta.env.VITE_FORMSPREE_REVIEWS,
      import.meta.env.VITE_FORMSPREE_CONTACT,
    );
    const res = await submitToFormspree(endpoint, payload);
    setSubmitting(false);
    setResult(res);
  };

  const errorEntries = Object.entries(errors);

  return (
    <details className="card home-reviews__leave">
      <summary>Leave a review</summary>

      <div className="home-reviews__status" aria-live="polite">
        {result?.ok && (
          <p role="status">Thanks for the review. We read every one and post our favorites here.</p>
        )}
        {result && !result.ok && (
          <div className="error-summary" role="alert">
            <h3>Your review didn&apos;t send</h3>
            <p>{result.error}</p>
            <p>Or call or text <a href={PHONE_HREF}>{PHONE}</a> and tell us directly.</p>
          </div>
        )}
      </div>

      {!result?.ok && (
        <form className="home-reviews__form" onSubmit={handleSubmit} noValidate>
          {errorEntries.length > 0 && (
            <div className="error-summary" ref={summaryRef} tabIndex={-1}>
              <h3>There is a problem</h3>
              <ul className="star-list">
                {errorEntries.map(([key, msg]) => (
                  <li key={key}><a href={`#rv-${key}`}>{msg}</a></li>
                ))}
              </ul>
            </div>
          )}

          <div className={`field ${errors.name ? 'field--error' : ''}`}>
            <label className="field__label" htmlFor="rv-name">Your name</label>
            {errors.name && <p className="field__error" id="rv-name-error">{errors.name}</p>}
            <input
              className="field__input" id="rv-name" name="name" type="text"
              autoComplete="name" value={fields.name} onChange={set('name')}
              aria-invalid={errors.name ? 'true' : undefined}
              aria-describedby={errors.name ? 'rv-name-error' : undefined}
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="rv-location">Where you&apos;re from (optional)</label>
            <p className="field__hint" id="rv-location-hint">City or neighborhood</p>
            <input
              className="field__input" id="rv-location" name="location" type="text"
              autoComplete="address-level2" value={fields.location} onChange={set('location')}
              aria-describedby="rv-location-hint"
            />
          </div>

          <div className={`field ${errors.stars ? 'field--error' : ''}`}>
            <label className="field__label" htmlFor="rv-stars">Your rating</label>
            {errors.stars && <p className="field__error" id="rv-stars-error">{errors.stars}</p>}
            <select
              className="field__select" id="rv-stars" name="stars"
              value={fields.stars} onChange={set('stars')}
              aria-invalid={errors.stars ? 'true' : undefined}
              aria-describedby={errors.stars ? 'rv-stars-error' : undefined}
            >
              <option value="">Choose a rating</option>
              <option value="5">5 stars</option>
              <option value="4">4 stars</option>
              <option value="3">3 stars</option>
              <option value="2">2 stars</option>
              <option value="1">1 star</option>
            </select>
          </div>

          <div className={`field ${errors.review ? 'field--error' : ''}`}>
            <label className="field__label" htmlFor="rv-review">Your review</label>
            <p className="field__hint" id="rv-review-hint">What did you order and how was it?</p>
            {errors.review && <p className="field__error" id="rv-review-error">{errors.review}</p>}
            <textarea
              className="field__textarea" id="rv-review" name="review" maxLength={600}
              value={fields.review} onChange={set('review')}
              aria-invalid={errors.review ? 'true' : undefined}
              aria-describedby={errors.review ? 'rv-review-error rv-review-hint' : 'rv-review-hint'}
            />
          </div>

          <button type="submit" className="btn btn--primary" aria-busy={submitting}>
            {submitting ? 'Sending…' : 'Send review'}
          </button>
        </form>
      )}
    </details>
  );
}

export default function Home() {
  const upcoming = partitionEvents().upcoming.slice(0, 2);

  return (
    <>
      {/* 1 — Hero */}
      <section className="surface-dark home-hero">
        <VideoBlock
          src="/media/hero-brisket.mp4"
          poster="/media/hero-brisket-poster.jpg"
          label="Sliced brisket stack, smoked overnight"
          className="home-hero__video"
        />
        <div className="home-hero__scrim" aria-hidden="true" />
        <div className="wrap home-hero__content">
          <h1 className="home-hero__title">
            Smoked overnight.
            <span className="home-hero__title-ember">Gone by Sunday.</span>
          </h1>
          {TEMPORARILY_CLOSED ? (
            <>
              <p className="home-hero__sub">
                Small-batch barbecue, born in DC. We&apos;re temporarily closed and
                aren&apos;t taking orders or catering requests right now.
              </p>
              <div className="home-hero__ctas">
                <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="btn btn--primary">Follow @202_bbq for updates</a>
                <a href={PHONE_HREF} className="btn btn--secondary">Call {PHONE}</a>
              </div>
              <p className="home-hero__fact">We&apos;ll post on Instagram the day the smoker&apos;s back on.</p>
            </>
          ) : (
            <>
              <p className="home-hero__sub">
                Small-batch barbecue, born in DC. Order Monday through Thursday for
                pickup or delivery Friday through Sunday, across the DMV.
              </p>
              <div className="home-hero__ctas">
                <Link to="/order" className="btn btn--primary">Order Now</Link>
                <Link to="/catering" className="btn btn--secondary">Plan Catering</Link>
              </div>
              <p className="home-hero__fact">Orders close Thursday night. Delivery runs Friday through Sunday.</p>
            </>
          )}
        </div>
      </section>

      {/* 2 — Authority strip */}
      <section className="surface-dark section--tight home-authority">
        <div className="wrap">
          <figure className="home-authority__quote">
            <blockquote>
              <p>&ldquo;THE best barbecue you will ever have in DC.&rdquo;</p>
            </blockquote>
            <figcaption className="home-authority__cite">&mdash; Beau W., Washington, DC</figcaption>
          </figure>
          <div className="three-stars" aria-hidden="true"><span /></div>
          <p className="home-authority__facts">
            <span>
              {REVIEW_AVG}<span className="home-authority__star" aria-hidden="true"> ★</span>
              <span className="visually-hidden"> out of 5</span> from DC customers
            </span>
            <span aria-hidden="true">·</span>
            <span>Competed at the 34th Giant BBQ Battle</span>
          </p>
        </div>
      </section>

      {/* 3 — The week */}
      {!TEMPORARILY_CLOSED && (
      <section className="surface-dark section--roomy home-week">
        <div className="wrap">
          <h2 className="home-week__sentence">
            <span className="home-week__line">Order by Thursday.</span>
            <span className="home-week__line home-week__line--ember">We smoke overnight.</span>
            <span className="home-week__line">You eat Friday through Sunday.</span>
          </h2>
          <p className="home-week__link">
            <Link to="/order" className="btn btn--quiet">See the menu</Link>
          </p>
        </div>
      </section>
      )}

      {/* 4 — Menu preview */}
      <section className="section home-menu">
        <div className="wrap">
          <p className="eyebrow">The menu</p>
          <h2 className="home-menu__title">Trays that feed the whole block.</h2>
          <p className="home-menu__note">
            {TEMPORARILY_CLOSED
              ? 'Ordering is paused while we’re temporarily closed.'
              : 'A 50% deposit holds your tray. The rest settles at pickup or delivery.'}
          </p>
          <ul className="home-menu__grid">
            {PREVIEW_ITEMS.map(item => (
              <li key={item.id}>
                {TEMPORARILY_CLOSED ? (
                  <div className="card home-menu__card">
                    <img src={item.photo} alt="" loading="lazy" />
                    <div className="home-menu__body">
                      <h3>{item.name}</h3>
                      <PriceLine amount={item.full} serves={SERVES.full} />
                    </div>
                  </div>
                ) : (
                  <Link to="/order" className="card home-menu__card">
                    <img src={item.photo} alt="" loading="lazy" />
                    <div className="home-menu__body">
                      <h3>{item.name}</h3>
                      <PriceLine amount={item.full} serves={SERVES.full} deposit />
                    </div>
                  </Link>
                )}
              </li>
            ))}
          </ul>
          {!TEMPORARILY_CLOSED && (
            <Link to="/order" className="btn btn--secondary home-menu__all">See the whole menu &amp; order</Link>
          )}
        </div>
      </section>

      {/* 5 — Built in DC */}
      <section className="surface-dark section--roomy home-story">
        <CherryBlossoms count={14} variant="subtle" />
        <div className="wrap home-story__grid">
          <VideoBlock
            src="/media/dc-flag.mp4"
            poster="/media/dc-flag-poster.jpg"
            label="The DC flag flying outside Annie's Ace Hardware"
            className="home-story__video"
          />
          <div>
            <p className="eyebrow">Our story</p>
            <h2>Built in DC. Smoked with pride.</h2>
            <p>
              202BBQ started in a backyard with a used smoker and a stubborn idea
              of how brisket should taste. We&apos;re fully licensed now, and every
              batch still gets a whole night over hardwood.
            </p>
            <p>
              You&apos;ll find the stand at the Dupont Circle farmers market most
              Saturdays and at popups around the city. We named it 202 because
              this is a Washington thing.
            </p>
            <ul className="star-list">
              <li>Hardwood smoked</li>
              <li>DC born &amp; raised</li>
              <li>Small batch</li>
              <li>Fully licensed</li>
            </ul>
            <div className="home-story__ctas">
              <a href={PHONE_HREF} className="btn btn--secondary">Call {PHONE}</a>
              <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="btn btn--secondary">@202_bbq on Instagram</a>
            </div>
          </div>
        </div>
      </section>

      {/* 6 — Ships nationwide */}
      <section className="section home-oxtails">
        <div className="wrap home-oxtails__grid">
          <VideoBlock
            src="/media/oxtail.mp4"
            poster="/media/menu/ox-tails.jpg"
            label="Glazed oxtail softballs"
            className="home-oxtails__video"
          />
          <div>
            <p className="eyebrow">Oxtail Softballs</p>
            <h2>The oxtails that travel.</h2>
            <p>{OXTAILS.desc}</p>
            <p className="home-oxtails__label">Four flavors:</p>
            <ul className="star-list">
              {OXTAILS.flavors.map(f => <li key={f}>{f}</li>)}
            </ul>
            <ul className="home-oxtails__packs">
              {OXTAILS.packs.map(pack => (
                <li key={pack.id} className="card home-oxtails__pack">
                  <p className="home-oxtails__pack-name">
                    {pack.label}
                    {pack.tag && <span className="home-chip">{pack.tag}</span>}
                  </p>
                  <PriceLine amount={pack.price} serves={pack.serves} />
                </li>
              ))}
            </ul>
            {TEMPORARILY_CLOSED ? (
              <p className="home-oxtails__note">Shipping is paused while we&apos;re temporarily closed.</p>
            ) : (
              <>
                <p className="home-oxtails__note">Packs are paid in full when you order and ship anywhere in the US.</p>
                <Link to="/order#oxtails" className="btn btn--primary">Order Oxtails</Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 7 — Reviews */}
      <section className="section home-reviews">
        <div className="wrap">
          <hr className="flag-divider home-divider" />
          <h2>What folks are saying</h2>
          <p className="home-reviews__agg">
            {REVIEW_AVG} <span className="home-reviews__agg-star" aria-hidden="true">★</span>
            <span className="visually-hidden">out of 5</span> from {REVIEW_COUNT} reviews
          </p>
          <ul className="home-reviews__grid">
            {REVIEW_CARDS.map(t => (
              <li key={t.author}>
                <figure className="card home-reviews__card">
                  <p className="home-reviews__stars" role="img" aria-label={`${t.stars} out of 5 stars`}>
                    <span aria-hidden="true">{'★'.repeat(t.stars)}</span>
                  </p>
                  <blockquote>
                    <p>&ldquo;{t.quote}&rdquo;</p>
                  </blockquote>
                  <figcaption>{t.author} · {t.location}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <ReviewForm />
        </div>
      </section>

      {/* 8 — Events preview */}
      <section className="surface-dark section home-events">
        <div className="wrap">
          <p className="eyebrow">Events</p>
          <h2>Find us in the wild</h2>
          {upcoming.length > 0 ? (
            <ul className="home-events__grid">
              {upcoming.map(event => (
                <li key={event.id} className="card home-events__card">
                  <p><span className="home-chip">{event.badge}</span></p>
                  <h3>{event.title}</h3>
                  <p className="home-events__date">{event.dateLabel}</p>
                  <p className="home-events__loc">{event.location}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="home-events__empty">
              Nothing on the calendar right now. Follow{' '}
              <a href={INSTAGRAM} target="_blank" rel="noreferrer">@202_bbq</a> for the next popup.
            </p>
          )}
          <Link to="/events" className="btn btn--secondary">All events</Link>
        </div>
      </section>

      {/* 9 — FAQ */}
      <section className="section home-faq">
        <div className="wrap">
          <div className="home-faq__inner">
            <hr className="flag-divider home-divider" />
            <h2>Good to know</h2>
            {FAQS.map(faq => (
              <details key={faq.q} className="card home-faq__item">
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
