import { useEffect, useRef, useState } from 'react';
import { MENU_CATEGORIES } from '../../data/menu.js';

const TABS = [
  ...MENU_CATEGORIES.map(c => ({ id: c.key, label: c.label })),
  { id: 'oxtails', label: 'Ships Nationwide' },
];

// UberEats pattern: a sticky row of category buttons that anchor-scroll to
// menu sections. The active tab follows scroll position; updates are
// suppressed while a click-initiated smooth scroll is in flight, then
// recomputed once scrolling settles, so the clicked tab never gets
// overwritten mid-animation.
export default function CategoryTabs() {
  const [active, setActive] = useState(TABS[0].id);
  const suppressUntil = useRef(0);
  const settleTimer = useRef(0);

  useEffect(() => {
    const READING_LINE = 170;
    const compute = () => {
      let current = TABS[0].id;
      for (const tab of TABS) {
        const el = document.getElementById(tab.id);
        if (el && el.getBoundingClientRect().top <= READING_LINE) current = tab.id;
      }
      setActive(current);
    };

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (Date.now() < suppressUntil.current) {
          // A click owns the highlight; recompute once the scroll settles.
          clearTimeout(settleTimer.current);
          settleTimer.current = setTimeout(compute, 180);
          return;
        }
        compute();
      });
    };

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      clearTimeout(settleTimer.current);
    };
  }, []);

  const go = id => {
    setActive(id);
    suppressUntil.current = Date.now() + 900;
    document.getElementById(id)?.scrollIntoView();
  };

  return (
    <nav className="order-tabs" aria-label="Menu sections">
      <div className="order-tabs__row">
        {TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            className={`order-tabs__tab ${active === tab.id ? 'is-active' : ''}`}
            aria-current={active === tab.id || undefined}
            onClick={() => go(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
