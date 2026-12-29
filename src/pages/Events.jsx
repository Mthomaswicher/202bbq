import '../styles/events.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { partitionEvents, INSTAGRAM } from '../data/menu.js';
import { TEMPORARILY_CLOSED } from '../data/status.js';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
];

function EventCard({ event, isPast = false }) {
  const isInstagram = /instagram\.com/.test(event.cta || '');
  const ctaLabel = isPast && isInstagram ? 'See the recap' : event.ctaLabel;
  const external = /^https?:/.test(event.cta || '');
  const dateText = event.recurring ? `Most ${event.dateLabel}` : event.dateLabel;
  const classes = [
    'card',
    'events-card',
    isPast ? 'events-card--past' : '',
    event.recurring ? 'events-card--standing' : '',
  ].filter(Boolean).join(' ');

  return (
    <article className={classes}>
      <span className={`events-chip ${event.badge === 'Competition' ? 'events-chip--competition' : ''}`}>
        {event.badge}
      </span>
      <h3 className="events-card__title">{event.title}</h3>
      <p className="events-card__date">
        <span className="events-card__star" aria-hidden="true">★</span>
        {dateText}
      </p>
      <p className="events-card__where">{event.location}</p>
      <p className="events-card__desc">{event.desc}</p>
      {event.cta && (external ? (
        <a className="btn btn--secondary events-card__cta" href={event.cta} target="_blank" rel="noreferrer">
          {ctaLabel}<span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      ) : (
        <Link className="btn btn--secondary events-card__cta" to={event.cta}>{ctaLabel}</Link>
      ))}
    </article>
  );
}

export default function Events() {
  const { upcoming, past } = useMemo(() => partitionEvents(), []);
  const hasDated = upcoming.some(e => !e.recurring);
  const [tab, setTab] = useState('upcoming');
  const tabRefs = useRef({});

  useEffect(() => { document.title = 'Events · 202BBQ'; }, []);

  // Automatic activation: arrows move focus and select in one step.
  const onTablistKeyDown = (e) => {
    const idx = TABS.findIndex(t => t.id === tab);
    let next = null;
    if (e.key === 'ArrowRight') next = (idx + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next === null) return;
    e.preventDefault();
    const id = TABS[next].id;
    setTab(id);
    tabRefs.current[id]?.focus();
  };

  return (
    <>
      <div className="surface-dark">
        <section className="events-hero">
          <div className="wrap">
            <p className="eyebrow">Find us in the wild</p>
            <h1>Popups, markets &amp; more</h1>
            <p className="events-hero__sub">
              Dates move with the weather and the smoker. Follow{' '}
              <a href={INSTAGRAM} target="_blank" rel="noreferrer">@202_bbq</a>
              {' '}for live drops and day-of locations.
            </p>
          </div>
        </section>

        <div className="wrap events-break" aria-hidden="true">
          <div className="three-stars"><span /></div>
        </div>

        <section className="events-main">
          <div className="wrap">
            <div className="events-tabs" role="tablist" aria-label="Event dates" onKeyDown={onTablistKeyDown}>
              {TABS.map(t => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`events-tab-${t.id}`}
                  className="events-tab"
                  aria-selected={tab === t.id}
                  aria-controls={`events-panel-${t.id}`}
                  tabIndex={tab === t.id ? 0 : -1}
                  ref={el => { tabRefs.current[t.id] = el; }}
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div
              role="tabpanel"
              id="events-panel-upcoming"
              aria-labelledby="events-tab-upcoming"
              tabIndex={0}
              hidden={tab !== 'upcoming'}
            >
              <h2 className="visually-hidden">Upcoming events</h2>

              {upcoming.some(e => e.collab === 'right-proper') && (
                <div className="card events-banner">
                  <hr className="flag-divider" aria-hidden="true" />
                  <p>
                    <strong>202BBQ × Right Proper Brewing</strong> pop-up series.
                    Grab a pint, grab some 'cue.
                  </p>
                </div>
              )}

              <div className="events-grid">
                {upcoming.map(e => (
                  <EventCard key={e.id} event={e} />
                ))}
                {!hasDated && (
                  <div className="card events-empty">
                    <div className="three-stars" aria-hidden="true"><span /></div>
                    <p>
                      Nothing on the calendar right now. The smoker doesn't rest long.
                      Follow <a href={INSTAGRAM} target="_blank" rel="noreferrer">@202_bbq</a> for the next drop.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div
              role="tabpanel"
              id="events-panel-past"
              aria-labelledby="events-tab-past"
              tabIndex={0}
              hidden={tab !== 'past'}
            >
              <h2 className="visually-hidden">Past events</h2>
              <div className="events-grid">
                {past.map(e => (
                  <EventCard key={e.id} event={e} isPast />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {!TEMPORARILY_CLOSED && (
      <section className="section events-cta">
        <div className="wrap">
          <h2>Want 202BBQ at your thing?</h2>
          <p>Full trays or full service. Tell us the date and the headcount.</p>
          <div className="events-cta__actions">
            <Link className="btn btn--primary" to="/catering">Plan catering</Link>
            <Link className="btn btn--quiet" to="/order">Weekend trays instead</Link>
          </div>
        </div>
      </section>
      )}
    </>
  );
}
